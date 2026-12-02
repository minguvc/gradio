/* 1페이지: 프로필 + 활동 타임라인 */

const FILTERS = [
  { id: 'all', label: '전체', fn: () => true },
  { id: 'grad', label: '졸업인증 항목', fn: a => !!a.cat },
  { id: 'port', label: '포트폴리오 전용', fn: a => !a.cat },
  { id: 'approved', label: '승인', fn: a => a.cat && a.status === 'approved' },
  { id: 'wait', label: '검토·진행중', fn: a => ['pending', 'inprogress'].includes(a.status) },
  { id: 'etc', label: '예정·반려', fn: a => ['planned', 'rejected'].includes(a.status) },
];
let curFilter = 'all';

function render() {
  const acts = getActivities();
  const track = TRACKS[getTrackId()];
  const C = computeScore(acts, CONFIRMED);
  const E = computeScore(acts, EXPECTED);
  renderProfile(acts, track);
  renderQuick(acts, C, E, track);
  renderStack(C, E, track);
  renderFilters(acts);
  renderTimeline(acts, E);
}

function renderProfile(acts, track) {
  const gradN = acts.filter(a => a.cat).length;
  const portN = acts.filter(a => a.portfolio).length;
  $('#profile').innerHTML = `
    <div class="profile-top">
      <div class="avatar">${esc(STUDENT.name.slice(-2))}</div>
      <div>
        <div class="label">이름</div>
        <div class="name">${esc(STUDENT.name)}</div>
        <div class="dept"><span class="label">학과</span> ${esc(STUDENT.dept)}</div>
      </div>
    </div>
    <div class="profile-meta">
      <span class="pill">${esc(STUDENT.college)}</span>
      <span class="pill">졸업인증 활동 ${gradN}건</span>
      <span class="pill">포트폴리오 ${portN}건</span>
    </div>
    ${trackSelectHTML('trackSel')}`;
  bindTrackSelect('trackSel', render);
}

function renderQuick(acts, C, E, track) {
  const pend = E.total - C.total;
  const left = Math.max(0, track.target - C.total);
  $('#miniRing').innerHTML = ringSVG({
    size: 200, stroke: 18, target: track.target,
    segs: [{ v: C.total, color: 'var(--accent)', label: '확정' },
           { v: pend, color: 'var(--pending)', label: '검토·진행중' }],
  }) + `<div class="ring-center"><div class="big">${C.total}<small>/${track.target}</small></div><div class="cap">확정 점수</div></div>`;

  const waiting = acts.filter(a => ['pending', 'inprogress'].includes(a.status) && a.cat).length;
  $('#quickStats').innerHTML = `
    <div class="stat"><span class="k"><i class="dot" style="background:var(--accent)"></i>확정 인정 점수</span><b>${C.total}점</b></div>
    <div class="stat"><span class="k"><i class="dot" style="background:var(--pending)"></i>검토·진행중 (${waiting}건)</span><b>+${pend}점</b></div>
    <div class="stat"><span class="k"><i class="dot" style="background:var(--track);border:1px solid #ccc"></i>목표까지 남은 점수</span><b>${left}점</b></div>
    <div class="stat"><span class="k"><i class="dot" style="background:${C.exhibit ? 'var(--ok)' : 'var(--bad)'}"></i>필수 · 졸업 전시회</span><b style="color:${C.exhibit ? 'var(--ok)' : 'var(--bad)'}">${C.exhibit ? '완료' : '미참여'}</b></div>`;
}

