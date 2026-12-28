# 시니어케어온 (SeniorCareOn) — 다중 페이지 포털

요양·돌봄·재활 인력 **채용**과 **센터 개설·양도양수**를 한 곳에서 연결하는 정적 포털 사이트입니다.
상단 메뉴(채용관 · 알바전용관 · 양도양수·매물 · 개설 체크리스트 · 교육원 · 용품관)를 누르면 각 화면이 **독립 페이지**로 열립니다.
서버·DB 없이 HTML + CSS + JS 파일만으로 동작하며, GitHub Pages에 그대로 배포됩니다(웹폰트만 jsDelivr CDN 사용).

- 배포 주소: **https://gaon826.github.io/seniorcareon/**
- 저장소: https://github.com/GAON826/seniorcareon
- 디자인: **메디잡·사람인 스타일** — 상단 네이비 유틸리티 바 + 화이트 본문 + 1px 테두리 카드, 이모지 없이 텍스트·라인 SVG
- 브랜드 컬러: 네이비 `#16407d` · 블루 `#1d5bbf` · 코랄 강조 `#e0532c` · 화이트 `#ffffff` · 섹션 배경 `#f5f7fa` · 테두리 `#e1e5eb`
- 폰트: Pretendard Variable (jsDelivr CDN, 시스템 폰트 폴백)
- 반응형: 320px ~ 1920px (헤더 1120px 기준 데스크톱 전환, 카드 1/2/3열)

---

## 1. 파일 구성

```
seniorcareon/
├── index.html        # 포털 홈 — 통합 검색, 직종별 빠른 진입 카드, 최신 채용/알바/매물 하이라이트, 개설·교육·제휴 요약
├── jobs.html         # 채용관 — 직종 탭 8종 + 지역/키워드 검색 + 공고 20건 + 상세 모달
├── parttime.html     # 알바전용관 — 계약의사(촉탁의)·건당·주말/입주 대근·단기 + 공고 8건
├── transfer.html     # 양도양수·매물 — 유형 탭 + 지역/조건 검색 + 매물 6건
├── checklist.html    # 개설 체크리스트(주야간보호 16 / 방문요양 14) + 운영 파트너·위탁급식 제휴 + FAQ 8문항
├── education.html    # 교육원 찾기 — 전국 요양보호사 교육원·간호조무사 학원 2,548곳 (공공데이터, 과정·시도·시군구·검색·페이지네이션)
├── facilities.html   # 기관찾기 — 전국 장기요양기관·요양병원 31,870곳 (공단·심평원 공공데이터, 시도·시군구·유형·평가등급 필터)
├── grade.html        # 장기요양등급 모의 계산기 — 장기요양인정조사표 5개 영역 52개 항목 → 예상 등급·2026년 월 한도액·본인부담금·복지용구 한도
├── supplies.html     # 용품관 — 어르신 돌봄 위생·안전용품 8종 + 쿠팡 파트너스 링크 + 카테고리·검색 + B2B 문의
├── styles.css        # 공통 스타일 (이전 index.html 인라인 CSS + 포털 확장)
├── app.js            # 공통 데이터(사이트 정보·직종·지역·유형) + 공통 스크립트(내비·모달·필터·체크리스트)
├── education.js      # 교육원 찾기 전용 스크립트 (공공데이터 목록 로드·필터·페이지네이션 — app.js 와 분리)
├── education.css     # 교육원 찾기 전용 스타일 (styles.css 와 분리)
├── og-image.png      # SNS 공유 썸네일 (1200×630)
├── robots.txt        # 크롤러 허용(AI 검색 크롤러 포함) + 사이트맵 경로
├── data/facilities/  # 기관찾기 데이터 — index.json(시도·시군구 목록) + {시도코드}.json 16개
├── data/education/   # 교육원 찾기 데이터 — index.json(시도·시군구·건수) + {시도코드}.json 17개
├── sitemap.xml       # 9개 페이지 URL
└── README.md         # 이 문서
```

배포 시 이 폴더의 파일을 **저장소 루트**에 그대로 올리면 됩니다(하위 폴더 없음). 좌·우 날개 배너에 이미지를 넣을 때만 아래 `assets/` 폴더를 만듭니다(6절 「좌우 배너에 이미지 넣는 법」 참고).

> `og-image.png`는 이전 **딥그린** 버전 썸네일 그대로입니다(1200×630). 링크 공유 썸네일도 네이비 톤으로 맞추려면 같은 크기로 다시 만들어 올리면 됩니다(6개 HTML의 `og:image` 경로는 그대로).

---

## 2. 로컬에서 확인하기

페이지가 7개로 나뉘어 있어 파일을 직접 열어도 되지만, 링크·상대경로 확인은 로컬 서버가 편합니다.

```bash
cd seniorcareon
python3 -m http.server 8080
# 브라우저에서 http://localhost:8080 접속
```

---

## 3. 페이지 구성과 동작

