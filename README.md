# 시니어케어온 (SeniorCareOn) — v2 · 4대 메뉴 통합 포털

요양·돌봄·재활 현장의 **① 채용관(복지용구 포함) · ② 알바전용관 · ③ 양도양수 · ④ 요양보호사 교육원** 네 가지를 한 곳에서 연결하는 정적 포털 사이트입니다. 서버·DB 없이 HTML + CSS + JS 파일만으로 동작하며 GitHub Pages에 그대로 배포됩니다(웹폰트만 jsDelivr CDN 사용).

- 배포 주소: **https://gaon826.github.io/seniorcareon/**
- 저장소: https://github.com/GAON826/seniorcareon (Public, `main` 브랜치 루트)
- 디자인: v2 리뉴얼 시안(2026-12-29 반영) — 노란 포인트 `S` 로고(`logo-s.png`), 화이트·네이비(`#1B365D`), Pretendard, 개인/기업 로그인 구분 UI(모달)
- 2026-12-29 배포 기록: 4대 메뉴만 남기고 기관찾기·등급계산·용품관·개설 체크리스트는 저장소에서 내림(보호자용 B2C 사이트 재사용을 위해 `work/seniorcareon-b2c-backup/`에 사본 보관)

---

## 1. 파일 구성

```
seniorcareon/
├── index.html        # 홈 — v2 메인(히어로 검색, 4대 서비스, 10개 직종 카드, 추천 채용, 알바·양도양수·교육원·원장님 섹션, 로그인 모달)
├── jobs.html         # 채용관 — 10개 직종(복지용구 신설) · [예시] 공고 26건 · 직종/지역/검색 필터 · 상세 모달
├── parttime.html     # 알바전용관 — 계약의사(촉탁의)·건당·주말/입주 대근·단기 [예시] 8건
├── transfer.html     # 양도양수 — 주야간보호·방문요양·송영차량·집기 [예시] 매물 6건
├── education.html    # 요양보호사 교육원 찾기 — 전국 1,443곳(+간호조무사 학원 1,105곳) 공공데이터, 기본값 요양보호사 교육원
├── education.js      # 교육원 찾기 전용 스크립트 (data/education/*.json 로드·필터·페이지네이션)
├── education.css     # 교육원 찾기 전용 스타일
├── styles.css        # 공통 스타일 (채용관·알바·양도양수·교육원 본문 + 문의/약관 다이얼로그 + to-top)
├── app.js            # 공통 데이터(SCO) + 공통 스크립트(필터·문의 모달·상세 모달·약관 다이얼로그)
├── v2-chrome.css     # v2 헤더·로그인 모달·푸터 CSS (#v2Header / #v2Footer / #loginModal 스코프)
├── v2-chrome.js      # v2 헤더 모바일 메뉴 + 로그인 모달 스크립트
├── logo-s.png        # v2 로고(S) — 헤더·푸터·파비콘 275×400
├── og-image.png      # SNS 공유 썸네일(1200×630)
├── robots.txt        # 크롤러 허용(AI 검색 크롤러 포함) + 사이트맵 경로
├── sitemap.xml       # 5개 URL(홈·채용관·알바전용관·양도양수·요양보호사 교육원)
├── data/education/   # 교육원 데이터 — index.json + 시·도별 JSON 17개
└── README.md         # 이 문서
```

> `index.html`은 v2 시안의 인라인 CSS를 그대로 안고 있습니다. 서브페이지 4개는 `styles.css` + `v2-chrome.css`를 함께 불러 씁니다.

### 2026-12-29 v2 개편으로 저장소에서 내린 페이지

| 페이지 | 내용 | 대체 |
|---|---|---|
| `facilities.html` | 전국 장기요양기관·요양병원 31,870곳 | 보호자용 B2C 사이트로 재사용 예정 — `work/seniorcareon-b2c-backup/` |
| `grade.html` | 장기요양등급 모의 계산기(52항목) | 〃 |
| `supplies.html` | 용품관(쿠팡 파트너스 8종) | 〃 |
| `checklist.html` | 개설 체크리스트·운영 파트너·FAQ | 〃 |