function renderStack(C, E, track) {
  const pend = E.total - C.total;
  const scale = Math.max(track.target, E.total);
  const pct = v => (v / scale) * 100;
  let html = '', legend = '';
  CATEGORIES.forEach(c => {
    const v = C.byCat[c.id].counted;
    if (!v) return;
    html += `<div class="seg" style="flex:0 0 ${pct(v)}%;background:${c.color}" title="${esc(c.name)} ${v}점">${pct(v) > 7 ? `${c.short} ${v}` : v}</div>`;
    legend += `<span><i class="dot" style="background:${c.color}"></i>${c.short} <b>${v}</b></span>`;
  });
  if (pend > 0) {
    html += `<div class="seg hatch-pending" style="flex:0 0 ${pct(pend)}%" title="검토·진행중 ${pend}점">검토중 +${pend}</div>`;
    legend += `<span><i class="dot" style="background:#ffc078"></i>검토·진행중 <b>+${pend}</b></span>`;
  }
  legend += `<span><i class="dot" style="background:var(--track);border:1px solid #ccc"></i>남은 점수 <b>${Math.max(0, track.target - E.total)}</b></span>`;
  $('#stackbar').innerHTML = html;
  $('#stackTarget').textContent = `목표 ${track.target}점`;
  $('#stackLegend').innerHTML = legend;
}

function renderFilters(acts) {
  $('#filters').innerHTML = FILTERS.map(f =>
    `<button class="chip ${f.id === curFilter ? 'on' : ''}" data-f="${f.id}">${f.label}<span class="cnt">${acts.filter(f.fn).length}</span></button>`).join('');
  document.querySelectorAll('#filters .chip').forEach(b =>
    b.addEventListener('click', () => { curFilter = b.dataset.f; render(); }));
}

function ptsHTML(a, E) {
  if (!a.cat) return `<div class="p dim">—</div><div class="note">졸업인증 미해당 · 포트폴리오 기록</div>`;
  const inf = E.info[a.id];
  if (a.status === 'planned')
    return `<div class="p dim">+${a.potential ?? 0}<small>점</small></div><div class="note">예정 · 완료 시 반영</div>`;
  if (a.status === 'rejected')
    return `<div class="p strike">${a.pts}<small>점</small></div><div class="note warn">${esc(a.reason || '반려')}</div>`;
  const counted = inf ? inf.counted : 0;
  const note = inf && inf.note ? `<div class="note warn">${esc(inf.note)}</div>`
    : a.status === 'pending' ? `<div class="note">승인 시 반영</div>`
    : a.status === 'inprogress' ? `<div class="note">현재 기준 · 완료 시 ${a.potential ?? a.pts}점</div>` : '';
  const cls = counted === 0 ? 'p dim' : 'p';
  return `<div class="${cls}">+${counted}<small>점</small></div>${note}`;
}

function renderTimeline(acts, E) {
  const f = FILTERS.find(x => x.id === curFilter);
  const list = acts.filter(f.fn).sort((x, y) => y.date.localeCompare(x.date));
  if (!list.length) { $('#timeline').innerHTML = `<p class="desc" style="margin-top:20px">해당하는 활동이 없어요.</p>`; return; }

  const groups = [];
  list.forEach(a => {
    const s = semesterOf(a.date);
    let g = groups.find(x => x.key === s.key);
    if (!g) { g = { ...s, items: [] }; groups.push(g); }
    g.items.push(a);
  });

  $('#timeline').innerHTML = groups.map(g => {
    const sum = g.items.reduce((s, a) => s + (a.cat && E.info[a.id] ? E.info[a.id].counted : 0), 0);
    return `<div class="sem">
      <div class="sem-head"><h3>${g.label}</h3><span class="line"></span><span class="sum">${g.items.length}건 · 반영 ${sum}점</span></div>
      <div class="t-list">${g.items.map(a => itemHTML(a, E)).join('')}</div>
    </div>`;
  }).join('');

  document.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
    setUserActs(getUserActs().filter(a => a.id !== b.dataset.del));
    render();
  }));
}