| 페이지 | 주요 기능 |
|---|---|
| `index.html` | 히어로 통합 검색(직종·지역·검색어 → `jobs.html?cat=…&region=…&q=…`), 인기 직종 칩, 직종별 빠른 진입 카드 8개, 최신 채용 3건·알바 2건·매물 2건 하이라이트, 개설 체크리스트·교육원·위탁급식 요약 카드 |
| `jobs.html` | 직종 탭 9개(전체 + 8직종), 지역 선택, 키워드 검색, 결과 건수·빈 결과 안내, 공고 상세 모달(카드의 `상세 보기` 클릭) |
| `parttime.html` | 유형 탭 5개(전체·계약의사(촉탁의)·건당·주말/입주 대근·단기/일일), 계약의사 지정·알선 금지 안내 |
| `transfer.html` | 유형 탭 4개, 지역 선택, 조건 키워드 검색(예: `정원 39인`, `리프트`, `역세권`) |
| `checklist.html` | 기관 유형 탭(주야간보호 16항목 / 방문요양 14항목), 4단계 진행률·단계별 카운터, `localStorage` 저장, 초기화, 인력 채용관 연결, 운영 파트너 7종·위탁급식 안내, FAQ 8문항 |
| `education.html` | 분야 칩 5개, 지역 선택, 동네·지하철역 검색, 12곳 목록, 입점·홍보 문의 |
| `facilities.html` | **전국 장기요양기관 찾기(실제 공공데이터)** — 시·도→시·군·구 연동 선택, 기관 유형(노인요양시설·공동생활가정·주야간보호·방문요양·방문간호·방문목욕·단기보호·복지용구·요양병원), 공단 평가등급(A~E·평가미대상), 기관명·주소 검색, 20곳씩 페이지네이션, 상세(주소·정원·인력 현황·평가 시기·기관코드·출처·지역 채용공고/양도양수 연결) |
| `grade.html` | **장기요양등급 모의 계산기** — 5개 영역 탭(신체기능 12·인지기능 7·행동변화 14·간호처치 9·재활 10 = 52항목) 버튼 선택, 치매 진단·본인부담 유형(일반 15%/감경 9%·6%/기초 0%) 토글, 예상 인정점수 대역·예상 등급(1~5등급·인지지원등급·등급 외), 2026년 월 재가급여 한도액·예상 본인부담금·복지용구 연 160만 원 한도, 영역별 환산점수 표, 공식 기준표·FAQ, 기관찾기·용품관 연결 |
| `supplies.html` | 카테고리 칩 5개(전체·센터 개설 필수·위생·기저귀·안전·낙상방지·식사·일상보조), 용품명 검색, 돌봄 용품 8종 카드(가격 미표기 → 쿠팡 파트너스 링크), B2B 대량 납품·제휴 문의 |

공통으로 모든 페이지에서 동작하는 것:

- 현재 페이지 메뉴 표시(`aria-current="page"`), 모바일 햄버거 메뉴(1120px 미만)
- **문의 모달**(`공고 등록 · 매물 · 제휴 문의`): 헤더 `제휴·문의` / `무료 공고 등록`, 푸터 링크, 각 카드·교육원·체크리스트의 문의 버튼이 모두 같은 모달을 열고 문의 분야·내용을 자동 입력합니다.
- 이용약관·개인정보처리방침 다이얼로그, 맨 위로 버튼

> 문의 폼은 서버가 없어 **메일 앱(`mailto:help@seniorcareon.kr`)으로 전송**됩니다. Formspree·Google Forms·Cloudflare Workers 등으로 교체하면 메일 앱 없이 접수됩니다.

---

## 4. GitHub에 올리기 / GitHub Pages

### 방법 A — 웹에서 업로드

1. `github.com/GAON826/seniorcareon` → **Add file → Upload files**
2. 위 파일 13개를 끌어다 놓기 → **Commit changes**
3. **Settings → Pages → Source: Deploy from a branch → main / (root) → Save**
4. 1~2분 뒤 `https://gaon826.github.io/seniorcareon/` 접속

> `index.html`을 마지막에 올리면 새 페이지가 준비되기 전에 링크가 깨지는 순간을 피할 수 있습니다.

### 방법 B — 터미널(git)

```bash
cd seniorcareon
git clone https://github.com/GAON826/seniorcareon.git repo && cd repo
cp ../*.html ../styles.css ../app.js ../*.xml ../robots.txt ../og-image.png .
git add . && git commit -m "다중 페이지 포털 개편" && git push
```

### 다른 호스팅

- **Vercel**: 저장소 Import → Framework Preset `Other`, Build Command 없음, Output Directory 비움
- **Cloudflare Pages**: Framework preset `None`, Build output directory `/`
- **도메인 연결**: Vercel/Cloudflare에서 도메인 추가 후 안내되는 A/CNAME 레코드를 DNS에 입력

---

## 5. 배포 후 **꼭** 바꿔야 할 값

| 항목 | 현재 값 | 위치 |
|---|---|---|
| 사이트 주소 | `https://gaon826.github.io/seniorcareon/` | 7개 HTML의 `canonical`·`og:url`, JSON-LD, `sitemap.xml`(7곳), `robots.txt` |
| 문의 이메일 | `help@seniorcareon.kr` | 7개 HTML의 푸터·문의 모달·폼 안내, `app.js`의 `SCO.site.email`(메일 전송) |
| 대표자 / 사업자번호 / 주소 / 신고 번호 | `대표 ○○○` · `000-00-00000` · `서울특별시 ○○구 ○○로 00, 0층` · `신고 준비 중` | 7개 HTML의 푸터 사업자 정보 |

치환 예시(터미널):

