# 시니어케어온 (SeniorCareOn) — 정식 웹사이트

요양·돌봄·재활 인력 **채용**과 **센터 개설·양도양수**를 한 곳에서 연결하는 정적 웹사이트입니다.
외부 CDN·서버 없이 `index.html` 하나로 동작하며, GitHub → Vercel / Cloudflare Pages에 그대로 올려 배포할 수 있습니다.

- 브랜드 컬러: 딥그린 `#165b45` + 웜골드 `#d97706` + 화이트 카드
- 구성: 단일 채용관(8개 직종) · 알바전용관 · 센터 양도양수·매물 · 개설 체크리스트 · 제휴(직무별 교육업체 4분야 + 운영 파트너) · FAQ · 문의
- 반응형: 모바일 ~ 데스크톱 (헤더 1120px 기준 전환, 카드 1/2/3열)

---

## 1. 파일 구성

```
seniorcareon/
├── index.html      # 웹사이트 전체 (HTML + CSS + JS 인라인, 외부 요청 없음)
├── og-image.png    # SNS 공유 썸네일 (1200×630)
├── robots.txt      # 크롤러 허용 + AI 검색 크롤러 허용 + 사이트맵 경로
├── sitemap.xml     # 기본 사이트맵 (루트 1개 URL)
└── README.md       # 이 문서
```

배포 시 **이 폴더의 파일 4개(index.html, og-image.png, robots.txt, sitemap.xml)** 를 저장소 루트에 올리면 됩니다.

---

## 2. 로컬에서 확인하기

1. `index.html`을 더블클릭하면 바로 열립니다(인터넷 없어도 동일하게 보입니다).
2. 로컬 서버로 보고 싶다면:

```bash
cd seniorcareon
python3 -m http.server 8080
# 브라우저에서 http://localhost:8080 접속
```

---

## 3. GitHub(`GAON826`)에 올리기

### 방법 A — 웹에서 업로드 (가장 간단)

1. `github.com` 로그인 → 우측 상단 **+ → New repository**
2. Repository name: `seniorcareon` / 공개(Public) 선택 → **Create repository**
3. 생성된 저장소에서 **Add file → Upload files**
4. `index.html`, `og-image.png`, `robots.txt`, `sitemap.xml`, `README.md` 를 끌어다 놓기 → **Commit changes**

### 방법 B — 터미널(git)

```bash
cd seniorcareon
git init
git add .
git commit -m "시니어케어온 정식 웹사이트 v1"
git branch -M main
git remote add origin https://github.com/GAON826/seniorcareon.git
git push -u origin main
```

> 저장소 이름은 `seniorcareon`으로 만들면 주소가 `https://github.com/GAON826/seniorcareon` 이 됩니다. 다른 이름을 써도 배포에는 문제 없습니다.

---

## 4. 무료 배포

### ① Vercel (추천 — 가장 빠름)

1. `vercel.com` → **Continue with GitHub** 로그인
2. **Add New… → Project** → `seniorcareon` 저장소 **Import**
3. 설정 그대로 두고(Framework Preset: **Other**, Build Command 없음, Output Directory 비움) → **Deploy**
4. 약 20초 뒤 `https://seniorcareon.vercel.app` 같은 주소가 나옵니다.

### ② Cloudflare Pages

1. `dash.cloudflare.com` → **Workers & Pages → Create → Pages → Connect to Git**
2. 저장소 선택 → Framework preset **None**, Build command **비움**, Build output directory **`/`**
3. **Save and Deploy** → `https://seniorcareon.pages.dev`

### ③ GitHub Pages (보너스)

저장소 → **Settings → Pages → Source: Deploy from a branch → main / (root) → Save**
`https://gaon826.github.io/seniorcareon/` 로 열립니다.

### 도메인 연결(선택)

- 도메인 구입: 가비아 · Cloudflare Registrar · Namecheap 등
- Vercel: 프로젝트 → **Settings → Domains → Add** → 안내되는 A/CNAME 레코드를 도메인 업체 DNS에 입력
- Cloudflare Pages: 프로젝트 → **Custom domains → Set up a domain**

---

## 5. 배포 후 **꼭** 바꿔야 할 값

현재 사이트에는 예시 도메인·연락처·사업자 정보가 들어 있습니다. 아래를 실제 값으로 교체하세요.