- 백업: `work/seniorcareon-b2c-backup/` (4개 HTML + `data/facilities/` + `app.js`·`styles.css`·`og-image.png` 사본 + `MANIFEST.sha256`, `BACKUP-README.md`)
- `data/facilities/`(6.2MB, 시·도별 JSON 17개)는 저장소에 남아 있지만 어떤 화면에서도 참조하지 않습니다. 정리할 때 저장소에서 파일 17개를 지우면 되고, 사본은 백업 폴더에 있습니다.
- 라이브 `app.js`·`styles.css`에는 위 4개 페이지용 코드가 남아 있지만(다른 페이지에서 호출하지 않아 동작하지 않음) 해가 되지 않습니다. 정리할 때 함께 걷어내면 됩니다.
- 남아 있는 링크가 없는지: 5개 HTML에 `checklist.html`·`facilities.html`·`grade.html`·`supplies.html` 참조 0건, `sitemap.xml`에서도 제외.

---

## 2. 로컬에서 확인하기

```bash
cd seniorcareon
python3 -m http.server 8080
# 브라우저에서 http://localhost:8080 접속
```

---

## 3. 페이지 구성과 동작

| 페이지 | 주요 기능 |
|---|---|
| `index.html` | v2 히어로 빠른 검색(서비스·지역 → 해당 페이지로 이동), 4대 서비스 카드, 10개 직종 카드(복지용구 신설 강조), 추천 채용 4건, 알바전용관·양도양수·교육원·원장님 섹션, 개인/기업 로그인 모달, 이용약관·개인정보처리방침 다이얼로그 |
| `jobs.html` | 직종 칩 11개(전체 + 10직종: 통합돌봄·방문요양·방문재활·방문간호·**복지용구**·계약의사(촉탁의)·요양보호사·조리원·송영 운전원·시설장·행정), 지역 select, 검색어, 결과 건수, 상세 모달. `?cat=welfare`로 진입하면 복지용구 공고만 표시 |
| `parttime.html` | 유형 칩(계약의사·건당·주말/입주 대근·단기) · 지역·검색 · 상세 모달 |
| `transfer.html` | 유형 칩(주야간보호·방문요양·송영차량·집기) · 지역·검색 · 상세 모달 |
| `education.html` | **기본 화면 = 요양보호사 교육원 1,443곳** (과정 칩: 전체 / 요양보호사 교육원 / 간호조무사 학원), 시·도 → 시·군·구 연동, 기관명·동네·주소 검색, 20곳씩 페이지네이션, 카드별 공공데이터 출처 표기, 과정 상담(문의 모달) |

공통 크롬(v2) — 5개 페이지 모두 동일:

- 상단 헤더: `logo-s.png` + "시니어케어온 / SENIOR CARE ON", 4대 메뉴(채용관 · 알바전용관 · 양도양수 · 요양보호사 교육원), **개인 로그인 / 기업 로그인** 버튼, 「원장님 등록·광고」 버튼(서브페이지에서는 `index.html#owner`)
- 로그인 모달: 개인회원(구직자) / 기업회원(요양기관·복지용구·교육원) 탭 전환. **로그인·회원가입은 UI만 있고 실제 동작은 준비 중 안내**(빈 값 제출 시 "아이디와 비밀번호를 모두 입력해 주세요.", 값이 있으면 "로그인 기능은 준비 중입니다.")
- 모바일: 1080px 이하에서 햄버거 메뉴(v2 `menu-btn`·`mobile-menu`), 메뉴 안에 4대 메뉴 + 개인/기업 로그인 버튼
- 푸터: 로고 + 4대 메뉴 + **이용약관 · 개인정보처리방침**(다이얼로그) + 사업자 정보 + 공공데이터 기준 안내
- 서브페이지 현재 메뉴는 `aria-current="page"`로 표시(연한 블루 배경)
- 서브페이지에는 문의 모달(`#inqDialog`), 약관 다이얼로그, 맨 위로 버튼(`#toTop`)이 계속 있습니다. **좌·우 날개 배너와 상단 유틸리티 바는 v2 메인과 맞추기 위해 서브페이지에서도 제거**했습니다.

