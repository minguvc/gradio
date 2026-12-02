/* 2페이지: 점수 분석 + 시뮬레이터 */

const selected = new Set(LS.get('gf_sims', []));

function buildSimActs(acts, simIds) {
  let out = acts.map(a => ({ ...a }));
  SCENARIOS.filter(s => simIds.includes(s.id)).forEach(s => {
    if (s.upgrade) {
      const t = out.find(a => a.id === s.upgrade.id);
      if (t) { t.status = 'sim'; if (s.upgrade.pts != null) t.pts = s.upgrade.pts; }
    } else if (s.add) {
      out.push({ id: 'sim-' + s.id, date: '2099-01-01', title: s.title, status: 'sim', ...s.add });
    }
  });
  return out;
}

function render() {
  const acts = getActivities();
  const track = TRACKS[getTrackId()];
  const C = computeScore(acts, CONFIRMED);
  const E = computeScore(acts, EXPECTED);
  const S = computeScore(buildSimActs(acts, [...selected]), SIMULATED);

  $('#who').textContent = `${STUDENT.name} · ${STUDENT.dept}`;
  $('#trackBox').innerHTML = trackSelectHTML('trackSel');
  bindTrackSelect('trackSel', render);

  renderGauge(C, E, S, track);
  renderChecklist(acts, S, track);
  renderWaterfall(acts, C, track);
  renderCatRows(C, E, S);
  renderSims(acts, E, track);
  renderRuleTable();
}

function renderGauge(C, E, S, track) {
  const pend = E.total - C.total, sim = S.total - E.total;
  const hasSim = selected.size > 0;
  $('#gauge').innerHTML = ringSVG({
    size: 260, stroke: 24, target: track.target,
    segs: [{ v: C.total, color: 'var(--accent)', label: '확정' },
           { v: pend, color: 'var(--pending)', label: '검토·진행중' },
           { v: sim, color: 'var(--accent)', opacity: .3, label: '가정' }],
  }) + `<div class="ring-center">
      <div class="big">${hasSim ? S.total : E.total}<small>/${track.target}</small></div>
      <div class="cap">${hasSim ? '가정 포함 예상 점수' : '예상 점수 (검토중 포함)'}</div>
    </div>`;

  $('#layers').innerHTML = `
    <div class="layer"><span class="sw" style="background:var(--accent)"></span><span>확정 (승인 완료)</span><b>${C.total}점</b></div>
    <div class="layer"><span class="sw" style="background:var(--pending)"></span><span>검토중 · 진행중</span><b>+${pend}점</b></div>
    <div class="layer"><span class="sw" style="background:var(--accent);opacity:.3"></span><span>가정한 활동</span><b>+${sim}점</b></div>
    <div class="layer"><span class="sw" style="background:var(--track)"></span><span>목표 (${esc(track.label)})</span><b>${track.target}점</b></div>`;

  const cur = S.total, left = Math.max(0, track.target - cur);
  const msg = $('#gapMsg');
  if (left === 0 && S.exhibit) {
    msg.className = 'gap-msg pass';
    msg.textContent = `통과 기준 충족! 목표보다 ${cur - track.target}점 여유가 있어요.`;
  } else {
    msg.className = 'gap-msg';
    const parts = [];
    if (left > 0) parts.push(`${left}점 더 필요`);
    if (!S.exhibit) parts.push('필수 졸업 전시회 참여 필요');
    msg.textContent = parts.join(' + ');
  }
}

function renderChecklist(acts, S, track) {
  $('#ckDesc').textContent = selected.size ? '가정한 활동까지 포함한 기준' : '검토·진행 중인 활동까지 포함한 예상 기준';
  const waiting = acts.filter(a => a.cat && ['pending', 'inprogress'].includes(a.status));
  const rejected = acts.filter(a => a.cat && a.status === 'rejected');
  const ok1 = S.total >= track.target;
  const items = [
    { ok: ok1 ? 'ok' : 'no', t: `졸업인증 점수 ${track.target}점 이상`, s: track.label, v: `${S.total} / ${track.target}` },
    { ok: S.exhibit ? 'ok' : 'no', t: '졸업 전시회 참여 (필수)', s: '심사 참여 필수 · Pass 15점 / Fail 5점', v: S.exhibit ? '충족' : '미충족' },
    { ok: waiting.length ? 'info' : 'ok', t: '승인 대기 중인 활동', s: waiting.map(a => CAT[a.cat].short).join(', ') || '없음', v: `${waiting.length}건` },
    { ok: rejected.length ? 'no' : 'ok', t: '반려 · 보완 필요', s: rejected.map(a => a.reason).join(', ') || '없음', v: `${rejected.length}건` },
    { ok: 'info', t: '신청 마감', s: '졸업학기 기말고사 종료 전 · 지도교수 승인 후 학부사무실 제출', v: '' },
  ];
  const icon = { ok: '✓', no: '!', info: 'i' };
  $('#checklist').innerHTML = items.map(i => `
    <div class="ck ${i.ok}"><span class="ic">${icon[i.ok]}</span>
      <div><div class="t">${i.t}</div><div class="s">${esc(i.s)}</div></div>
      <span class="v">${i.v}</span></div>`).join('');
}