| 항목 | 현재 값 | 위치 |
|---|---|---|
| 사이트 주소 | `https://gaon826.github.io/seniorcareon` (12곳) | `index.html`의 canonical·og:url·og:image·twitter:image·JSON-LD, `robots.txt` Sitemap, `sitemap.xml` loc |
| 문의 이메일 | `help@seniorcareon.kr` (8곳) | 헤더·푸터·문의 섹션·폼 안내문·메일 전송 스크립트 |
| 대표자 | `대표 ○○○` | 푸터 사업자 정보 |
| 사업자등록번호 | `000-00-00000` | 푸터 사업자 정보 |
| 주소 | `서울특별시 ○○구 ○○로 00, 0층` | 푸터 사업자 정보 |
| 신고 번호 | `직업정보제공사업 신고 준비 중` 등 | 푸터 (신고 완료 후 번호 기재) |

빠른 치환 예시(터미널):

```bash
cd seniorcareon
# macOS
sed -i '' 's/gaon826\.github\.io\/seniorcareon/내도메인.com/g' index.html robots.txt sitemap.xml
sed -i '' 's/help@seniorcareon\.kr/실제이메일@도메인.com/g' index.html
```

> 도메인을 바꾼 뒤에는 Vercel/Cloudflare에서 **재배포(Redeploy)** 하고, Google Search Console·네이버 서치어드바이저에 새 도메인을 등록하세요.

---

## 6. 콘텐츠 수정 방법

### 채용 공고 추가/수정

`index.html`에서 `<div class="card-grid job-grid" id="jobGrid">` 안의 `<article class="job-card …">` 하나를 통째로 복사해 수정합니다.

```html
<article class="job-card" data-cat="care" data-region="서울">
```

| 속성 | 값 |
|---|---|
| `data-cat` | `integrated` 통합돌봄 · `rehab` 방문재활 · `nurse` 방문간호 · `doctor` 계약의사(촉탁의) · `care` 요양보호사 · `cook` 조리원·영양사 · `driver` 송영 운전원 · `admin` 시설장·행정 |
| `data-region` | `서울` `경기` `인천` `부산` `대구` `대전` `광주` `울산` `세종` `강원` `충북` `충남` `전북` `전남` `경북` `경남` `제주` |

- 채용관은 **등급(플래티넘·VIP·일반) 구분이 없는 단일 리스트**입니다. 카드 상단 배지는 상태 표시용이므로 `신규`(badge-status--new) · `급구`(badge-status--urgent) · `모집중`(badge-status--open) 중에서 고르면 됩니다: `<span class="badge-status badge-status--new">신규</span>`
- 계약의사(촉탁의) 공고는 `직종`을 `계약의사(촉탁의) · 방문진료`로 적고 제목에도 공식 명칭을 함께 씁니다(예: `[예시] ○○주야간보호센터 계약의사(촉탁의) (월 2회)`). 알바 공고도 `계약의사(촉탁의)`로 표기합니다.
- **실제 공고로 바꿀 때는 `[예시]` 표기와 상단 `[예시] 안내` 박스를 제거**해야 합니다. 예시가 남아 있으면 실제 공고로 보이지 않습니다.
- 알바 공고는 `id="albaGrid"`, 매물은 `id="dealGrid"` 안의 카드를 같은 방식으로 수정합니다(`data-type` 사용: `doctor/percase/weekend/short`, `daycare/visit/equip`).
- 새 공고를 추가하면 총 건수 표시(`#jobCount` 등)는 자동으로 다시 계산됩니다.

### 교육기관(직무별 교육업체) 추가/수정

`<div class="edu-grid" id="eduGrid">` 안의 `<article class="edu-card" data-field="care" data-region="서울">` 하나를 복사해 수정합니다. 카드 안의 지역·역 표기(`<p class="edu-org">`)는 검색어 대상에 그대로 포함되므로 **동네·지하철역을 함께** 적으면 사용자가 찾기 쉽습니다.

| 속성 | 값 |
|---|---|
| `data-field` | `care` 요양보호사 · `nurse` 방문간호·치매 · `rehab` 방문재활 · `startup` 센터창업(개설·공단평가) |
| `data-region` | 채용 공고와 동일한 17개 시/도 이름 |

- 분야 필터(`#eduChips`), 지역 선택(`#eduRegion`), 동네·지하철역 검색(`#eduQuery`), 초기화(`#eduReset`), 건수(`#eduCount`), 빈 결과(`#eduEmpty`)는 `index.html` 하단 JS의 `applyEdu()`가 처리합니다. 카드를 추가하면 건수는 자동으로 다시 계산됩니다.
- 카드 상담 버튼은 `class="btn btn--ghost btn--sm js-inquiry" data-subject="교육원 제휴"`로 두면 문의 폼의 분야와 내용이 자동으로 채워집니다.
- **교육기관 입점·홍보 문의**는 목록 아래 `.edu-cta`의 `data-subject="교육기관 입점·홍보"` 버튼이며, 문의 폼 선택지에도 같은 값이 들어 있습니다. 두 값은 **글자까지 같아야** 자동 선택됩니다.
- 교육기관 카드는 모두 `[예시]` 태그와 아래 [예시] 안내 문구를 유지합니다(실제 제휴처 확정 전까지).

