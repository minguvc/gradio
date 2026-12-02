# GradFolio — 예술공학부 SW졸업인증 포트폴리오 시각화

복잡한 포트폴리오 활동을 **SW졸업인증제 점수표([별표1])** 규칙대로 자동 계산해서 시각화하는 정적 웹페이지입니다.
빌드 과정 없이 HTML/CSS/JS만으로 동작하므로 GitHub Pages에 그대로 올리면 됩니다.

## 페이지 구성

| 페이지 | 내용 |
|---|---|
| `index.html` (1. 내 활동) | 이름·학과 프로필, 확정/검토중 점수 링, 점수 구성 막대, 학기별 활동 타임라인, 활동 등록 |
| `score.html` (2. 점수 분석) | 목표 대비 게이지, 통과 조건 체크리스트, 차감 워터폴, 항목별 상한·여유 막대, "남은 점수 채우기" 시뮬레이터, 점수표 원문 |

## 폴더 구조

```
├── index.html
├── score.html
├── css/style.css
├── js/
│   ├── rules.js    # 점수표 규칙 + 계산 엔진 (내규 바뀌면 여기만 수정)
│   ├── data.js     # 학생 정보, 활동 데이터(예시), 시뮬레이션 시나리오
│   ├── common.js   # 저장소(localStorage), 링 게이지 등 공통 함수
│   ├── index.js    # 1페이지
│   └── score.js    # 2페이지
└── .nojekyll
```

## 계산 규칙 (rules.js)

- 기준 점수: 주전공(2026학년도 이후 입학) 30점 / 주전공(2025학년도 이전, 경과조치) 20점 / 복수전공 15점 — 화면에서 선택
- 졸업 전시회 참여는 필수 (Pass 15점, Fail 5점)
- 1회 한정 항목(TOPCIT·오픈소스·교환학생·취업·졸업전시): 여러 건이면 최고점 1건만 인정
- 인턴십: 학점인정 현장실습은 여러 건, 미인정 개별 인턴십은 1회(최대 16점)
- 상한: 연구실인턴 15점, 경진대회 25점, SW교육 봉사 10점
- 상태: 승인(확정) / 검토중·진행중(예상) / 예정·반려(미반영)

## 데이터 수정

- 기본 활동은 `js/data.js`의 `SAMPLE_ACTIVITIES`에서 수정
- 화면의 **＋ 활동 등록**으로 추가한 활동은 브라우저(localStorage)에 저장됨

## GitHub Pages 배포

1. 새 저장소를 만들고 이 폴더의 파일을 모두 올립니다.
   ```bash
   git init
   git add .
   git commit -m "GradFolio 시각화 페이지"
   git branch -M main
   git remote add origin https://github.com/<아이디>/<저장소명>.git
   git push -u origin main
   ```
2. 저장소 **Settings → Pages → Build and deployment**에서 Source를 `Deploy from a branch`, Branch를 `main` / `(root)`로 저장
3. 1~2분 뒤 `https://<아이디>.github.io/<저장소명>/` 에서 확인

## 출처

중앙대학교 예술공학부 「SW졸업인증제 운영에 관한 내규」 및 [별표1] SW졸업인증제 점수표 (2025.12.26 제정).
최종 인정 여부와 대외 수상 등급은 졸업사정위원회가 결정합니다.