```bash
cd seniorcareon
sed -i '' 's|gaon826.github.io/seniorcareon|내도메인.com|g' *.html sitemap.xml robots.txt
sed -i '' 's|help@seniorcareon\.kr|실제이메일@도메인.com|g' *.html app.js
```

> 사이트 주소는 `head`의 canonical·og:url·JSON-LD와 `sitemap.xml`까지 함께 바꿔야 검색엔진 중복 색인이 생기지 않습니다.

---

## 6. 콘텐츠 수정 방법

### 채용 공고 (`jobs.html`)

`<div class="card-grid job-grid" id="jobGrid">` 안의 `<article class="job-card" data-cat="care" data-region="서울">` 하나를 통째로 복사해 수정합니다.

| 속성 | 값 |
|---|---|
| `data-cat` | `integrated` 통합돌봄 · `rehab` 방문재활 · `nurse` 방문간호 · `doctor` 계약의사(촉탁의) · `care` 요양보호사 · `cook` 조리원·영양사 · `driver` 송영 운전원 · `admin` 시설장·행정 |
| `data-region` | `서울` `경기` `인천` `부산` `대구` `대전` `광주` `울산` `세종` `강원` `충북` `충남` `전북` `전남` `경북` `경남` `제주` |

- 카드 구조: 상태 배지(`badge-status--new` 신규 / `--urgent` 급구 / `--open` 모집중) + `[예시]` 태그 + 직종 + 제목 + 기관 + 근무 조건 + 급여 + 태그 + `<details class="job-more">`(상세) + 마감.
- **상세 모달**: `상세 보기`(summary)를 누르면 카드 내용이 모달로 열립니다. 별도 마크업을 만들 필요 없이 카드만 수정하면 모달도 함께 바뀝니다. JS가 꺼져 있으면 기존처럼 카드 안에서 펼쳐집니다.
- 카드 안의 `js-inquiry` 버튼의 `data-subject`·`data-detail`이 문의 모달 자동 입력에 쓰입니다. `data-subject`는 문의 분야 선택지와 **글자까지 같아야** 자동 선택됩니다.
- **실제 공고로 바꿀 때는 `[예시]` 표기와 `[예시] 안내` 박스를 제거**하세요.
- 총 건수(`#jobCount`)·빈 결과 안내는 자동으로 다시 계산됩니다.

### 알바 공고 (`parttime.html`) · 매물 (`transfer.html`)

`id="albaGrid"` / `id="dealGrid"` 안의 카드를 같은 방식으로 수정합니다.

| 파일 | 속성 | 값 |
|---|---|---|
| parttime | `data-type` | `doctor` 계약의사(촉탁의) · `percase` 건당 · `weekend` 주말/입주 대근 · `short` 단기/일일 |
| transfer | `data-type` | `daycare` 주야간보호 · `visit` 방문요양·방문간호 · `equip` 송영차량·집기 |
| transfer | `data-region` | 17개 시/도 (지역 필터에 사용) |

### 교육기관 (`education.html`)

이제 카드를 HTML에 직접 쓰지 않고, **`data/education/{시도코드}.json`의 행 배열**에서 읽어 옵니다(14절 참고).
기관을 추가·수정하려면 `data/education/` JSON을 고치거나, 원본 공공데이터를 바꿔 `work/seniorcareon-education/build_education.py`를 다시 실행한 뒤 해당 파일을 올리면 됩니다.

### 개설 체크리스트 (`checklist.html`)

`id="panelDaycare"`(16개) / `id="panelVisit"`(14개) 안의 `<label class="check-item" for="dc1">` 블록을 복사합니다.
`id`와 `data-key`는 **중복되지 않는 값**으로 바꿔야 저장이 꼬이지 않습니다.
진행률은 `localStorage`의 `sco.checklist.v1.<data-key>` 키로 저장되고, 항목 수가 바뀌면 진행률·단계 카운터는 자동 계산됩니다.

### 용품관 (`supplies.html`)

`<div class="supply-grid" id="supplyGrid">` 안의 `<article class="supply-card" data-cats="hygiene">` 하나를 복사해 수정합니다.

| 속성 | 값 |
|---|---|
| `data-cats` | `essential` 센터 개설 필수 · `hygiene` 위생·기저귀 · `safety` 안전·낙상방지 · `meal` 식사·일상보조 — **공백으로 여러 개** 지정할 수 있습니다(예: `"essential hygiene"`) |

- 카테고리 칩(`#supplyChips .pill`)의 `data-cat`은 `app.js`의 `SCO.supplyCats`와 맞춰 주세요.
- 상품 링크는 **쿠팡 파트너스 → 링크 생성 → 간편 링크 만들기**로 만든 `https://link.coupang.com/a/…` 단축 링크를 넣고, `target="_blank" rel="noopener noreferrer sponsored"`를 유지합니다.
- **가격은 페이지에 적지 않습니다.** 가격·재고는 링크를 눌러 쿠팡에서 확인하도록 두면 매일 최신화할 필요가 없습니다.
- 상단 대가성 문구(“이 페이지는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.”)는 삭제하지 마세요.
- B2B 배너 버튼의 `data-subject`는 문의 모달 선택지 `B2B 용품 납품·제휴 문의`와 **글자까지 같아야** 자동 선택됩니다(7개 페이지 모두 선택지 추가됨).

### 좌·우 날개 배너 (`styles.css` · 7개 HTML 공통)