### 개설 체크리스트 항목 추가

`id="panelDaycare"`(16개) / `id="panelVisit"`(14개) 안의 `<label class="check-item" for="dc1">` 블록을 복사합니다.
`id`와 `data-key`는 **중복되지 않는 값**으로 바꿔야 저장이 꼬이지 않습니다.
진행률은 브라우저 `localStorage`의 `sco.checklist.v1.<data-key>` 키로 저장되며, 항목 수가 바뀌면 진행률·단계 카운터는 자동 계산됩니다.

---

## 7. SEO / GEO 설정 (이미 반영됨)

- **메타**: title, description, keywords, canonical, robots, theme-color, geo, Open Graph, Twitter Card
- **구조화 데이터(JSON-LD)**: `WebSite` + `Organization` + `FAQPage`(8문항, 화면 FAQ와 동일 내용)
- **robots.txt**: `Allow: /` + GPTBot·OAI-SearchBot·ClaudeBot·PerplexityBot·Google-Extended 허용 → AI 검색 추천에 인용될 수 있게 열어 둠
- **sitemap.xml**: 루트 URL. 페이지가 늘면 `<url>` 추가
- **본문 텍스트화**: 모든 공고·매물·체크리스트·FAQ가 HTML 텍스트로 들어 있어 크롤러가 읽을 수 있음
- **예시 공고에는 `JobPosting` 구조화 데이터를 넣지 않았습니다.** 실제로 존재하지 않는 공고를 Google 채용 색인에 올리면 스팸으로 처리될 수 있기 때문입니다. 실제 공고를 등록하기 시작하면 공고별 `JobPosting` JSON-LD 생성기를 붙이는 것을 권합니다.

배포 후 확인:

```
https://내도메인/robots.txt
https://내도메인/sitemap.xml
```
Google Search Console → URL 검사 → 색인 요청 / 네이버 서치어드바이저 → 사이트맵 제출

---

## 8. 운영 전 법적 체크 (중요)

- **직업정보제공사업 신고**: 구인·구직 정보를 제공하는 사업은 「근로자직업능력 개발법」에 따른 신고 대상입니다. 단순 정보 게시(광고)인지, 알선(유료직업소개)인지에 따라 요건이 달라집니다.
- **유료직업소개업**: 채용 알선으로 수수료를 받는 모델이면 별도 등록이 필요합니다. 초기에는 "정보 제공 + 문의 연결" 구조로 시작하는 편이 안전합니다.
- **양도양수**: 부동산 중개·알선이 아니라 **정보 제공**임을 명시해야 합니다(사이트에 반영됨). 중개 수수료를 받으려면 공인중개사 등 별도 자격·등록이 필요합니다.
- **개인정보**: 문의 폼은 현재 메일 앱으로 전송됩니다. 회원가입·이력서 등록 기능을 붙이면 개인정보처리방침(수집 항목·보유 기간·파기)과 암호화 조치가 필요합니다.
- **의료광고**: 이 사이트는 의료 서비스 광고가 아니므로 의료광고 심의 대상은 아니지만, 병원 정보를 연계할 경우 별도 검토가 필요합니다.
- **계약의사(촉탁의)**: 노인복지법상 정식 제도입니다. 의사가 직역별 협회 교육(3시간)을 이수한 뒤 시설장이 지역의사회에 추천을 요청하고, 추천받은 의사를 지정·전산등록·시군구 신고합니다(임기 1년, 활동비는 공단 청구). 영리를 목적으로 수급자를 소개·알선·유인하고 대가를 받는 행위는 **노인장기요양보험법 제35조제6항**으로 금지되므로, 공고는 “진료·건강관리 목적의 채용 정보”로만 운영하세요(사이트 채용관에 안내 박스 반영됨).

---

## 9. 폰트 (Pretendard) 적용하기

