/* =========================================================
 * 학생 정보 + 활동 실적 (예시 데이터)
 * 활동실적은 한 번만 등록 → 포트폴리오와 졸업인증 점수에 동시에 반영.
 *  cat      : rules.js 의 카테고리 id (null 이면 포트폴리오 전용)
 *  option   : 점수표 세부 기준
 *  pts      : 현재 기준 점수 (예정이면 0)
 *  potential: 예정/진행중 활동이 끝났을 때 받을 점수
 *  status   : approved | pending | inprogress | planned | rejected
 *  credit   : (인턴십) 학점인정 여부
 * ========================================================= */

const STUDENT = {
  name: '김슬민',
  dept: '예술공학부',
  college: '중앙대학교 예술공학대학',
  advisor: '졸업인증 지도교수 배정 전',
  defaultTrack: 'major2026',
};

const SAMPLE_ACTIVITIES = [
  { id: 'a1', date: '2025-06-14', title: '제13회 TOPCIT 정기평가', detail: '342점',
    cat: 'topcit', option: '300~399점', pts: 5, status: 'approved', portfolio: false },
  { id: 'a2', date: '2026-05-23', title: '제15회 TOPCIT 정기평가', detail: '455점',
    cat: 'topcit', option: '400~649점', pts: 10, status: 'approved', portfolio: true },
  { id: 'a3', date: '2025-08-05', title: 'AI/SW교육원 여름 코딩캠프 보조강사', detail: '초등 대상 5일',
    cat: 'volunteer', option: '프로그램 4점', pts: 4, status: 'approved', portfolio: true },
  { id: 'a4', date: '2026-01-12', title: '초등 SW교육 겨울캠프 멘토', detail: '스크래치 수업',
    cat: 'volunteer', option: '프로그램 4점', pts: 4, status: 'approved', portfolio: true },
  { id: 'a5', date: '2026-07-20', title: '찾아가는 AI교육 봉사', detail: '중학교 2회 방문',
    cat: 'volunteer', option: '프로그램 3점', pts: 3, status: 'approved', portfolio: false },
  { id: 'a6', date: '2026-06-30', title: 'p5.js 라이브러리 문서 기여', detail: '오픈소스활용 교과 · PR 병합',
    cat: 'oss', option: '공개 기여 1건 이상', pts: 5, status: 'pending', portfolio: true },
  { id: 'a7', date: '2026-09-27', title: '교내 SW·AI 해커톤 장려상', detail: '인터랙티브 미디어 부문',
    cat: 'contest', option: '교내 주최', pts: 5, status: 'rejected', portfolio: true,
    reason: '상장 사본 미첨부 · 재제출 필요' },
  { id: 'a8', date: '2026-09-01', title: 'PRE 학부연구생 (인터랙티브미디어 연구실)', detail: '현재 13주차 / 16주',
    cat: 'lab', option: '8주 이상 16주 미만', pts: 5, potential: 10, status: 'inprogress', portfolio: true,
    progress: { now: 13, goal: 16 } },
  { id: 'a9', date: '2027-11-20', title: '예술공학 졸업작품 전시회', detail: '심사 참여 예정',
    cat: 'exhibit', option: 'Pass (심사 참여)', pts: 0, potential: 15, status: 'planned', portfolio: true },
  { id: 'a10', date: '2026-06-10', title: 'Unity 인터랙티브 설치 작품', detail: '팀 프로젝트 · 기획/개발',
    cat: null, option: '', pts: 0, status: 'approved', portfolio: true },
  { id: 'a11', date: '2025-11-28', title: '개인 웹 포트폴리오 사이트', detail: 'GitHub Pages 배포',
    cat: null, option: '', pts: 0, status: 'approved', portfolio: true },
];

/* 점수 분석 페이지의 '가정해 보기' 시나리오
 *  add     : 새 활동을 추가
 *  upgrade : 기존 활동(id)을 승인/완료된 것으로 가정 */
const SCENARIOS = [
  { id: 's1', title: '졸업전시 Pass', sub: '필수 항목 · 15점',
    add: { cat: 'exhibit', option: 'Pass (심사 참여)', pts: 15 } },
  { id: 's2', title: '연구실 인턴 16주 완료', sub: '진행중 5점 → 10점',
    upgrade: { id: 'a8', pts: 10 } },
  { id: 's3', title: '해커톤 수상 재제출 승인', sub: '반려 → 승인',
    upgrade: { id: 'a7' } },
  { id: 's4', title: '산업체 인턴십 4주', sub: '방학 단기 인턴',
    add: { cat: 'intern', option: '4주 이상 8주 미만', pts: 4, credit: false } },
  { id: 's5', title: 'TOPCIT 650점 이상', sub: '재응시 · 최고점만 인정',
    add: { cat: 'topcit', option: '650~849점', pts: 15 } },
  { id: 's6', title: 'KCI 저널 주저자', sub: '논문 게재',
    add: { cat: 'paper', option: 'KCI 저널 주저자', pts: 10 } },
  { id: 's7', title: '해외 교환학생 8주', sub: '1회 한정',
    add: { cat: 'exchange', option: '8주 이상', pts: 3 } },
  { id: 's8', title: 'SW교육 봉사 1건 더', sub: '프로그램 3점',
    add: { cat: 'volunteer', option: '프로그램 3점', pts: 3 } },
];