- 7개 페이지 모두 `</main>` 아래, `<footer>` 위에 같은 마크업(`aside.wing-banner--left` / `aside.wing-banner--right`)이 들어 있습니다.
- **1440px 이상** 넓은 화면에서만 보이고(본문 1180px 바깥 좌·우 빈 공간에 고정), **1439px 이하** 노트북·태블릿·모바일에서는 `display: none`으로 완전히 숨겨집니다(본문 겹침·가로 스크롤 없음).
- **왼쪽 날개(청록 `#0f766e`)**: `B2B 제휴 파트너` · `주야간보호센터 위탁급식·식자재` · `제휴 문의하기` 버튼 → 문의 모달이 열리고 분야 `위탁급식 제휴`·내용이 자동 입력됩니다. 하단 `AD 01` 슬롯은 `복지용구·인테리어 / 행정·노무 배너 모집` 안내(클릭 시 문의 모달).
- **오른쪽 날개(코랄 오렌지 `#e0532c`)**: `시니어·센터 용품관` · `센터 오픈 필수품 한눈에 모아보기` · `용품관 바로가기` → `supplies.html`로 이동합니다. 하단 `AD 02` 슬롯은 `요양·재활 교육기관 상단 배너 입점 안내`(클릭 시 문의 모달, 분야 `교육기관 입점·홍보` 자동 선택).

#### 좌우 배너에 이미지 넣는 법

1. 저장소 루트에 `assets` 폴더를 만들고, 아래 파일명으로 이미지(`.png` 또는 `.jpg`)를 올립니다.

   | 파일명 | 위치 | 권장 규격 |
   |---|---|---|
   | `assets/banner-left-promo.png` | 왼쪽 상단 프로모션 카드 | **160×300px** (세로형) |
   | `assets/banner-left-01.png` | 왼쪽 하단 AD 슬롯 01 | **156×180px** |
   | `assets/banner-right-promo.png` | 오른쪽 상단 프로모션 카드 | **160×300px** (세로형) |
   | `assets/banner-right-02.png` | 오른쪽 하단 AD 슬롯 02 | **156×180px** |

   배너 폭은 1440px에서 약 118px, 1920px에서 160px로 표시되며 이미지는 비율을 유지한 채 폭에 꽉 차게 줄어듭니다. 글자·로고가 있는 이미지는 가로 160px 기준으로 크게 만드는 편이 잘 보입니다. 다른 파일명을 쓰면 7개 HTML의 `src="assets/…"` 경로만 바꿔 주세요.

2. 7개 HTML(`index·jobs·parttime·transfer·checklist·education·supplies`)에서 교체할 슬롯을 찾아 주석 처리된 `<img class="wing-ad-img" …>`의 `<!--`와 `-->`만 지웁니다. 그러면 텍스트 카드가 자동으로 숨겨지고(`.wing-slot.has-image`) 이미지가 꽉 차게 렌더링됩니다.

   ```html
   <!-- 이미지 배너로 교체할 때: 아래 주석을 풀면 위 텍스트 카드가 자동으로 숨겨집니다. (권장 160×300px · assets/banner-left-promo.png)
   <img class="wing-ad-img" src="assets/banner-left-promo.png" alt="…" width="160" height="300">
   -->
   ```

3. 이미지가 없거나 경로가 틀리면(로드 실패) `app.js`가 이미지를 지우고 원래 텍스트 카드로 자동 폴백합니다. 이미지를 빼려면 주석 처리만 되돌리면 됩니다.

> 7개 HTML을 한 번에 고치지 않고 한 곳에서 관리하고 싶다면, 각 HTML의 `<aside class="wing-banner…">` 블록을 지우고 `app.js`에서 한 번만 주입해도 됩니다.

### 공통 데이터 (`app.js`)

`app.js` 맨 위 `SCO` 객체에 사이트 정보·직종·지역·유형 목록이 정리되어 있습니다.

```js
SCO.site.email       // 문의 폼 전송 주소
SCO.site.pages       // 페이지 경로(홈·채용관·알바·매물·체크리스트·교육원)
SCO.regions          // 17개 시/도
SCO.jobCats/albaTypes/dealTypes/eduFields/supplyCats  // 필터 키와 이름
```

직종·유형을 추가할 때는 **`app.js`의 목록 + 해당 페이지의 필터 칩 + 카드 `data-*` 속성**을 함께 맞춰 주세요.

---

## 7. SEO / GEO 설정

- 페이지별 `title`·`description`·`canonical`·Open Graph·Twitter Card, 공통 `theme-color`·geo 메타
- **JSON-LD**: 홈 `WebSite`(사이트 내 검색 `SearchAction` 포함) + `Organization`, 하위 페이지 `CollectionPage`/`WebPage` + `BreadcrumbList`, 체크리스트 페이지 `FAQPage`(화면 FAQ 8문항과 동일)
- `robots.txt`: `Allow: /` + GPTBot·OAI-SearchBot·ClaudeBot·PerplexityBot·Google-Extended 허용 → AI 검색 추천에 인용될 수 있게 열어 둠
- `sitemap.xml`: 7개 URL(홈·채용관·알바전용관·양도양수·체크리스트·교육원·용품관)
- **본문 텍스트화**: 공고·매물·교육원·체크리스트·FAQ가 모두 HTML 텍스트로 들어 있어 크롤러가 읽을 수 있습니다(JS 렌더링 의존 없음).
- 반복 노출되는 홈 하이라이트 3~7건은 원본 카드를 그대로 복제한 것이라, 실제 공고로 교체할 때 홈 하이라이트도 함께 갱신하세요.
- **예시 공고에는 `JobPosting` 구조화 데이터를 넣지 않았습니다.** 실제로 존재하지 않는 공고를 Google 채용 색인에 올리면 스팸 처리될 수 있습니다.