### 진입 URL 파라미터

- `jobs.html?cat=welfare&region=서울&q=복지용구`
- `parttime.html?type=doctor&region=경기`
- `transfer.html?type=daycare&region=인천`
- `education.html?kind=care&sido=41&sigungu=성남시 분당구&q=간호` (`kind`: `care` 요양보호사 교육원 / `nurse` 간호조무사 학원 / `all` 전체)

---

## 4. GitHub에 올리기 / GitHub Pages

`GH_TOKEN`이 무효일 때는 **로그인된 `GAON826` 브라우저 세션의 GitHub 웹 업로드**로 반영합니다(2026-12-28~29 배포 방식). 토큰 푸시가 살아 있으면 `git clone → cp → commit → push`.

- 웹 업로드: `https://github.com/GAON826/seniorcareon/upload/main` 에서 파일 선택(여러 개 한 번에) → Commit summary 입력 → Commit changes. 하위 폴더는 `.../upload/main/data/education` 처럼 경로를 붙여 업로드.
- 파일 삭제는 저장소에서 해당 파일을 연 뒤 `…` → Delete file.
- GitHub Pages: Settings → Pages → Source: Deploy from a branch → `main` / `(root)`. 커밋 후 1~2분 내 반영.
- `index.html`을 마지막에 올리면 새 페이지가 준비되기 전 링크가 깨지는 순간을 줄일 수 있습니다.

---

## 5. 배포 후 **꼭** 바꿔야 할 값

| 항목 | 현재 값 | 위치 |
|---|---|---|
| 사이트 주소 | `https://gaon826.github.io/seniorcareon/` | 5개 HTML의 `canonical`·`og:url`, JSON-LD, `sitemap.xml`(5곳), `robots.txt` |
| 문의 이메일 | `help@seniorcareon.kr` | 5개 HTML 푸터·문의 모달, `app.js`의 `SCO.site.email` |
| 대표자 / 사업자번호 / 주소 / 신고 번호 | `대표 ○○○` · `000-00-00000` · `서울특별시 ○○구 ○○로 00, 0층` · `신고 준비 중` | 5개 HTML 푸터 |
| 로그인 기능 | 준비 중 안내(UI만) | `index.html` 인라인 스크립트, `v2-chrome.js`, 각 HTML의 `#loginModal` |

```bash
cd seniorcareon
sed -i '' 's|gaon826.github.io/seniorcareon|내도메인.com|g' *.html sitemap.xml robots.txt
sed -i '' 's|help@seniorcareon\.kr|실제이메일@도메인.com|g' *.html app.js
```

---

## 6. 콘텐츠 수정 방법

### 채용 공고 (`jobs.html`)

`id="jobGrid"` 안의 `<article class="job-card job-row" data-cat="welfare" data-region="경기">` 하나를 통째로 복사해 수정합니다.

| 속성 | 값 |
|---|---|
| `data-cat` | `integrated` 통합돌봄 · `visit` 방문요양 · `rehab` 방문재활 · `nurse` 방문간호 · **`welfare` 복지용구** · `doctor` 계약의사(촉탁의)·방문진료 · `care` 요양보호사 · `cook` 조리원·영양사 · `driver` 송영 운전원 · `admin` 시설장·행정 |
| `data-region` | `서울` `경기` `인천` `부산` `대구` `대전` `광주` `울산` `세종` `강원` `충북` `충남` `전북` `전남` `경북` `경남` `제주` |