function renderWaterfall(acts, C, track) {
  const scored = acts.filter(a => a.cat && a.pts > 0);
  const raw = scored.reduce((s, a) => s + a.pts, 0);
  const rej = scored.filter(a => a.status === 'rejected').reduce((s, a) => s + a.pts, 0);
  const wait = scored.filter(a => ['pending', 'inprogress'].includes(a.status)).reduce((s, a) => s + a.pts, 0);
  const dup = CATEGORIES.reduce((s, c) => s + C.byCat[c.id].dup, 0);
  const cap = CATEGORIES.reduce((s, c) => s + C.byCat[c.id].capEx, 0);
  const steps = [
    { label: '등록한 점수 합계', v: raw, total: true, color: '#868e96' },
    { label: '반려', v: -rej, color: '#fa5252' },
    { label: '검토·진행중', v: -wait, color: '#f59f00' },
    { label: '1회 한정 중복', v: -dup, color: '#e8590c' },
    { label: '항목 상한 초과', v: -cap, color: '#c2255c' },
    { label: '확정 인정 점수', v: C.total, total: true, color: '#5b4bff' },
  ];

  const W = 860, H = 300, padL = 40, padR = 20, padT = 30, padB = 54;
  const maxV = Math.max(raw, track.target, 1) * 1.08;
  const y = v => padT + (H - padT - padB) * (1 - v / maxV);
  const n = steps.length, slot = (W - padL - padR) / n, bw = slot * 0.56;
  let run = 0, svg = '';

  // y 눈금
  const tickStep = maxV > 40 ? 10 : 5;
  for (let t = 0; t <= maxV; t += tickStep) {
    svg += `<line x1="${padL}" x2="${W - padR}" y1="${y(t)}" y2="${y(t)}" stroke="#eef0f5"/>
            <text x="${padL - 8}" y="${y(t) + 4}" text-anchor="end" font-size="11" fill="#8a90a3">${t}</text>`;
  }
  // 목표선
  svg += `<line x1="${padL}" x2="${W - padR}" y1="${y(track.target)}" y2="${y(track.target)}" stroke="#5b4bff" stroke-dasharray="6 5" stroke-width="1.5"/>
          <text x="${W - padR}" y="${y(track.target) - 6}" text-anchor="end" font-size="12" font-weight="700" fill="#5b4bff">목표 ${track.target}점</text>`;

  steps.forEach((s, i) => {
    const x = padL + slot * i + (slot - bw) / 2;
    let top, bot;
    if (s.total) { top = y(s.v); bot = y(0); run = s.v; }
    else { const from = run; run += s.v; top = y(from); bot = y(run); }
    const h = Math.max(bot - top, s.v === 0 ? 0 : 2);
    svg += `<rect x="${x}" y="${top}" width="${bw}" height="${h}" rx="6" fill="${s.color}" ${s.total ? '' : 'fill-opacity=".85"'}>
              <title>${s.label} ${s.v}점</title></rect>`;
    const lbl = s.total ? `${s.v}점` : (s.v === 0 ? '0' : `${s.v}`);
    svg += `<text x="${x + bw / 2}" y="${top - 8}" text-anchor="middle" font-size="14" font-weight="800" fill="${s.v === 0 ? '#adb5bd' : '#1a1d29'}">${lbl}</text>`;
    svg += `<text x="${x + bw / 2}" y="${H - padB + 22}" text-anchor="middle" font-size="12" font-weight="600" fill="#4a5065">${s.label}</text>`;
    if (i < n - 1) {
      const yy = y(run);
      svg += `<line x1="${x + bw}" x2="${x + slot}" y1="${yy}" y2="${yy}" stroke="#adb5bd" stroke-dasharray="3 3"/>`;
    }
  });
  $('#waterfall').innerHTML = `<svg class="wf-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="점수 차감 워터폴 차트">${svg}</svg>`;
}