배포 후 확인:

```
https://내도메인/robots.txt
https://내도메인/sitemap.xml
```

Google Search Console → URL 검사 → 색인 요청 / 네이버 서치어드바이저 → 사이트맵 제출(7개 URL 일괄 제출 가능)

---

## 8. 운영 전 법적 체크 (중요)

- **직업정보제공사업 신고**: 구인·구직 정보를 제공하는 사업은 「근로자직업능력 개발법」에 따른 신고 대상입니다. 단순 정보 게시(광고)인지, 알선(유료직업소개)인지에 따라 요건이 달라집니다.
- **유료직업소개업**: 채용 알선으로 수수료를 받는 모델이면 별도 등록이 필요합니다. 초기에는 "정보 제공 + 문의 연결" 구조로 시작하는 편이 안전합니다.
- **양도양수**: 부동산 중개·알선이 아니라 **정보 제공**임을 명시해야 합니다(사이트에 반영됨). 중개 수수료를 받으려면 공인중개사 등 별도 자격·등록이 필요합니다.
- **개인정보**: 문의 폼은 현재 메일 앱으로 전송됩니다. 회원가입·이력서 등록 기능을 붙이면 개인정보처리방침(수집 항목·보유 기간·파기)과 암호화 조치가 필요합니다.
- **의료광고**: 이 사이트는 의료 서비스 광고가 아니므로 의료광고 심의 대상은 아니지만, 병원 정보를 연계할 경우 별도 검토가 필요합니다.
- **계약의사(촉탁의)**: 노인복지법상 정식 제도입니다. 의사가 직역별 협회 교육(3시간)을 이수한 뒤 시설장이 지역의사회에 추천을 요청하고, 추천받은 의사를 지정·전산등록·시군구 신고합니다(임기 1년, 활동비는 공단 청구). 영리를 목적으로 수급자를 소개·알선·유인하고 대가를 받는 행위는 **노인장기요양보험법 제35조제6항**으로 금지되므로, 공고는 “진료·건강관리 목적의 채용 정보”로만 운영하세요(채용관·알바전용관에 안내 박스 반영됨).

---

## 9. 폰트 (Pretendard)

7개 HTML `<head>`에 **Pretendard Variable 웹폰트(jsDelivr CDN)** 가 연결되어 있습니다. 폰트를 못 받아도 `styles.css`의 시스템 폰트 폴백(`Pretendard, -apple-system, Apple SD Gothic Neo, Malgun Gothic …`)으로 그대로 보입니다.

```html
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
```

외부 요청 없이(오프라인에서도 동일하게) 쓰려면 두 줄을 지우고, `PretendardVariable.woff2` 파일을 같은 폴더에 두고 `styles.css` 맨 위에 추가합니다.

```css
@font-face {
  font-family: "Pretendard Variable";
  src: url("PretendardVariable.woff2") format("woff2-variations");
  font-weight: 45 920;
  font-display: swap;
}
```

---

## 10. 검증 결과 (2026-12-18, 메디잡 스타일 라이브 배포 후)