- 직종을 새로 만들 때는 ① `jobs.html`의 `#jobChips .pill`(data-cat), ② 공고 카드의 `data-cat`, ③ `app.js`의 `SCO.jobCats` 세 곳을 함께 맞춥니다(지금은 복지용구 `welfare`까지 10개).
- 상세 모달은 `<details class="job-more">` 내용이 그대로 쓰입니다. 카드만 고치면 모달도 바뀝니다.
- 실제 공고로 바꿀 때는 `[예시]` 표기와 `[예시] 안내` 박스, `#jobCount` 초기값(26)을 함께 갱신하세요.
- 홈(`index.html`)의 "10개 직종 · 26건"과 직종 카드 건수(`cat-count`)·추천 채용 4건도 함께 맞추면 좋습니다.

### 알바 공고 (`parttime.html`) · 매물 (`transfer.html`)

`#albaGrid` / `#dealGrid` 안의 카드를 같은 방식으로 수정합니다. `parttime` `data-type`: `doctor`·`percase`·`weekend`·`short` / `transfer` `data-type`: `daycare`·`visit`·`equip`.

### 교육원 (`education.html`)

카드는 `data/education/{시도코드}.json`에서 읽습니다. 행 형식 `[기관명, 구분(0=요양보호사 교육원, 1=간호조무사 학원), 시군구, 주소, 전화번호, 지정일/지정기간 시작, 종료, 정원, 홈페이지]`. 데이터 재생성은 `work/seniorcareon-education/build_education.py` 참고.

- 기본 과정 구분은 `education.js`의 `DEFAULT_KIND = "care"`(요양보호사 교육원). 필터 초기화도 이 값으로 돌아갑니다.
- 칩의 기본 활성 표시는 `education.html`의 `#eduKindChips .pill.is-active`로 맞춰져 있습니다.
- 카운트 문구: 요양보호사 교육원 **1,443곳**(국시원 요양보호사교육원 현황 2026-06-02 + 지자체 전국요양보호사교육기관표준데이터 2026-12-01), 간호조무사 학원 **1,105곳**(국시원 현황 2026-06-02 + 한국간호교육평가원 지정평가 2026-12-28) = 2,548곳.

### v2 헤더·푸터·로그인 모달

- 원본 시안: `work/seniorcareon-redesign-preview/index.html`
- 서브페이지용 CSS·JS: `v2-chrome.css`, `v2-chrome.js` (둘 다 `#v2Header`·`#v2Footer`·`#loginModal` 안에서만 적용되도록 스코프). 헤더 마크업을 고칠 때는 5개 HTML을 함께 고칩니다.
- 재생성 스크립트: `work/seniorcareon-v2-build/build_v2.py`(시안 → `v2-chrome.css`·`v2-chrome.js`·`index.html`·서브페이지 크롬) + `add_index_seo.py`

---

## 7. SEO / GEO 설정

- 5개 HTML 모두 `title`·`description`·`canonical`·Open Graph·Twitter Card·`geo.*`·`theme-color(#1B365D)`
- **JSON-LD**: 홈 `WebSite`(SearchAction 포함) + `Organization`, 서브페이지 `CollectionPage` + `BreadcrumbList` + `Organization`
- `robots.txt`: `Allow: /` + GPTBot·OAI-SearchBot·ChatGPT-User·ClaudeBot·PerplexityBot·Google-Extended 허용(AI 검색 인용 대비)
- `sitemap.xml`: 5개 URL (홈·채용관·알바전용관·양도양수·교육원), lastmod 2026-12-29
- **예시 공고에는 `JobPosting` 구조화 데이터를 넣지 않았습니다**(실제 공고가 아닌 내용을 채용 색인에 올리면 스팸 처리 위험).
- 배포 후 Google Search Console · 네이버 서치어드바이저에 사이트맵을 다시 제출하세요(기존 9개 URL에서 4개가 빠짐).