지금은 **시스템 폰트**로 동작합니다(외부 요청 0건, 오프라인에서도 동일).
Pretendard를 웹폰트로 쓰고 싶다면 `index.html`의 `<head>`에 있는 주석 처리된 한 줄을 풀면 됩니다.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
```

완전한 오프라인을 유지하려면 `PretendardVariable.woff2` 파일을 같은 폴더에 두고 아래를 `<style>` 맨 위에 추가하세요.

```css
@font-face {
  font-family: "Pretendard Variable";
  src: url("PretendardVariable.woff2") format("woff2-variations");
  font-weight: 45 920;
  font-display: swap;
}
```

---

## 10. 검증 결과 (2026-12-17, 단일 채용관·직무별 교육업체 반영 후 재검증)

| 항목 | 결과 |
|---|---|
| HTML 구조 | lxml 파싱 정상 · 중복 id 0 · 끊긴 앵커/`label for` 0 · `aria-controls`/`aria-labelledby` 누락 0 |
| 제목 구조 | h1 1개, 단계 건너뜀 0 |
| CSS | 중괄호 341/341 균형, 미정의 `var()` 0 |
| 등급 잔여물 | 화면의 `플래티넘`·`VIP` 문구 0건 · `.tier*` 요소 0개 · `data-tier` 속성 0개 · 상태 배지 34개(채용 20 / 알바 8 / 매물 6) |
| 교육기관 모음 | 4분야 · 12곳 `[예시]` 카드 — 분야 필터, 시/도 선택, 동네·지하철역 검색, 초기화·건수·빈 결과 모두 동작 |
| JavaScript 문법 | esprima 파싱 성공 |
| JavaScript 동작 (1) | DOM 스텁 + QuickJS **70개 시나리오 전부 통과** (직종·지역·검색 필터, 교육기관 분야/지역/역 검색, 알바/매물 필터, 체크리스트 저장·복원·초기화, 새로고침 후 복원, 문의 폼 검증·메일 링크 생성, 입점·홍보 문의 자동입력, 모바일 메뉴, 정책 다이얼로그) |
| JavaScript 동작 (2) | 실제 Chromium(headless): 직종 필터(계약의사 2건) · 검색어 `계약의사` 2건 · 상세 펼침 · 알바 필터(2→8) · 매물 필터(2→6) · **교육 분야 `방문재활` 3곳 / `요양보호사`+`경기` 1곳 / `정자역` 1곳 / 초기화 12곳** · 체크리스트 진행률 · 문의 폼 유효성 통과, **콘솔 오류 0건** |
| 반응형 레이아웃 | Chromium으로 **320 / 360 / 390 / 430 / 600 / 768 / 900 / 1024 / 1120 / 1280 / 1440 / 1920px** 확인 — 전 구간 **가로 스크롤 없음**, 잘린 카드 텍스트 0건 |
| JSON-LD | WebSite / Organization / FAQPage 파싱 성공, 화면 FAQ 8개와 일치(등급 설명 제거·계약의사 안내 반영) |
| XML | `sitemap.xml` 파싱 정상 |
| 외부 의존 | 없음 (CDN·서버·외부 이미지 요청 0건, og-image만 로컬 파일) |

검증용 스크린샷(작업 폴더): `work/seniorcareon-preview/`

- `final-jobs-unified.png` **단일 채용관 화면(PC 1440px)** — 등급 카드 없이 상태 배지만 남은 채용관
- `final-jobs-unified-mobile.png` 같은 화면 모바일 390px
- `final-education-finder.png` **직무별 교육업체 찾기(PC 1440px)** — 분야 칩 + 지역·역 검색 + 4분야 교육기관 카드
- `final-education-finder-mobile.png` 같은 화면 모바일 390px
- `final-desktop-fold.png` PC 첫 화면
- `final-partners.png` 제휴·교육원(위탁급식 카드 포함)
- `final-mobile-fold.png` 아이폰 390px 첫 화면
- `final-mobile-checklist.png` 모바일 체크리스트
- `final-mobile-contact.png` 모바일 문의 폼
- `final-w320-fold.png` 320px 최소 폭
- `final-deals.png` 매물 섹션

---

## 11. 다음 단계 제안

1. 실제 공고 5~10건으로 `[예시]` 교체 → 채용관 오픈
2. 문의 폼을 **Formspree·Google Forms·Cloudflare Workers** 중 하나에 연결 (메일 앱 없이 접수)
3. 사업자 정보·직업정보제공사업 신고 완료 후 푸터 갱신
4. 공고 등록 관리자 페이지(간단한 CMS) 또는 Google Sheets 연동
5. 실제 공고용 `JobPosting` JSON-LD + 지역별 랜딩 페이지(`/jobs/seoul` 등)로 롱테일 확장
6. 지역별 공고가 30~50건 이상 쌓이면 **상단 고정 유료 상품**을 별도 상품으로 검토 (그전까지는 등급 구분 없이 무료 노출 유지)

---

© 2026 시니어케어온(SeniorCareOn). 사이트 내 공고·매물·교육원·파트너 정보는 모두 **[예시]** 입니다.