| 항목 | 결과 |
|---|---|
| 콘텐츠 보존 | 이전(딥그린) 6개 페이지와 대조해 **채용 20건·알바 8건·매물 6건·교육기관 12곳·체크리스트 30항목(16+14)·파트너 16블록·FAQ 8문항 제목 전부 일치(누락 0)**. 바뀐 것은 히어로·섹션 제목의 문구와 색·레이아웃뿐 |
| `예시 시안` 배지 | 6개 페이지 유틸리티 바에서 제거(남은 `util-tag` 0), 개별 공고의 `[예시]` 표기는 유지 |
| SEO 헤드 | canonical·robots·`format-detection`·OG·Twitter Card·`geo.*`·JSON-LD(WebSite·Organization·CollectionPage·WebPage·BreadcrumbList·FAQPage) 기존 값 그대로 유지, `theme-color`만 `#16407d`로 변경 |
| HTML 구조 | 6개 페이지 모두 중복 id 0, h1 각 1개, 끊긴 내부 링크·앵커 0, `aria-controls`/`aria-labelledby`/`aria-describedby` 참조 누락 0, 남은 템플릿 토큰 0 |
| JSON-LD | 6개 페이지 모두 JSON 파싱 성공 |
| CSS | 중괄호 484/484 균형, 미정의 `var()` 0 |
| JavaScript | esprima 파싱 성공 |
| 로컬 Chromium | 6개 페이지 콘솔 오류·pageerror **0건**, 채용관 필터(20→3), 상세 모달·문의 모달 열림, 1440px·390px 모두 가로 스크롤 없음 |
| 실서비스 | `/`, `jobs.html`, `parttime.html`, `transfer.html`, `checklist.html`, `education.html`, `styles.css`, `app.js`, `sitemap.xml`, `robots.txt`, `og-image.png` 모두 **200 OK**, 6개 HTML·CSS·JS·sitemap·README의 원격 파일이 로컬과 **바이트 동일(sha256)**, 실서비스 6개 페이지 **콘솔 오류 0건**, 네이비 유틸리티 바 `rgb(22,64,125)`·화이트 헤더 확인, Pretendard 로드 확인 |
| Sitemap | 6개 URL XML 파싱 정상·전부 200 |
| **용품관 추가(2026-12-18)** | 7개 페이지 내비·푸터·모바일 메뉴에 `용품관` 반영, `sitemap.xml` 7개 URL. 7개 페이지 모두 **200 OK**·원격 파일 로컬과 **바이트 동일**. 반응형(iframe 뷰포트 실측) 390/1120/1280/1440/1920px **가로 스크롤 0px**, 1120~1920px 내비 **1줄·겹침 0**(1120px에서 내비 끝 663px ↔ CTA 시작 912px). 용품관 필터 실측: 전체 8 · 센터 개설 필수 4 · 위생·기저귀 4 · 안전·낙상방지 3 · 식사·일상보조 1 · 검색 “매트” 2 · 초기화 8. B2B 버튼 → 문의 모달 분야 `B2B 용품 납품 · 제휴 문의` 자동 선택·내용 자동 입력 확인. 쿠팡 단축 링크 8개 **302 응답 + `lptag=AF4517932`** 확인 |
| **좌·우 날개 배너(2026-12-18)** | 7개 페이지 공통 반영·원격 파일 **바이트 동일**. **1440px 이상에서만** 좌(티얼 `#0f766e`)·우(코랄 `#e0532c`) 고정 표시, **1439px 이하·390px·360px는 `display: none`**. iframe 뷰포트 실측: 전 7개 페이지 **가로 스크롤 0px**, 1440px(폭 114px)·1600/1920px(폭 160px) 모두 본문 `.wrap`과 **겹침 0px**·텍스트 잘림 0. 라이브 1920px에서 왼쪽 `제휴 문의하기` → 문의 모달(분야 `위탁급식 · 도시락 제휴`·내용 자동 입력), `AD 01` → `기타`, `AD 02` → `교육기관 입점 · 홍보` 자동 선택, 오른쪽 `용품관 바로가기` `href="supplies.html"` 확인. 이미지 슬롯 테스트: `<img class="wing-ad-img">` 주석 해제 시 텍스트 카드 숨김·이미지가 배너 폭에 꽉 차게 표시, 파일 없음(로드 실패) 시 이미지 제거 후 텍스트 카드 자동 폴백 |
| **타이포그래피 상향(2026-12-18)** | `styles.css` 143개 `font-size` 선언 일괄 상향: 본문 15→**17px**, 공고 제목·급여 강조 15.5→**17.5px**, 카드 설명·메타 12~13.5→**14~15px**(`job-org` 15 · `job-meta` 14.5 · `supply-feats` 14.5 · `check-item`·`faq-a` 15), 버튼·필터 칩 12.5~13.5→**14.5~15.5px**, 히어로 제목 34→39px·페이지 제목 27→32px. iframe 실측(360/390/768/1024/1120/1280/1440/1920px · 7개 페이지 **56회**): 전 구간 **가로 스크롤 0px·텍스트 잘림 0·화면 이탈 요소 0**. 1120~1920px 상단 내비 **1줄 유지**(1120px 내비 끝 ↔ CTA 시작 **여유 178px**, 1280px 이상 253px, 헤더 높이 67px 그대로). 1440/1920px 날개 배너 폭·겹침 0 그대로 유지 |

검증 스크린샷: `work/seniorcareon-live/seniorcareon-medijob-live-{home,jobs,parttime,transfer,checklist,education}-{desktop,mobile}.png`, 대표 홈 컷 `work/seniorcareon-live/seniorcareon-medijob-live-desktop.png`, 좌·우 날개 + 타이포그래피 최종 홈 컷 `work/seniorcareon-live/seniorcareon-wing-live-desktop.png`, 채용관 컷 `work/seniorcareon-live/seniorcareon-type-jobs-desktop.png`

## 11. 다음 단계 제안

1. 실제 공고 5~10건으로 `[예시]` 교체 → 채용관 오픈(홈 하이라이트 3건도 함께 교체)
2. 문의 폼을 **Formspree·Google Forms·Cloudflare Workers** 중 하나에 연결 (메일 앱 없이 접수)
3. 사업자 정보·직업정보제공사업 신고 완료 후 6개 페이지 푸터 갱신
4. 공고 등록 관리자 페이지(간단한 CMS) 또는 Google Sheets 연동 — 지금은 카드 복사 방식
5. 실제 공고용 `JobPosting` JSON-LD + 지역별 랜딩 페이지(`/jobs/seoul` 등)로 롱테일 확장
6. 지역별 공고가 30~50건 이상 쌓이면 **상단 고정 유료 상품** 검토 (그전까지는 등급 구분 없이 무료 노출 유지)

---

© 2026 시니어케어온(SeniorCareOn). 사이트 내 공고·매물·교육원·파트너 정보는 모두 **[예시]** 입니다.


---

## 12. 기관찾기 (`facilities.html`) — 공공데이터 기반