function renderCatRows(C, E, S) {
  const SCALE = 25;
  const p = v => Math.min(v, SCALE) / SCALE * 100;
  $('#catRows').innerHTML = CATEGORIES.map(c => {
    const conf = C.byCat[c.id].counted;
    const pend = Math.max(0, E.byCat[c.id].counted - conf);
    const sim = Math.max(0, S.byCat[c.id].counted - E.byCat[c.id].counted);
    const ex = S.byCat[c.id].dup + S.byCat[c.id].capEx;
    const mx = catMax(c);
    const got = S.byCat[c.id].counted;
    const ghost = mx
      ? `<div class="bar-ghost" style="width:${p(mx)}%" title="최대 ${mx}점"></div>`
      : `<div class="bar-ghost open" style="width:100%" title="상한 없음"></div>`;
    const room = mx ? (mx - got > 0 ? `여유 ${mx - got}` : '<span style="color:#e8590c">상한 도달</span>') : '상한 없음';
    return `<div class="cat-row" style="--c:${c.color}">
      <div class="nm"><i class="dot" style="background:${c.color}"></i>
        <span>${c.short}${c.required ? '<span class="req">필수</span>' : ''}<small>${esc(c.note)}</small></span></div>
      <div class="bar-track"><div class="grid-lines"></div>${ghost}
        <div class="bar-fill">
          <i style="width:${conf / SCALE * 100}%;background:${c.color}" title="확정 ${conf}점"></i>
          <i class="pend" style="width:${pend / SCALE * 100}%" title="검토·진행중 ${pend}점"></i>
          <i class="s-sim" style="width:${sim / SCALE * 100}%" title="가정 ${sim}점"></i>
          <i class="ex" style="width:${ex / SCALE * 100}%" title="규칙상 제외 ${ex}점"></i>
        </div></div>
      <div class="val"><b>${got}</b>${mx ? ` / ${mx}` : ''}<br>${room}</div>
    </div>`;
  }).join('');
}

function renderSims(acts, E, track) {
  const base = E.total;
  const left = Math.max(0, track.target - base);
  $('#simTitle').textContent = left > 0
    ? `남은 ${left}점${E.exhibit ? '' : ' + 필수 졸업전시'}, 어떻게 채울까?`
    : (E.exhibit ? '이미 충족! 여유 점수 확인하기' : '점수는 충족 · 졸업전시만 남았어요');

  $('#simGrid').innerHTML = SCENARIOS.map(s => {
    const alone = computeScore(buildSimActs(acts, [s.id]), SIMULATED);
    const d = alone.total - base;
    const cat = CAT[s.add ? s.add.cat : acts.find(a => a.id === s.upgrade.id)?.cat];
    let why = '';
    if (d === 0) {
      const r = alone.byCat[cat.id];
      why = r.capEx ? `상한 ${cat.cap}점에 걸려 효과 없음` : '1회 한정 · 기존 점수가 더 높음';
    } else if (s.add && d < s.add.pts) why = `${s.add.pts}점 중 규칙상 ${d}점만 증가`;
    const fills = left > 0 && d >= left;
    return `<button class="sim ${selected.has(s.id) ? 'on' : ''}" data-s="${s.id}" style="--c:${cat.color}">
      ${fills ? '<span class="fill-badge">단독 충족</span>' : ''}
      <span class="st"><i class="dot" style="background:${cat.color}"></i>${cat.short}</span>
      <span class="tt">${esc(s.title)}</span>
      <span class="dl ${d === 0 ? 'zero' : ''}">+${d}점</span>
      <span class="why">${esc(why || s.sub)}</span>
    </button>`;
  }).join('');

  document.querySelectorAll('#simGrid .sim').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.s;
    selected.has(id) ? selected.delete(id) : selected.add(id);
    LS.set('gf_sims', [...selected]);
    render();
  }));
}

function renderRuleTable() {
  $('#ruleTable').innerHTML = `<tr><th>#</th><th>항목</th><th>점수</th><th>검증서류</th><th>조건</th></tr>` +
    CATEGORIES.map(c => `<tr>
      <td>${c.no}</td><td><b>${esc(c.name)}</b></td>
      <td class="opts">${c.options.length > 4 && c.id === 'volunteer' ? '프로그램별 1~5점' : c.options.map(o => `${o.label} ${o.pts}점`).join('<br>')}</td>
      <td class="opts">${esc(c.doc)}</td><td class="opts">${esc(c.note)}</td></tr>`).join('');
}

$('#simReset').addEventListener('click', () => { selected.clear(); LS.set('gf_sims', []); render(); });
render();
