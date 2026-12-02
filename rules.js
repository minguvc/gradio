/* =========================================================
 * SW졸업인증제 점수표 [별표1] — 2025.12.26 제정 내규 기준
 * 규칙만 이 파일에 모아 둠. 내규가 바뀌면 여기만 고치면 됨.
 * rule:
 *   'multi'  : 여러 건 인정
 *   'max1'   : 1회 한정 (여러 건이면 최고점 1건만)
 *   'intern' : 학점인정 인턴십은 여러 건, 미인정 개별 인턴십은 1회(최대 16점)
 * cap: 항목 최대 인정 점수 (없으면 null)
 * ========================================================= */

const TRACKS = {
  major2026: { label: '주전공 · 2026학년도 이후 입학', target: 30 },
  major2025: { label: '주전공 · 2025학년도 이전 입학 (경과조치)', target: 20 },
  double:    { label: '복수전공', target: 15 },
};

const CATEGORIES = [
  { id: 'exhibit', no: 1, name: '졸업 전시회 참여', short: '졸업전시', color: '#f76707',
    rule: 'max1', cap: null, required: true, doc: '참여확인증',
    note: '예술공학부 졸업 필수 · 심사 참여 필수',
    options: [{ label: 'Pass (심사 참여)', pts: 15 }, { label: 'Fail (심사 참여)', pts: 5 }] },
  { id: 'topcit', no: 2, name: 'TOPCIT', short: 'TOPCIT', color: '#4263eb',
    rule: 'max1', cap: null, doc: 'TOPCIT 성적표',
    note: '최고점수 1회 한정 · 졸업시점 3년 이내 점수만',
    options: [{ label: '850점 이상', pts: 20 }, { label: '650~849점', pts: 15 },
              { label: '400~649점', pts: 10 }, { label: '300~399점', pts: 5 }] },
  { id: 'intern', no: 3, name: '산업체 인턴십 · 현장실습', short: '인턴십', color: '#0ca678',
    rule: 'intern', cap: null, doc: '재직/인턴십증명서, 성적증명서',
    note: '학점인정 인턴십은 여러 건, 미인정 개별 인턴십은 1회 최대 16점',
    options: [{ label: '16주 이상', pts: 16 }, { label: '8주 이상 16주 미만', pts: 8 },
              { label: '4주 이상 8주 미만', pts: 4 }] },
  { id: 'startup', no: 4, name: '신규창업', short: '창업', color: '#f59f00',
    rule: 'multi', cap: null, doc: '사업자등록증, 투자유치 증빙',
    note: '여러 건 인정',
    options: [{ label: '창업 (법인)', pts: 25 }, { label: '창업 (개인)', pts: 15 },
              { label: '예비창업 투자유치', pts: 15 }] },
  { id: 'lab', no: 5, name: '연구실 인턴', short: '연구실인턴', color: '#7048e8',
    rule: 'multi', cap: 15, doc: 'PRE/SW학부연구생 증명서 또는 산단 과제 참여 증명서',
    note: '본인 소속 학부 연구실 한정 · 최대 15점',
    options: [{ label: '16주 이상', pts: 10 }, { label: '8주 이상 16주 미만', pts: 5 }] },
  { id: 'paper', no: 6, name: '논문 게재/발표', short: '논문', color: '#ae3ec9',
    rule: 'multi', cap: null, doc: '논문, URL/DOI 또는 합격 이메일',
    note: '여러 건 인정',
    options: [{ label: 'SCIE/BK학술대회 주저자', pts: 25 }, { label: 'KCI 저널 주저자', pts: 10 },
              { label: '국제학술대회 주저자', pts: 6 }, { label: 'SCIE/BK학술대회 공저자', pts: 5 },
              { label: '국내학술대회 주저자', pts: 3 }] },
  { id: 'oss', no: 7, name: '오픈소스SW 공개 기여', short: '오픈소스', color: '#1098ad',
    rule: 'max1', cap: null, doc: '오픈소스 공개링크',
    note: '오픈소스활용 교과 실적 · 1회 한정',
    options: [{ label: '공개 기여 1건 이상', pts: 5 }] },
  { id: 'contest', no: 8, name: 'SW·AI 경진대회/해커톤/공모전 수상', short: '경진대회', color: '#e64980',
    rule: 'multi', cap: 25, doc: '상장, 참가확인증, 참석 사진',
    note: '여러 건 인정 · 최대 25점 · 대외 등급은 졸업사정위원회 결정',
    options: [{ label: '대외 주최 (상위)', pts: 10 }, { label: '대외 주최', pts: 5 },
              { label: '예술공학졸업전 수상 (상위)', pts: 10 }, { label: '예술공학졸업전 수상', pts: 5 },
              { label: '교내 주최', pts: 5 }] },
  { id: 'exchange', no: 9, name: '해외 교환학생 · 현장교육', short: '교환학생', color: '#1c7ed6',
    rule: 'max1', cap: null, doc: '해당 내용 증빙 서류',
    note: '1회 한정',
    options: [{ label: '16주 이상', pts: 5 }, { label: '8주 이상', pts: 3 }] },
  { id: 'job', no: 10, name: '재학 중 SW·AI 산업체 취업', short: '취업', color: '#5c940d',
    rule: 'max1', cap: null, doc: '4대보험증명서',
    note: '졸업 2개월 전 시점 증빙 · SW·AI 기업/직무 한정',
    options: [{ label: 'SW·AI 관련 취업', pts: 10 }] },
  { id: 'volunteer', no: 11, name: 'SW교육 봉사활동', short: 'SW봉사', color: '#37b24d',
    rule: 'multi', cap: 10, doc: 'AI/SW교육원 확인서',
    note: 'AI/SW교육원 주관 프로그램 · 여러 건 · 최대 10점',
    options: [5, 4, 3, 2, 1].map(p => ({ label: `프로그램 ${p}점`, pts: p })) },
];