---

## 8. 운영 전 법적 체크 (중요)

- **직업정보제공사업 신고**: 구인·구직 정보를 제공하는 사업은 「근로자직업능력 개발법」에 따른 신고 대상입니다(수수료 0원, 처리 약 7일).
- **유료직업소개업**: 알선 수수료를 받는 모델이면 별도 등록이 필요합니다. 초기에는 "정보 제공 + 문의 연결" 구조가 안전합니다.
- **양도양수**: 중개·알선이 아닌 정보 제공임을 명시(사이트에 반영됨).
- **개인정보**: 문의 폼은 `mailto:`로 메일 앱에 전송됩니다. 회원가입·이력서 등록 기능을 붙이면 개인정보처리방침(수집 항목·보유 기간·파기)과 암호화 조치가 필요합니다. 이용약관·개인정보처리방침 다이얼로그(요약)가 모든 페이지 푸터에 연결되어 있습니다.
- **의료광고**: 해당 없음(병원 정보 연계 시 별도 검토).
- **계약의사(촉탁의)**: 노인복지법상 정식 제도. 노인장기요양보험법 제35조제6항의 수급자 소개·알선 금지 준수 — 채용관·알바전용관 안내 박스에 반영.
- **로그인 UI**: 실제 인증이 없는 "준비 중" 상태이며, 카카오·네이버 간편로그인 버튼도 준비 중 안내만 합니다. 정부 인증·공식 연계 문구를 넣지 않았습니다.

---

## 9. 폰트 (Pretendard)

5개 HTML `<head>`에 Pretendard Variable(jsDelivr CDN)이 연결되어 있습니다. 폰트를 못 받아도 시스템 폰트로 대체됩니다.

```html
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
```

---

## 10. 검증 결과 (2026-12-29, v2 라이브 반영 후)

- 라이브 5개 URL 모두 200 OK: `/`, `/jobs.html?cat=welfare`, `/parttime.html`, `/transfer.html`, `/education.html?kind=care`
- 전 페이지 콘솔 에러 0 · 페이지 오류 0 · 실패 요청 0
- 헤더 로고(`logo-s.png`, 275×400 원본 → 48px 높이) 정상 표시, 파비콘 `logo-s.png`, 4대 메뉴, 개인/기업 로그인 버튼
- 로그인 모달: 개인/기업 탭 전환, 빈 값 안내 메시지, ESC 닫기 정상(데스크톱·390px 모바일)
- `jobs.html?cat=welfare`: 복지용구 칩 활성 + 공고 2건(배송·설치·소독 기사, 상담·대여 코디네이터) 표시, 전체 26건
- `education.html` 기본 화면 = 요양보호사 교육원 1,443곳(활성 칩 "요양보호사 교육원")
- 360/390/680/768/900/1080/1081/1100/1200/1280/1440/1920px 가로 스크롤 0, 1081px 이상 내비 1줄·겹침 없음
- 스크린샷·검증 JSON: `work/seniorcareon-v2-build/` 및 `work/seniorcareon-redesign-preview/live-v2-*.png`

---

## 11. 다음 단계 제안

- 실제 공고·매물·교육원 제휴 문의로 `[예시]` 데이터 교체(채용관 복지용구 직종부터)
- 로그인·회원가입 실제 기능(Supabase 등) — UI와 모달은 준비됨
- 문의 폼을 Formspree·Google Forms·Cloudflare Workers 등으로 연결해 메일 앱 없이 접수
- 사업자 정보·직업정보제공사업 신고 번호 반영, `og-image.png` v2(노란 로고) 톤 교체
- 보호자용 B2C 사이트(기관찾기·등급계산·용품관·개설 체크리스트) 별도 저장소로 분리 — `work/seniorcareon-b2c-backup/`에서 시작
- 전용 도메인 연결, Google Search Console·네이버 서치어드바이저 사이트맵 재제출