- **데이터 출처(공공데이터포털, 인증키 없이 내려받는 공개 파일)**
  1. 국민건강보험공단 「장기요양기관 시설별 현황」 (2026-06-10 기준) — 일반현황·입소인원(정원)·인력현황·기관유형
  2. 국민건강보험공단 「장기요양기관 평가 결과」 (2026-06-25 공개분) — 기관별 최신 평가등급(A~E)·평가연도·평가구분
  3. 건강보험심사평가원 「전국 병의원 및 약국 현황」 (2026-09-30 기준) — 요양병원 1,276곳의 주소·전화번호·병상·의사 수·홈페이지
- **수록**: 장기요양기관 30,594곳 + 요양병원 1,276곳 = 31,870곳(시·도 16개 — 광주·전남은 2026년 행정구역 개편에 따라 전남광주통합특별시로 묶음). 평가등급 보유 18,557곳.
- **전화번호**: 공단 공개 파일에 장기요양기관 전화번호가 없어 표시하지 않습니다. 요양병원만 심평원 자료의 대표번호를 표시합니다.
- **파일**: `data/facilities/index.json`(시도·시군구별 건수) + `data/facilities/{11,12,26,…,52}.json`(기관 배열). 항목 배열 순서는
  `[기관코드, 이름, 유형코드(|구분), 시군구, 주소, 전화, 평가등급, 평가연도, 평가구분, 정원, 인력배열(13종), 병원부가정보, 홈페이지, 시도코드]`.
- **재생성**: `work/seniorcareon-build/raw/`에 원본 파일 3종(`facilities_20260610.xlsx`, `eval_raw.bin`, `hira_202609.zip`)을 두고 `python3 work/seniorcareon-build/build_facilities.py` 실행 → `data/facilities/*.json` 생성, `python3 work/seniorcareon-build/gen_facilities_page.py` → `facilities.html` 골격 재생성.
- **필터 동작**: `app.js` 13절. 진입 URL `facilities.html?sido=41&sigungu=성남시 분당구&type=nh&grade=A&q=행복` 형태로 조건을 미리 지정할 수 있습니다.

---

## 13. 장기요양등급 모의 계산기 (`grade.html`) — 2026년 기준

- **목적**: 보호자가 집에서 장기요양등급 신청 전에 예상 등급과 급여 한도·본인부담금을 미리 가늠해 보는 **참고용 모의 추정** 도구. 상단 안내와 결과 카드에 "공식 등급은 공단 방문조사·의사소견서·등급판정위원회 심의로 결정" 임을 명시했습니다.
- **적용한 공식 기준**
  - 등급 구간: 1등급 95점 이상 / 2등급 75~95 미만 / 3등급 60~75 미만 / 4등급 51~60 미만 / 5등급 45~51 미만(치매) / 인지지원등급 45점 미만(치매) — 「노인장기요양보험법 시행령」 제7조, 「장기요양등급판정기준에 관한 고시」
  - 조사 항목: 장기요양인정조사표 52개 항목 — 신체기능 12 · 인지기능 7 · 행동변화 14 · 간호처치 9 · 재활 10 (운동장애 4 + 관절제한 6), 항목별 1~3점/0~1점
  - 100점 환산: 고시 제2조의 「영역별 100점 득점 환산표」를 `app.js` 15절 `CONV`에 그대로 수록
  - 2026년(2026.1.1. 기준) 재가급여 월 한도액: 1등급 2,512,900 / 2등급 2,331,200 / 3등급 1,528,200 / 4등급 1,409,700 / 5등급 1,208,900 / 인지지원등급 676,320원 — 국민건강보험공단 노인장기요양보험 안내
  - 본인부담률: 일반 15% · 감경 40% → 9% · 감경 60% → 6% · 기초생활수급자(의료급여 포함) 0% (10원 미만 절사)
  - 복지용구: 전 등급 연 160만 원 한도(재가 월 한도와 별도), 본인부담률 동일
- **추정 모형(중요)**: 공단의 8개 서비스 군(청결·배설·식사·기능보조·행동변화대응·간접지원·간호처치·재활훈련) 수형분석도는 개별 항목 수준까지 재현하지 않고, 영역별 100점 환산점수에 가중치를 곱해 합산합니다 — 신체기능 0.90 · 인지기능 0.10 · 행동변화 0.03 · 간호처치 0.10 · 재활 0.12 (최대 125점). 결과는 ±4점 대역으로 보여 주고, 대역이 등급 경계(45·51·60·75·95)를 넘으면 두 등급을 함께 안내합니다. 치매를 선택했고 75점 미만이면 고시 제2조제5호의 치매 보정(한 단계 위 등급 최저점수 45·51·60·75) 결과를 별도 안내합니다.
- **동작**: `app.js` 15절 `initGrade()` — 5개 영역 탭(키보드 ←/→ 이동), 52개 항목 `.seg` 버튼(기본값: 완전자립·아니오·없다·제한없음), 치매·본인부담 토글, 진행 현황, 결과 카드(`#gradeResult`), 다시 계산(`#gradeResetBtn`). 결과를 한 번 연 뒤에는 항목을 바꾸면 결과가 바로 갱신됩니다.
- **재생성**: `work/seniorcareon-build/grade_main.html`(본문) + `python3 work/seniorcareon-build/build_grade_page.py` → `grade.html` 골격 재생성(헤더·날개배너·푸터·다이얼로그는 `facilities.html` 골격 재사용).
- **한도액·본인부담률이 바뀌면**: `app.js` 15절 `GRADES`(월 한도액·설명·이용 가능 급여)와 `GOODS_LIMIT`(복지용구 160만 원), `grade.html`의 「공식 기준 안내」 표·FAQ를 함께 고칩니다.