const CAT = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));

const STATUS = {
  approved:   { label: '승인' },
  pending:    { label: '검토중' },
  inprogress: { label: '진행중' },
  planned:    { label: '예정' },
  rejected:   { label: '반려' },
  sim:        { label: '가정' },
};

const CONFIRMED = ['approved'];
const EXPECTED = ['approved', 'pending', 'inprogress'];
const SIMULATED = ['approved', 'pending', 'inprogress', 'sim'];

/** 항목별 이론상 최대 인정 점수 (상한이 없으면 null) */
function catMax(c) {
  if (c.cap) return c.cap;
  if (c.rule === 'max1') return Math.max(...c.options.map(o => o.pts));
  return null;
}

const sumPts = list => list.reduce((s, a) => s + a.pts, 0);
const best = list => list.reduce((m, a) => (a.pts > m.pts ? a : m));

/**
 * 점수 계산 엔진
 * @param acts      활동 배열
 * @param statuses  계산에 포함할 상태 목록
 * @returns { total, exhibit, byCat{raw,dup,capEx,counted,n}, info{id:{counted,note}} }
 */
function computeScore(acts, statuses) {
  const inc = new Set(statuses);
  const byCat = {}, info = {};
  let total = 0;

  for (const c of CATEGORIES) {
    const list = acts
      .filter(a => a.cat === c.id && inc.has(a.status) && a.pts > 0)
      .sort((x, y) => x.date.localeCompare(y.date));

    let kept = list, dupList = [];
    if (c.rule === 'max1' && list.length) {
      const b = best(list);
      kept = [b];
      dupList = list.filter(a => a !== b);
    } else if (c.rule === 'intern') {
      const credit = list.filter(a => a.credit);
      const indiv = list.filter(a => !a.credit);
      kept = [...credit];
      if (indiv.length) {
        const b = best(indiv);
        kept.push(b);
        dupList = indiv.filter(a => a !== b);
      }
      kept.sort((x, y) => x.date.localeCompare(y.date));
    }

    let remain = c.cap ?? Infinity, counted = 0;
    kept.forEach(a => {
      const p = Math.min(a.pts, remain);
      remain -= p;
      counted += p;
      info[a.id] = { counted: p, note: p < a.pts ? `상한 ${c.cap}점 초과로 ${a.pts - p}점 제외` : '' };
    });
    dupList.forEach(a => {
      info[a.id] = { counted: 0, note: c.rule === 'intern' ? '개별 인턴십 1회 한정' : '1회 한정 · 최고점만 인정' };
    });

    byCat[c.id] = {
      raw: sumPts(list),
      dup: sumPts(dupList),
      capEx: sumPts(kept) - counted,
      counted,
      n: list.length,
    };
    total += counted;
  }

  const exhibit = acts.some(a => a.cat === 'exhibit' && inc.has(a.status) && a.pts > 0);
  return { total, exhibit, byCat, info };
}