function itemHTML(a, E) {
  const c = a.cat ? CAT[a.cat] : null;
  const prog = a.progress
    ? `<div class="progress"><i style="width:${(a.progress.now / a.progress.goal) * 100}%"></i></div>` : '';
  return `<div class="t-item ${c ? '' : 'portfolio-only'}" style="--c:${c ? c.color : 'var(--plan)'}">
    <div>
      <div class="t-top">
        <span class="t-date">${fmtDate(a.date)}</span>
        ${c ? `<span class="cat-chip">${c.short}</span>` : `<span class="cat-chip" style="--c:#868e96">포트폴리오</span>`}
        ${c ? `<span class="badge ${a.status}">${STATUS[a.status].label}</span>` : ''}
      </div>
      <div class="t-title">${esc(a.title)}<span class="t-detail">${esc(a.detail || '')}</span></div>
      <div class="t-meta">
        ${c ? `<span class="tag grad">졸업인증 · ${esc(a.option)}</span>` : ''}
        ${a.portfolio ? '<span class="tag">포트폴리오</span>' : ''}
        ${c ? `<span>증빙: ${esc(c.doc)}</span>` : ''}
        ${a.id.startsWith('u') ? `<button class="del" data-del="${a.id}">삭제</button>` : ''}
      </div>
      ${prog}
    </div>
    <div class="t-pts">${ptsHTML(a, E)}</div>
  </div>`;
}

/* ---------- 활동 등록 모달 ---------- */
const fCat = $('#fCat'), fOpt = $('#fOpt');

function fillCatSelect() {
  fCat.innerHTML = CATEGORIES.map(c => `<option value="${c.id}">${c.no}. ${c.name}</option>`).join('')
    + `<option value="">졸업인증 미해당 (포트폴리오 전용)</option>`;
}
function fillOptSelect() {
  const c = CAT[fCat.value];
  $('#fOptWrap').style.display = c ? '' : 'none';
  $('#fCreditWrap').style.display = fCat.value === 'intern' ? '' : 'none';
  fOpt.innerHTML = c ? c.options.map((o, i) => `<option value="${i}">${o.label} — ${o.pts}점</option>`).join('') : '';
  updatePreview();
}
function updatePreview() {
  const c = CAT[fCat.value];
  if (!c) { $('#fPreview').textContent = '포트폴리오에만 기록되고 졸업인증 점수에는 반영되지 않아요.'; return; }
  const o = c.options[fOpt.value || 0];
  const st = $('#fStatus').value;
  const tail = st === 'approved' ? '바로 확정 점수에 반영' : st === 'planned' ? '예정 — 점수에는 아직 미반영' : '예상 점수에 반영 (승인 대기)';
  $('#fPreview').textContent = `${c.short} · ${o.label} → ${o.pts}점 (${tail}) · 규칙: ${c.note}`;
}

function openModal() {
  $('#addForm').reset();
  $('#fDate').value = new Date().toISOString().slice(0, 10);
  fillCatSelect(); fillOptSelect();
  $('#modalBg').classList.add('open');
  $('#fTitle').focus();
}
function closeModal() { $('#modalBg').classList.remove('open'); }

$('#openAdd').addEventListener('click', openModal);
$('#closeAdd').addEventListener('click', closeModal);
$('#modalBg').addEventListener('click', e => { if (e.target.id === 'modalBg') closeModal(); });
fCat.addEventListener('change', fillOptSelect);
fOpt.addEventListener('change', updatePreview);
$('#fStatus').addEventListener('change', updatePreview);

$('#addForm').addEventListener('submit', e => {
  e.preventDefault();
  const c = CAT[fCat.value];
  const o = c ? c.options[fOpt.value || 0] : null;
  const status = $('#fStatus').value;
  const act = {
    id: 'u' + Date.now(),
    date: $('#fDate').value,
    title: $('#fTitle').value.trim(),
    detail: $('#fDetail').value.trim(),
    cat: c ? c.id : null,
    option: o ? o.label : '',
    pts: o && status !== 'planned' ? o.pts : 0,
    potential: o ? o.pts : 0,
    status: c ? status : 'approved',
    credit: $('#fCredit').checked,
    portfolio: $('#fPortfolio').checked,
  };
  setUserActs([...getUserActs(), act]);
  closeModal();
  curFilter = 'all';
  render();
});

render();
