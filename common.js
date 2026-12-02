/* 공통: 저장소, 트랙 선택, 링 게이지, 유틸 */

const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 저장 불가 환경 */ } },
};

const getTrackId = () => { const t = LS.get('gf_track', STUDENT.defaultTrack); return TRACKS[t] ? t : STUDENT.defaultTrack; };
const setTrackId = t => LS.set('gf_track', t);
const getUserActs = () => LS.get('gf_user_acts', []);
const setUserActs = list => LS.set('gf_user_acts', list);
const getActivities = () => [...SAMPLE_ACTIVITIES, ...getUserActs()];

const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const fmtDate = d => d.replaceAll('-', '.');
const $ = sel => document.querySelector(sel);

function trackSelectHTML(id) {
  const cur = getTrackId();
  return `<select id="${id}" class="track-select" aria-label="졸업인증 기준">
    ${Object.entries(TRACKS).map(([k, t]) =>
      `<option value="${k}" ${k === cur ? 'selected' : ''}>${t.label} · ${t.target}점</option>`).join('')}
  </select>`;
}

function bindTrackSelect(id, onChange) {
  const el = document.getElementById(id);
  if (el) el.addEventListener('change', e => { setTrackId(e.target.value); onChange(); });
}

/**
 * 링 게이지 SVG. segs: [{v, color, opacity}] 누적, target 기준 한 바퀴
 */
function ringSVG({ size = 240, stroke = 20, target, segs }) {
  const r = (size - stroke) / 2, cx = size / 2, C = 2 * Math.PI * r;
  let acc = 0, arcs = '';
  segs.forEach(s => {
    const v = Math.max(0, Math.min(s.v, target - acc));
    if (v <= 0) return;
    const len = (v / target) * C;
    const gap = len > 4 ? 2 : 0;
    arcs += `<circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="${s.color}"
      stroke-opacity="${s.opacity ?? 1}" stroke-width="${stroke}" stroke-linecap="butt"
      stroke-dasharray="${len - gap} ${C - len + gap}" stroke-dashoffset="${-(acc / target) * C}">
      <title>${esc(s.label || '')} ${s.v}점</title></circle>`;
    acc += v;
  });
  return `<svg viewBox="0 0 ${size} ${size}" class="ring-svg" role="img">
    <g transform="rotate(-90 ${cx} ${cx})">
      <circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="var(--track)" stroke-width="${stroke}"/>
      ${arcs}
    </g></svg>`;
}

function semesterOf(date) {
  const [y, m] = date.split('-').map(Number);
  if (m <= 2) return { key: `${y - 1}-4`, label: `${y - 1} 겨울방학` };
  if (m <= 6) return { key: `${y}-1`, label: `${y} 1학기` };
  if (m <= 8) return { key: `${y}-2`, label: `${y} 여름방학` };
  return { key: `${y}-3`, label: `${y} 2학기` };
}