---

## 14. 교육원 찾기 (`education.html`) — 공공데이터 기반

- **데이터 출처(공공데이터포털·한국간호교육평가원, 로그인·인증키 없이 내려받는 공개 자료)**
  1. 한국보건의료인국가시험원 「요양보호사교육원 현황」 (data 15053152, **2026-06-02** 추출, CSV 2,852행) — 전국 요양보호사 교육원 이름·주소
  2. 보건복지부·지방자치단체 「전국요양보호사교육기관표준데이터」 (data 15155692, **2026-12-01** 수정, 137행·6개 지자체) — 시도/시군구·도로명주소·전화번호·지정일자·강좌정원수 보강
  3. 한국보건의료인국가시험원 「간호조무사학원 현황」 (data 15053151, **2026-06-02** 추출, CSV 1,130행) — 전국 간호조무사 학원 이름·주소
  4. 한국간호교육평가원 「간호조무사 교육훈련기관 지정평가 결과 공개」 (nee.kuksiwon.or.kr/resultOpen/resultOpenList.do, **2026-12-28** 조회, 지정기간 내 522곳 = 학원 461·특성화고 61) — 지정기간·홈페이지 보강, 미등재 지정 학원 추가
  5. (교차 확인용) 한국보건의료인국가시험원 「간호조무사 교육훈련기관 등록 기관 정보」 (data 15152834, 2025-11-18, 1,176행 — 구분코드 20 학원 1,091·10 특성화고 85)
- **수록(2026-12-28 빌드)**: **총 2,548곳** — 요양보호사 교육원 **1,443곳**(국시원 현황 활성 1,434곳 + 표준데이터 매칭 105건 보강 + 표준데이터 신규 9곳) · 간호조무사 학원 **1,105곳**(국시원 현황 활성 1,095곳 + 지정평가 미등재 학원 10곳, 450곳에 지정기간·300곳에 홈페이지 반영).
- **표시 항목(있는 경우만)**: 전화 112곳 · 지정일 85곳 · 강좌 정원 114곳(모두 표준데이터 등록 지자체인 광주·전북·경기 수원시·제주·부산 사하구·경남 함양군 기관) / 간호조무사 학원 지정기간 459곳.
- **파일**: `data/education/index.json`(생성일·출처·건수·시도별 `regions`/`districts`) + `data/education/{11,41,28,26,27,30,29,31,36,51,43,44,52,46,47,48,50}.json`.
  행 배열 순서: `[기관명, 구분(0=요양보호사 교육원, 1=간호조무사 학원), 시군구, 주소, 전화번호, 지정일(또는 지정기간 시작), 지정기간 종료, 정원, 홈페이지]` (+ 로드 시 10번째에 시도명을 붙임).
- **동작**: `education.js` (app.js 9절의 기존 정적 카드 필터는 빈 그리드에서 동작하지 않음). 과정 구분 칩(전체/요양보호사 교육원/간호조무사 학원) · 시·도 → 시·군·구 연동 select · 기관명·동네·주소 검색(공백으로 나눈 토큰 모두 포함) · **20곳씩 페이지네이션** · 빈 결과 안내 · 필터 초기화. 진입 URL `education.html?kind=nurse&sido=41&sigungu=성남시 분당구&q=간호` 형태로 조건을 미리 지정할 수 있습니다.
- **카드**: 구분 뱃지 · (간호조무사 학원 중 지정평가 목록에 있으면) `지정평가 지정` 태그 · 기관명 · 시도 시군구 · 주소/전화/지정일/정원/지정기간/홈페이지(있는 항목만) · **매 카드에 “교육기관 정보 출처: 보건복지부·지방자치단체·한국보건의료인국가시험원 공공데이터” 표기** · “과정 상담” 버튼(문의 모달 연결).
- **재생성**: 원본은 `work/seniorcareon-education/raw/`(`file_15053152.bin` · `std_rows_15155692.json` · `file_15053151.bin` · `file_15152834.bin` · `nee_designated_522.json`). `python3 work/seniorcareon-education/build_education.py` 실행 → `data/education/*.json` + `work/seniorcareon-education/data_report.json` 재생성. 원본을 새로 받을 때는 공공데이터포털 파일 다운로드(`/tcs/dss/selectFileDataDownload.do` → `/cmm/cmm/fileDownload.do`)와 지정평가 목록 53쪽 스크래핑(post, `pageIndex=1..53`, `allAppnDtYn=N`)을 사용했습니다.
- **한계**: 국시원 「요양보호사교육원 현황」 파일에는 전화번호·지정일·정원이 없어, 지자체 표준데이터에 등록된 기관만 표시합니다. 요양보호사 현황의 `(폐업)·(이전)·(명칭변경)` 등 표시 행과 동일 이름·주소 중복은 제외했습니다. 간호조무사 특성화고등학교 과정은 ‘간호조무사 학원’ 구분에서 제외했습니다. 2026년 행정구역 개편 표기(전남광주통합특별시)는 사이트 공통 17개 시도 기준으로 광주 5개 구는 광주, 그 밖은 전남으로 나눠 담았습니다.
