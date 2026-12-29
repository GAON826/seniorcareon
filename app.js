/*!
 * 시니어케어온 (SeniorCareOn) — 공통 데이터 + 공통 스크립트
 * 모든 페이지가 styles.css 와 이 파일을 함께 불러 씁니다.
 * 페이지별 필터·모달·체크리스트는 DOM 이 있는 화면에서만 동작합니다.
 */
(function () {
  "use strict";

  /* =========================================================
     1. 공통 데이터 (사이트 정보 · 분류 · 지역)
     ========================================================= */
  var SCO = {
    site: {
      name: "시니어케어온",
      email: "help@seniorcareon.kr",
      baseUrl: "https://gaon826.github.io/seniorcareon/",
      pages: {
        home: "index.html",
        jobs: "jobs.html",
        parttime: "parttime.html",
        transfer: "transfer.html",
        checklist: "checklist.html",
        education: "education.html",
        facilities: "facilities.html",
        grade: "grade.html",
        supplies: "supplies.html"
      }
    },
    regions: [
      "서울", "경기", "인천", "부산", "대구", "대전", "광주", "울산", "세종",
      "강원", "충북", "충남", "전북", "전남", "경북", "경남", "제주"
    ],
    jobCats: [
      { key: "integrated", label: "통합돌봄(사회복지사·코디)" },
      { key: "visit", label: "방문요양(재가 요양보호사)" },
      { key: "rehab", label: "방문재활(물리·작업치료사)" },
      { key: "nurse", label: "방문간호(간호사·조무사)" },
      { key: "welfare", label: "복지용구" },
      { key: "doctor", label: "계약의사(촉탁의)·방문진료" },
      { key: "care", label: "요양보호사" },
      { key: "cook", label: "조리원·영양사" },
      { key: "driver", label: "송영 운전원" },
      { key: "admin", label: "시설장·행정" }
    ],
    albaTypes: [
      { key: "doctor", label: "계약의사(촉탁의)·방문진료 (월 2~4회)" },
      { key: "percase", label: "방문재활·간호 건당" },
      { key: "weekend", label: "주말·입주 대근" },
      { key: "short", label: "단기·일일" }
    ],
    dealTypes: [
      { key: "daycare", label: "주야간보호센터" },
      { key: "visit", label: "방문요양·방문간호" },
      { key: "equip", label: "송영차량·집기" }
    ],
    eduFields: [
      { key: "care", label: "① 요양보호사 자격·보수" },
      { key: "nurse", label: "② 방문간호·치매전문" },
      { key: "rehab", label: "③ 방문재활 실무" },
      { key: "startup", label: "④ 센터 개설·공단평가" }
    ],
    supplyCats: [
      { key: "essential", label: "센터 개설 필수" },
      { key: "hygiene", label: "위생·기저귀" },
      { key: "safety", label: "안전·낙상방지" },
      { key: "meal", label: "식사·일상보조" }
    ]
  };
  window.SCO = SCO;

  var doc = document;
  var reduceMotion = false;
  try {
    reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  } catch (e) { reduceMotion = false; }

  function $(sel, root) { return (root || doc).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); }
  function on(el, ev, fn) { if (el) { el.addEventListener(ev, fn); } }
  function param(name) {
    try { return new URLSearchParams(window.location.search).get(name); }
    catch (e) { return null; }
  }
  function escAttr(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/"/g, "&quot;")
      .replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function hasValue(list, key) {
    var found = false;
    (list || []).forEach(function (item) { if (item.key === key) { found = true; } });
    return found;
  }

  /* =========================================================
     2. 공용 UI : 스크롤 상태 · 맨 위로 · 모바일 메뉴
     ========================================================= */
  var header = $(".site-header");
  var toTop = $("#toTop");

  function currentY() {
    return window.pageYOffset || doc.documentElement.scrollTop || 0;
  }
  function onScroll() {
    var y = currentY();
    if (header) { header.classList.toggle("is-scrolled", y > 8); }
    if (toTop) { toTop.classList.toggle("is-visible", y > 720); }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  on(toTop, "click", function () {
    if (reduceMotion || typeof window.scrollTo !== "function") { window.scrollTo(0, 0); return; }
    try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) { window.scrollTo(0, 0); }
  });

  var navToggle = $("#navToggle");
  var mobileNav = $("#mobileNav");
  function closeMobileNav() {
    if (!mobileNav || !navToggle) { return; }
    mobileNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "메뉴 열기");
  }
  if (navToggle && mobileNav) {
    on(navToggle, "click", function () {
      var open = mobileNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    });
    $all("a, button", mobileNav).forEach(function (el) {
      on(el, "click", closeMobileNav);
    });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { closeMobileNav(); }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 1120) { closeMobileNav(); }
    });
  }

  /* =========================================================
     3. 다이얼로그 공통 동작
     ========================================================= */
  function refreshModalClass() {
    var anyOpen = false;
    $all("dialog").forEach(function (d) { if (d.open) { anyOpen = true; } });
    doc.body.classList.toggle("modal-open", anyOpen);
  }
  function showDialog(d) {
    if (!d) { return; }
    if (typeof d.showModal === "function") {
      try { d.showModal(); } catch (e) { d.setAttribute("open", ""); }
    } else {
      d.setAttribute("open", "");
    }
    refreshModalClass();
  }
  function closeDialog(d) {
    if (!d) { return; }
    if (typeof d.close === "function") {
      try { d.close(); } catch (e) { d.removeAttribute("open"); }
    } else {
      d.removeAttribute("open");
    }
    refreshModalClass();
  }

  $all("dialog").forEach(function (dlg) {
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg) { closeDialog(dlg); }
    });
    dlg.addEventListener("close", refreshModalClass);
  });

  /* 닫기 버튼(.policy-close)과 약관·개인정보 버튼(.js-policy)은 위임 처리 */
  doc.addEventListener("click", function (e) {
    var target = e.target instanceof Element ? e.target : null;
    if (!target) { return; }

    var closeBtn = target.closest(".policy-close");
    if (closeBtn) {
      e.preventDefault();
      closeDialog(closeBtn.closest("dialog"));
      return;
    }

    var policyBtn = target.closest(".js-policy");
    if (policyBtn) {
      e.preventDefault();
      var dlg = doc.getElementById(policyBtn.getAttribute("data-dialog"));
      if (dlg) { showDialog(dlg); }
    }
  });

  /* =========================================================
     4. 문의 모달 (공고 등록 · 매물 · 제휴 문의)
     ========================================================= */
  var inqDialog = $("#inqDialog");
  var inqForm = $("#inqForm");
  var inqField = $("#inqField");
  var inqMessage = $("#inqMessage");
  var inqName = $("#inqName");
  var inqError = $("#inqError");
  var inqDone = $("#inqDone");
  var inqAgree = $("#inqAgree");

  function selectValueByValue(select, value) {
    if (!select || !value) { return; }
    var found = false;
    $all("option", select).forEach(function (opt) {
      if (opt.value === value) { found = true; }
    });
    if (found) { select.value = value; }
  }

  function openInquiry(subject, detail) {
    if (!inqDialog) { return; }
    if (inqError) { inqError.hidden = true; }
    if (inqDone) { inqDone.hidden = true; }
    selectValueByValue(inqField, subject);
    if (inqMessage && detail) { inqMessage.value = detail; }
    showDialog(inqDialog);
    window.setTimeout(function () {
      if (inqName && !inqName.value) { inqName.focus({ preventScroll: true }); }
    }, reduceMotion ? 0 : 120);
  }

  doc.addEventListener("click", function (e) {
    var target = e.target instanceof Element ? e.target : null;
    if (!target) { return; }
    var trigger = target.closest("[data-open-inquiry], .js-inquiry");
    if (!trigger) { return; }
    e.preventDefault();
    var detailDialog = trigger.closest("#detailDialog");
    if (detailDialog) { closeDialog(detailDialog); }
    openInquiry(trigger.getAttribute("data-subject") || "", trigger.getAttribute("data-detail") || "");
  });

  function fieldValue(id) {
    var el = doc.getElementById(id);
    return el ? String(el.value || "").trim() : "";
  }
  function markInvalid(id, invalid) {
    var el = doc.getElementById(id);
    if (el) { el.classList.toggle("is-invalid", invalid); }
  }

  if (inqForm) {
    on(inqForm, "submit", function (e) {
      e.preventDefault();
      var required = ["inqOrg", "inqName", "inqPhone", "inqField", "inqMessage"];
      var missing = [];
      required.forEach(function (id) {
        var empty = fieldValue(id) === "";
        markInvalid(id, empty);
        if (empty) { missing.push(id); }
      });
      var agreeOk = !!(inqAgree && inqAgree.checked);
      if (inqAgree) { inqAgree.classList.toggle("is-invalid", !agreeOk); }

      if (missing.length || !agreeOk) {
        if (inqError) {
          inqError.hidden = false;
          inqError.textContent = "필수 항목을 모두 입력하고 개인정보 수집·이용에 동의해 주세요.";
        }
        var first = missing.length ? doc.getElementById(missing[0]) : inqAgree;
        if (first) { first.focus(); }
        return;
      }

      if (inqError) { inqError.hidden = true; }
      if (inqDone) { inqDone.hidden = false; }

      var subject = "[시니어케어온 문의] " + fieldValue("inqField") + " / " + fieldValue("inqOrg");
      var lines = [];
      lines.push("■ 문의 분야: " + fieldValue("inqField"));
      lines.push("■ 기관·업체명: " + fieldValue("inqOrg"));
      lines.push("■ 담당자명: " + fieldValue("inqName"));
      lines.push("■ 연락처: " + fieldValue("inqPhone"));
      lines.push("■ 이메일: " + (fieldValue("inqEmail") || "미입력"));
      lines.push("");
      lines.push("■ 문의 내용");
      lines.push(fieldValue("inqMessage"));

      var href = "mailto:" + SCO.site.email +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(lines.join("\n"));
      window.location.href = href;
    });

    $all("input, select, textarea", inqForm).forEach(function (el) {
      on(el, "input", function () {
        el.classList.remove("is-invalid");
        if (inqError) { inqError.hidden = true; }
      });
    });
  }

  /* =========================================================
     5. 공고·매물 상세 모달
     ========================================================= */
  var detailDialog = null;

  function ensureDetailDialog() {
    if (detailDialog) { return detailDialog; }
    detailDialog = doc.createElement("dialog");
    detailDialog.className = "policy detail-dialog";
    detailDialog.id = "detailDialog";
    detailDialog.setAttribute("aria-labelledby", "detailTitle");
    detailDialog.innerHTML =
      '<div class="policy-head">' +
        '<h2 id="detailTitle">공고 상세</h2>' +
        '<button type="button" class="policy-close" aria-label="닫기">×</button>' +
      '</div>' +
      '<div class="policy-body detail-body" id="detailBody"></div>';
    doc.body.appendChild(detailDialog);
    detailDialog.addEventListener("click", function (e) {
      if (e.target === detailDialog) { closeDialog(detailDialog); }
    });
    detailDialog.addEventListener("close", refreshModalClass);
    return detailDialog;
  }

  function openDetail(card) {
    var d = ensureDetailDialog();
    var body = $("#detailBody", d);
    var isDeal = card.classList.contains("deal-card");
    $("#detailTitle", d).textContent = isDeal ? "매물 상세" : "공고 상세";

    var badge = $(".badge-status", card);
    var example = $(".tag-example", card);
    var cat = $(".job-cat", card);
    var title = $(".job-title", card);
    var org = $(".job-org", card);
    var meta = $(".job-meta", card);
    var pay = $(".job-pay", card);
    var tags = $(".job-tags", card);
    var more = $(".job-more__body", card);
    var deadline = $(".deadline", card);
    var thumb = $(".deal-thumb", card);

    var html = "";
    if (thumb) { html += '<div class="detail-thumb">' + thumb.innerHTML + "</div>"; }
    html += '<div class="detail-top">' +
      (badge ? badge.outerHTML : "") +
      (example ? example.outerHTML : "") +
      "</div>";
    if (cat) { html += '<p class="job-cat">' + cat.innerHTML + "</p>"; }
    if (title) { html += '<h3 class="detail-title">' + title.innerHTML + "</h3>"; }
    if (org) { html += '<p class="job-org">' + org.innerHTML + "</p>"; }
    if (meta) { html += '<ul class="job-meta detail-meta">' + meta.innerHTML + "</ul>"; }
    if (pay) { html += '<p class="job-pay">' + pay.innerHTML + "</p>"; }
    if (tags) { html += '<div class="job-tags">' + tags.innerHTML + "</div>"; }
    if (more) { html += '<div class="job-more__body detail-section">' + more.innerHTML + "</div>"; }
    if (deadline) { html += '<p class="deadline">' + deadline.innerHTML + "</p>"; }
    html += '<div class="detail-actions">' +
      '<button type="button" class="btn btn--ghost btn--sm" data-close-detail>닫기</button>' +
      "</div>";

    body.innerHTML = html;
    body.scrollTop = 0;
    showDialog(d);
  }

  doc.addEventListener("click", function (e) {
    var target = e.target instanceof Element ? e.target : null;
    if (!target) { return; }
    if (target.closest("[data-close-detail]")) {
      e.preventDefault();
      closeDialog(detailDialog);
      return;
    }
    var summary = target.closest(".job-more > summary");
    if (!summary) { return; }
    var card = summary.closest(".job-card");
    if (!card) { return; }
    e.preventDefault();
    openDetail(card);
  });

  /* =========================================================
     6. 채용관 필터 (직종 · 지역 · 검색어) + 다른 페이지에서 넘어온 조건
     ========================================================= */
  var jobCards = $all("#jobGrid .job-card");
  var jobChips = $all("#jobChips .pill");
  var jobRegion = $("#jobRegion");
  var jobQuery = $("#jobQuery");
  var jobCount = $("#jobCount");
  var jobEmpty = $("#jobEmpty");
  var jobReset = $("#jobReset");
  var jobState = { cat: "all", region: "all", q: "" };

  /* 계약의사·방문진료(?cat=doctor) 전용 화면: 배너 · 제목/브레드크럼 · 상단 메뉴 활성 동기화 */
  var doctorBanner = $("#doctorBanner");
  var doctorGuideNote = $("#doctorGuideNote");
  var jobsPageTitle = $(".page-head .page-title");
  var jobsPageDesc = $(".page-head .page-desc");
  var jobsCrumb = $(".crumb-bar [aria-current='page']");
  var jobsDefaultDocTitle = doc.title;
  var jobsDefaultH1 = jobsPageTitle ? jobsPageTitle.textContent : "";
  var jobsDefaultDesc = jobsPageDesc ? jobsPageDesc.textContent : "";
  var jobsDefaultDescHtml = jobsPageDesc ? jobsPageDesc.innerHTML : "";
  var jobsDefaultCrumb = jobsCrumb ? jobsCrumb.textContent : "";
  var DOCTOR_H1 = "계약의사·방문진료";
  var DOCTOR_DESC = "계약의사(촉탁의)·방문진료 공고만 모아 보여 드립니다. 채용관 2건·알바전용관 2건의 [예시] 공고이며, 노인복지법상 계약의사(촉탁의) 지정 절차와 수급자 알선 금지 안내를 함께 확인하세요.";
  var DOCTOR_DOC_TITLE = "계약의사·방문진료(촉탁의·방문진료) 채용 | 시니어케어온";

  function syncJobsDoctorView() {
    if (!jobCards.length) { return; }
    var isDoctor = jobState.cat === "doctor";
    if (doctorBanner) { doctorBanner.hidden = !isDoctor; }
    if (doctorGuideNote) { doctorGuideNote.hidden = isDoctor; }
    if (jobsPageTitle) { jobsPageTitle.textContent = isDoctor ? DOCTOR_H1 : jobsDefaultH1; }
    if (jobsPageDesc) {
      if (isDoctor) { jobsPageDesc.textContent = DOCTOR_DESC; }
      else if (jobsPageDesc.innerHTML !== jobsDefaultDescHtml) { jobsPageDesc.innerHTML = jobsDefaultDescHtml; }
    }
    if (jobsCrumb) { jobsCrumb.textContent = isDoctor ? DOCTOR_H1 : jobsDefaultCrumb; }
    doc.title = isDoctor ? DOCTOR_DOC_TITLE : jobsDefaultDocTitle;
    if (window.SCOChrome && window.SCOChrome.setNav) { window.SCOChrome.setNav(isDoctor ? "doctor" : "jobs"); }
  }

  function syncJobsUrl(clearAll) {
    try {
      var u = new URL(window.location.href);
      if (clearAll) { u.searchParams.delete("cat"); u.searchParams.delete("region"); u.searchParams.delete("q"); }
      else if (jobState.cat === "all") { u.searchParams.delete("cat"); }
      else { u.searchParams.set("cat", jobState.cat); }
      window.history.replaceState(null, "", u.pathname + u.search + u.hash);
    } catch (e) {}
  }

  /* 공고 카드 클릭 → 전용 상세 페이지(job-detail.html?id=…)로 이동 (모달 대신) */
  doc.addEventListener("click", function (e) {
    var t = e.target instanceof Element ? e.target : null;
    if (!t) { return; }
    if (t.closest("a, button, summary, input, select, label")) { return; }
    var card = t.closest("#jobGrid .job-card");
    if (!card) { return; }
    var id = card.getAttribute("data-id");
    if (!id) { return; }
    window.location.href = "job-detail.html?id=" + encodeURIComponent(id);
  });

  function applyJobs() {
    var q = (jobState.q || "").trim().toLowerCase();
    var shown = 0;
    jobCards.forEach(function (card) {
      var okCat = jobState.cat === "all" || card.getAttribute("data-cat") === jobState.cat;
      var okRegion = jobState.region === "all" || card.getAttribute("data-region") === jobState.region;
      var okQuery = !q || card.textContent.toLowerCase().indexOf(q) !== -1;
      var ok = okCat && okRegion && okQuery;
      card.hidden = !ok;
      if (ok) { shown++; }
    });
    if (jobCount) { jobCount.textContent = String(shown); }
    if (jobEmpty) { jobEmpty.hidden = shown !== 0; }
    jobChips.forEach(function (chip) {
      var onChip = chip.getAttribute("data-cat") === jobState.cat;
      chip.classList.toggle("is-active", onChip);
      chip.setAttribute("aria-pressed", onChip ? "true" : "false");
    });
  }

  if (jobCards.length) {
    jobChips.forEach(function (chip) {
      on(chip, "click", function () {
        jobState.cat = chip.getAttribute("data-cat") || "all";
        applyJobs();
        syncJobsDoctorView();
        syncJobsUrl(false);
      });
    });
    on(jobRegion, "change", function () {
      jobState.region = jobRegion.value || "all";
      applyJobs();
    });
    var jobTimer = null;
    on(jobQuery, "input", function () {
      if (jobTimer) { window.clearTimeout(jobTimer); }
      jobTimer = window.setTimeout(function () {
        jobState.q = jobQuery.value;
        applyJobs();
      }, 140);
    });
    on(jobReset, "click", function () {
      jobState = { cat: "all", region: "all", q: "" };
      if (jobRegion) { jobRegion.value = "all"; }
      if (jobQuery) { jobQuery.value = ""; }
      applyJobs();
      syncJobsDoctorView();
      syncJobsUrl(true);
    });

    /* 다른 페이지(홈 검색·체크리스트·빠른 진입 카드)에서 넘겨준 조건 */
    var pCat = param("cat");
    var pRegion = param("region");
    var pQuery = param("q");
    if (pCat && (pCat === "all" || hasValue(SCO.jobCats, pCat))) { jobState.cat = pCat; }
    if (pRegion && (pRegion === "all" || SCO.regions.indexOf(pRegion) !== -1)) { jobState.region = pRegion; }
    if (pQuery) { jobState.q = pQuery; }
    if (jobRegion && jobState.region !== "all") { jobRegion.value = jobState.region; }
    if (jobQuery && jobState.q) { jobQuery.value = jobState.q; }
    applyJobs();
    syncJobsDoctorView();
  }

  /* 홈 통합 검색 → 채용관으로 조건 전달 */
  var heroSearch = $("#heroSearch");
  if (heroSearch) {
    on(heroSearch, "submit", function (e) {
      e.preventDefault();
      var cat = $("#heroCat");
      var region = $("#heroRegion");
      var q = $("#heroQuery");
      var params = [];
      if (cat && cat.value && cat.value !== "all") { params.push("cat=" + encodeURIComponent(cat.value)); }
      if (region && region.value && region.value !== "all") { params.push("region=" + encodeURIComponent(region.value)); }
      if (q && q.value.trim()) { params.push("q=" + encodeURIComponent(q.value.trim())); }
      window.location.href = SCO.site.pages.jobs + (params.length ? "?" + params.join("&") : "");
    });
  }

  /* 빠른 직종 진입 (홈 히어로 칩 · 체크리스트 버튼) */
  $all("[data-goto-cat], [data-goto-jobs]").forEach(function (btn) {
    on(btn, "click", function () {
      var cat = btn.getAttribute("data-goto-cat") || btn.getAttribute("data-goto-jobs") || "";
      window.location.href = SCO.site.pages.jobs + (cat ? "?cat=" + encodeURIComponent(cat) : "");
    });
  });

  /* =========================================================
     7. 알바전용관 필터
     ========================================================= */
  var albaCards = $all("#albaGrid .job-card");
  var albaChips = $all("#albaChips .pill");
  var albaCount = $("#albaCount");
  var albaEmpty = $("#albaEmpty");
  var albaState = { type: "all" };

  function applyAlba() {
    var shown = 0;
    albaCards.forEach(function (card) {
      var ok = albaState.type === "all" || card.getAttribute("data-type") === albaState.type;
      card.hidden = !ok;
      if (ok) { shown++; }
    });
    if (albaCount) { albaCount.textContent = String(shown); }
    if (albaEmpty) { albaEmpty.hidden = shown !== 0; }
    albaChips.forEach(function (chip) {
      var onChip = chip.getAttribute("data-type") === albaState.type;
      chip.classList.toggle("is-active", onChip);
      chip.setAttribute("aria-pressed", onChip ? "true" : "false");
    });
  }

  if (albaCards.length) {
    albaChips.forEach(function (chip) {
      on(chip, "click", function () {
        albaState.type = chip.getAttribute("data-type") || "all";
        applyAlba();
      });
    });
    on($("#albaReset"), "click", function () {
      albaState.type = "all";
      applyAlba();
    });
    var pType = param("type");
    if (pType && (pType === "all" || hasValue(SCO.albaTypes, pType))) { albaState.type = pType; }
    applyAlba();
  }

  /* =========================================================
     8. 양도양수·매물 필터 (유형 · 지역 · 조건 검색)
     ========================================================= */
  var dealCards = $all("#dealGrid .job-card");
  var dealChips = $all("#dealChips .pill");
  var dealRegion = $("#dealRegion");
  var dealQuery = $("#dealQuery");
  var dealCount = $("#dealCount");
  var dealEmpty = $("#dealEmpty");
  var dealState = { type: "all", region: "all", q: "" };

  function applyDeals() {
    var q = (dealState.q || "").trim().toLowerCase();
    var shown = 0;
    dealCards.forEach(function (card) {
      var okType = dealState.type === "all" || card.getAttribute("data-type") === dealState.type;
      var okRegion = dealState.region === "all" || card.getAttribute("data-region") === dealState.region;
      var okQuery = !q || card.textContent.toLowerCase().indexOf(q) !== -1;
      var ok = okType && okRegion && okQuery;
      card.hidden = !ok;
      if (ok) { shown++; }
    });
    if (dealCount) { dealCount.textContent = String(shown); }
    if (dealEmpty) { dealEmpty.hidden = shown !== 0; }
    dealChips.forEach(function (chip) {
      var onChip = chip.getAttribute("data-type") === dealState.type;
      chip.classList.toggle("is-active", onChip);
      chip.setAttribute("aria-pressed", onChip ? "true" : "false");
    });
  }

  if (dealCards.length) {
    dealChips.forEach(function (chip) {
      on(chip, "click", function () {
        dealState.type = chip.getAttribute("data-type") || "all";
        applyDeals();
      });
    });
    on(dealRegion, "change", function () {
      dealState.region = dealRegion.value || "all";
      applyDeals();
    });
    var dealTimer = null;
    on(dealQuery, "input", function () {
      if (dealTimer) { window.clearTimeout(dealTimer); }
      dealTimer = window.setTimeout(function () {
        dealState.q = dealQuery.value;
        applyDeals();
      }, 140);
    });
    on($("#dealReset"), "click", function () {
      dealState = { type: "all", region: "all", q: "" };
      if (dealRegion) { dealRegion.value = "all"; }
      if (dealQuery) { dealQuery.value = ""; }
      applyDeals();
    });
    var dType = param("type");
    var dRegion = param("region");
    if (dType && (dType === "all" || hasValue(SCO.dealTypes, dType))) { dealState.type = dType; }
    if (dRegion && (dRegion === "all" || SCO.regions.indexOf(dRegion) !== -1)) {
      dealState.region = dRegion;
      if (dealRegion) { dealRegion.value = dRegion; }
    }
    applyDeals();
  }

  /* =========================================================
     9. 교육원 찾기 필터 (분야 · 지역 · 동네/역 검색)
     ========================================================= */
  var eduCards = $all("#eduGrid .edu-card");
  var eduChips = $all("#eduChips .pill");
  var eduRegion = $("#eduRegion");
  var eduQuery = $("#eduQuery");
  var eduCount = $("#eduCount");
  var eduEmpty = $("#eduEmpty");
  var eduState = { field: "all", region: "all", q: "" };

  function applyEdu() {
    var q = (eduState.q || "").trim().toLowerCase().replace(/\s+/g, "");
    var shown = 0;
    eduCards.forEach(function (card) {
      var okField = eduState.field === "all" || card.getAttribute("data-field") === eduState.field;
      var okRegion = eduState.region === "all" || card.getAttribute("data-region") === eduState.region;
      var hay = card.textContent.toLowerCase().replace(/\s+/g, "");
      var okQuery = !q || hay.indexOf(q) !== -1;
      var ok = okField && okRegion && okQuery;
      card.hidden = !ok;
      if (ok) { shown++; }
    });
    if (eduCount) { eduCount.textContent = String(shown); }
    if (eduEmpty) { eduEmpty.hidden = shown !== 0; }
    eduChips.forEach(function (chip) {
      var onChip = chip.getAttribute("data-field") === eduState.field;
      chip.classList.toggle("is-active", onChip);
      chip.setAttribute("aria-pressed", onChip ? "true" : "false");
    });
  }

  if (eduCards.length) {
    eduChips.forEach(function (chip) {
      on(chip, "click", function () {
        eduState.field = chip.getAttribute("data-field") || "all";
        applyEdu();
      });
    });
    on(eduRegion, "change", function () {
      eduState.region = eduRegion.value || "all";
      applyEdu();
    });
    var eduTimer = null;
    on(eduQuery, "input", function () {
      if (eduTimer) { window.clearTimeout(eduTimer); }
      eduTimer = window.setTimeout(function () {
        eduState.q = eduQuery.value;
        applyEdu();
      }, 140);
    });
    on($("#eduReset"), "click", function () {
      eduState = { field: "all", region: "all", q: "" };
      if (eduRegion) { eduRegion.value = "all"; }
      if (eduQuery) { eduQuery.value = ""; }
      applyEdu();
    });
    var eField = param("field");
    var eRegion = param("region");
    var eQuery = param("q");
    if (eField && (eField === "all" || hasValue(SCO.eduFields, eField))) { eduState.field = eField; }
    if (eRegion && (eRegion === "all" || SCO.regions.indexOf(eRegion) !== -1)) {
      eduState.region = eRegion;
      if (eduRegion) { eduRegion.value = eRegion; }
    }
    if (eQuery) { eduState.q = eQuery; }
    if (eduQuery && eQuery) { eduQuery.value = eQuery; }
    applyEdu();
  }

  /* =========================================================
     10. 개설 체크리스트 (탭 · 진행률 저장)
     ========================================================= */
  var PREFIX = "sco.checklist.v1.";
  function getStore(key) { try { return window.localStorage.getItem(key); } catch (e) { return null; } }
  function setStore(key, val) { try { window.localStorage.setItem(key, val); } catch (e) {} }
  function removeStore(key) { try { window.localStorage.removeItem(key); } catch (e) {} }

  var panels = $all(".check-panel");

  function updatePanel(panel) {
    var boxes = $all('input[type="checkbox"]', panel);
    var total = boxes.length;
    var done = 0;
    boxes.forEach(function (box) { if (box.checked) { done++; } });
    var pct = total ? Math.round(done * 100 / total) : 0;

    var label = $(".check-progress-label", panel);
    if (label) { label.textContent = done + " / " + total + " 완료 (" + pct + "%)"; }
    var fill = $(".check-progress-fill", panel);
    if (fill) { fill.style.width = pct + "%"; }
    var bar = $(".check-progress-bar", panel);
    if (bar) { bar.setAttribute("aria-valuenow", String(pct)); }

    var type = panel.getAttribute("data-type");
    var badge = doc.querySelector('[data-count-for="' + type + '"]');
    if (badge) { badge.textContent = done + "/" + total; }

    $all(".check-step", panel).forEach(function (step) {
      var stepBoxes = $all('input[type="checkbox"]', step);
      var stepDone = 0;
      stepBoxes.forEach(function (b) { if (b.checked) { stepDone++; } });
      var counter = $(".step-count", step);
      if (counter) { counter.textContent = stepDone + "/" + stepBoxes.length; }
    });
  }

  function setBox(box, checked) {
    box.checked = checked;
    var item = box.closest ? box.closest(".check-item") : null;
    if (item) { item.classList.toggle("is-done", checked); }
    var key = box.getAttribute("data-key");
    if (key) {
      if (checked) { setStore(PREFIX + key, "1"); } else { removeStore(PREFIX + key); }
    }
  }

  if (panels.length) {
    $all('.check-panel input[type="checkbox"]').forEach(function (box) {
      var key = box.getAttribute("data-key");
      var saved = key ? getStore(PREFIX + key) : null;
      var checked = saved === "1";
      box.checked = checked;
      var item = box.closest ? box.closest(".check-item") : null;
      if (item) { item.classList.toggle("is-done", checked); }
      on(box, "change", function () {
        setBox(box, box.checked);
        var panel = box.closest ? box.closest(".check-panel") : null;
        if (panel) { updatePanel(panel); }
      });
    });

    panels.forEach(updatePanel);

    var checkTabs = $all("#checklist [data-panel]");
    checkTabs.forEach(function (btn) {
      on(btn, "click", function () {
        var type = btn.getAttribute("data-panel");
        checkTabs.forEach(function (b) {
          b.setAttribute("aria-selected", b === btn ? "true" : "false");
        });
        panels.forEach(function (panel) {
          panel.hidden = panel.getAttribute("data-type") !== type;
        });
      });
    });

    $all("[data-reset]").forEach(function (btn) {
      on(btn, "click", function () {
        var type = btn.getAttribute("data-reset");
        var panel = doc.getElementById(type === "visit" ? "panelVisit" : "panelDaycare");
        if (!panel) { return; }
        var ok = true;
        if (typeof window.confirm === "function") {
          ok = window.confirm("이 체크리스트의 진행률을 모두 초기화할까요?");
        }
        if (!ok) { return; }
        $all('input[type="checkbox"]', panel).forEach(function (box) { setBox(box, false); });
        updatePanel(panel);
      });
    });
  }

  /* =========================================================
     11. 홈 히어로 — 개설 체크리스트 진행률 요약
     ========================================================= */
  (function () {
    var fill = doc.getElementById("heroCheckFill");
    var pctLabel = doc.getElementById("heroCheckPct");
    if (!fill || !pctLabel) { return; }

    var storePrefix = "sco.checklist.v1.";
    var totals = { dc: 16, vs: 14 };
    var names = { dc: "주야간보호", vs: "방문요양" };
    var done = { dc: 0, vs: 0 };

    try {
      for (var i = 0; i < window.localStorage.length; i++) {
        var key = window.localStorage.key(i);
        if (!key || key.indexOf(storePrefix) !== 0) { continue; }
        if (window.localStorage.getItem(key) !== "1") { continue; }
        var id = key.slice(storePrefix.length);
        var m = /^(dc|vs)(\d+)$/.exec(id);
        if (!m) { continue; }
        var num = parseInt(m[2], 10);
        if (num >= 1 && num <= totals[m[1]]) { done[m[1]]++; }
      }
    } catch (e) {}

    var group = (done.dc === 0 && done.vs > 0) ? "vs" : "dc";
    var total = totals[group];
    var count = Math.min(done[group], total);
    var pct = total ? Math.round(count * 100 / total) : 0;
    fill.style.width = pct + "%";
    pctLabel.textContent = names[group] + " " + count + "/" + total + " 완료 (" + pct + "%)";
  })();

  /* =========================================================
     12. 용품관 필터 (카테고리 필터 · 키워드 검색)
     ========================================================= */
  var supCards = $all("#supplyGrid .supply-card");
  var supChips = $all("#supplyChips .pill");
  var supQuery = $("#supplyQuery");
  var supCount = $("#supplyCount");
  var supEmpty = $("#supplyEmpty");
  var supReset = $("#supplyReset");
  var supState = { cat: "all", q: "" };

  function applySupplies() {
    var q = (supState.q || "").trim().toLowerCase();
    var shown = 0;
    supCards.forEach(function (card) {
      var cats = String(card.getAttribute("data-cats") || "").split(/\s+/);
      var okCat = supState.cat === "all" || cats.indexOf(supState.cat) !== -1;
      var okQuery = !q || card.textContent.toLowerCase().indexOf(q) !== -1;
      var ok = okCat && okQuery;
      card.hidden = !ok;
      if (ok) { shown++; }
    });
    if (supCount) { supCount.textContent = String(shown); }
    if (supEmpty) { supEmpty.hidden = shown !== 0; }
    supChips.forEach(function (chip) {
      var onChip = chip.getAttribute("data-cat") === supState.cat;
      chip.classList.toggle("is-active", onChip);
      chip.setAttribute("aria-pressed", onChip ? "true" : "false");
    });
  }

  if (supCards.length) {
    supChips.forEach(function (chip) {
      on(chip, "click", function () {
        supState.cat = chip.getAttribute("data-cat") || "all";
        applySupplies();
      });
    });
    var supTimer = null;
    on(supQuery, "input", function () {
      if (supTimer) { window.clearTimeout(supTimer); }
      supTimer = window.setTimeout(function () {
        supState.q = supQuery.value;
        applySupplies();
      }, 140);
    });
    on(supReset, "click", function () {
      supState = { cat: "all", q: "" };
      if (supQuery) { supQuery.value = ""; }
      applySupplies();
    });
    var sCat = param("cat");
    var sQuery = param("q");
    if (sCat && (sCat === "all" || hasValue(SCO.supplyCats, sCat))) { supState.cat = sCat; }
    if (sQuery) { supState.q = sQuery; }
    if (supQuery && sQuery) { supQuery.value = sQuery; }
    applySupplies();
  }

  /* =========================================================
     13. 기관찾기 — 시·도/시·군·구 · 유형 · 평가등급 필터와 페이지네이션
     데이터: data/facilities/index.json, {시도코드}.json (공공데이터 원문 가공)
     ========================================================= */
  (function () {
    var facList = doc.getElementById("facList");
    if (!facList) { return; }

    var facSido = doc.getElementById("facSido");
    var facSigungu = doc.getElementById("facSigungu");
    var facTypeChips = $all("#facTypeChips .pill");
    var facGradeChips = $all("#facGradeChips .pill");
    var facQuery = doc.getElementById("facQuery");
    var facCount = doc.getElementById("facCount");
    var facScope = doc.getElementById("facScope");
    var facPager = doc.getElementById("facPager");
    var facEmpty = doc.getElementById("facEmpty");
    var facReset = doc.getElementById("facReset");

    var TYPE_LABEL = {
      nh: "노인요양시설", gh: "노인요양공동생활가정", day: "주야간보호", visit: "방문요양",
      nurse: "방문간호", bath: "방문목욕", short: "단기보호", goods: "복지용구", hosp: "요양병원", etc: "기타"
    };
    var TYPE_NAME_FULL = {
      nh: "노인요양시설(요양원)", gh: "노인요양공동생활가정", day: "주야간보호", visit: "방문요양",
      nurse: "방문간호", bath: "방문목욕", short: "단기보호", goods: "복지용구", hosp: "요양병원", etc: "기타"
    };
    var GRADE_LABEL = { A: "A · 최우수", B: "B · 우수", C: "C · 양호", D: "D", E: "E" };
    var STAFF_LABEL = ["시설장", "사무국장", "사회복지사", "의사(전임)", "의사(촉탁)", "간호사", "간호조무사", "치위생사", "물리치료사", "작업치료사", "요양보호사", "영양사", "기타"];
    var DATA_BASE = "data/facilities/";
    var PAGE_SIZE = 20;

    var facIndex = null;
    var facCache = {};
    var facRows = [];
    var facLoadToken = 0;
    var facReady = false;
    var facState = { sido: "11", sigungu: "all", type: "all", grade: "all", q: "", page: 1 };

    function facEsc(v) {
      return String(v == null ? "" : v)
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }
    function facNum(n) {
      try { return Number(n).toLocaleString("ko-KR"); } catch (e) { return String(n); }
    }
    function facNorm(s) {
      return String(s || "").toLowerCase().replace(/\s+/g, "");
    }
    function facSidoInfo(code) {
      if (!facIndex) { return null; }
      for (var i = 0; i < facIndex.sidos.length; i++) {
        if (facIndex.sidos[i].code === code) { return facIndex.sidos[i]; }
      }
      return null;
    }

    function loadSidoFile(code) {
      if (facCache[code]) { return Promise.resolve(facCache[code]); }
      return fetch(DATA_BASE + code + ".json")
        .then(function (r) {
          if (!r.ok) { throw new Error("HTTP " + r.status); }
          return r.json();
        })
        .then(function (d) {
          facCache[code] = d.items || [];
          return facCache[code];
        });
    }

    function facFillSigungu() {
      if (!facSigungu) { return; }
      facSigungu.innerHTML = "";
      var optAll = doc.createElement("option");
      optAll.value = "all";
      optAll.textContent = facState.sido === "all" ? "전체 시·군·구 (시·도 선택 시)" : "전체 시·군·구";
      facSigungu.appendChild(optAll);
      var info = facState.sido === "all" ? null : facSidoInfo(facState.sido);
      if (!info) {
        facSigungu.disabled = true;
        return;
      }
      facSigungu.disabled = false;
      (info.districts || []).forEach(function (d) {
        var o = doc.createElement("option");
        o.value = d.name;
        o.textContent = d.name + " (" + facNum(d.count) + ")";
        facSigungu.appendChild(o);
      });
      facSigungu.value = "all";
    }

    function facLoad() {
      var token = ++facLoadToken;
      var p;
      if (facState.sido === "all") {
        if (facScope) { facScope.textContent = "전국 데이터를 불러오는 중…"; }
        facList.innerHTML = "<div class=\"fac-loading\">전국 16개 시·도의 기관 정보를 불러오는 중입니다…</div>";
        p = Promise.all(facIndex.sidos.map(function (s) { return loadSidoFile(s.code); }))
          .then(function (lists) {
            var out = [];
            lists.forEach(function (list) { out = out.concat(list); });
            return out;
          });
      } else {
        if (facScope) { facScope.textContent = "불러오는 중…"; }
        p = loadSidoFile(facState.sido);
      }
      p.then(function (rows) {
        if (token !== facLoadToken) { return; }
        facRows = rows;
        facReady = true;
        facApply(true);
      }).catch(function () {
        if (token !== facLoadToken) { return; }
        facReady = false;
        facRows = [];
        if (facCount) { facCount.textContent = "0"; }
        if (facScope) { facScope.textContent = "데이터를 불러오지 못했습니다"; }
        facList.innerHTML = "<div class=\"fac-loading\">기관 데이터를 불러오지 못했습니다. 잠시 후 새로고침해 주세요.</div>";
        if (facPager) { facPager.innerHTML = ""; }
      });
    }

    function facFiltered() {
      var q = facNorm(facState.q);
      var out = [];
      for (var i = 0; i < facRows.length; i++) {
        var r = facRows[i];
        if (facState.sigungu !== "all" && r[3] !== facState.sigungu) { continue; }
        if (facState.type !== "all" && ("|" + r[2] + "|").indexOf("|" + facState.type + "|") === -1) { continue; }
        if (facState.grade !== "all") {
          if (facState.grade === "none") { if (r[6]) { continue; } }
          else if (r[6] !== facState.grade) { continue; }
        }
        if (q) {
          var hay = facNorm(r[1] + " " + r[4] + " " + r[3]);
          if (hay.indexOf(q) === -1) { continue; }
        }
        out.push(r);
      }
      return out;
    }

    function facTypeBadges(typesStr) {
      var types = String(typesStr || "").split("|");
      var out = "";
      types.forEach(function (t) {
        if (!TYPE_LABEL[t]) { return; }
        var extra = t === "hosp" ? " fac-badge--hosp" : (t === "goods" ? " fac-badge--goods" : "");
        out += '<span class="fac-badge' + extra + '">' + facEsc(TYPE_LABEL[t]) + "</span>";
      });
      return out;
    }

    function facGradeBadge(grade) {
      if (!grade) { return '<span class="fac-grade fac-grade--none">평가미대상</span>'; }
      return '<span class="fac-grade fac-grade--' + facEsc(grade) + '">' + facEsc(GRADE_LABEL[grade] || grade) + "</span>";
    }

    function facStaffHtml(staff) {
      if (!staff || !staff.length) { return ""; }
      var chips = "";
      for (var i = 0; i < STAFF_LABEL.length; i++) {
        var n = staff[i];
        if (n > 0) { chips += "<span>" + facEsc(STAFF_LABEL[i]) + " " + facNum(n) + "명</span>"; }
      }
      return chips ? '<div class="fac-staff">' + chips + "</div>" : "";
    }

    function facCardHtml(r) {
      var id = r[0], name = r[1], types = r[2], sg = r[3], addr = r[4], phone = r[5];
      var grade = r[6], year = r[7], kind = r[8], cap = r[9], staff = r[10], extra = r[11], homepage = r[12], sidCode = r[13];
      var sid = facSidoInfo(sidCode);
      var regionName = sid ? sid.name : "";
      var isHosp = types === "hosp" || ("|" + types + "|").indexOf("|hosp|") !== -1;

      var meta = "";
      if (regionName) { meta += "<span>" + facEsc(regionName) + " " + facEsc(sg) + "</span>"; }
      else if (sg) { meta += "<span>" + facEsc(sg) + "</span>"; }
      if (cap) { meta += "<span>정원 <b>" + facNum(cap) + (isHosp ? "병상" : "명") + "</b></span>"; }
      if (phone) { meta += "<span>전화 <b>" + facEsc(phone) + "</b></span>"; }
      if (grade) { meta += "<span>평가 <b>" + facEsc(grade) + "등급</b> (" + facEsc(year) + "년)</span>"; }

      var dl = "";
      dl += "<dt>주소</dt><dd>" + facEsc(addr || "-") + "</dd>";
      dl += "<dt>전화번호</dt><dd>" + (phone ? facEsc(phone) : (isHosp ? "-" : "공단 공개자료에 미포함")) + "</dd>";
      if (isHosp) {
        dl += "<dt>병원 정보</dt><dd>" + facEsc(extra || "요양병원") + (cap ? " · 병상 " + facNum(cap) + "개" : "") + "</dd>";
        if (homepage) {
          var href = /^https?:\/\//i.test(homepage) ? homepage : "http://" + homepage;
          dl += "<dt>홈페이지</dt><dd><a href=\"" + facEsc(href) + "\" target=\"_blank\" rel=\"noopener noreferrer\">" + facEsc(homepage) + "</a></dd>";
        }
      } else {
        dl += "<dt>정원</dt><dd>" + (cap ? facNum(cap) + "명" : "정원 없음(방문형 급여 등)") + "</dd>";
        var staffHtml = facStaffHtml(staff);
        if (staffHtml) { dl += "<dt>인력 현황</dt><dd>" + staffHtml + "</dd>"; }
      }
      dl += "<dt>평가등급</dt><dd>" + (grade
        ? facEsc(grade) + "등급 (" + facEsc(GRADE_LABEL[grade] || grade) + ") · " + facEsc(year) + "년 " + facEsc(kind || "평가")
        : (isHosp ? "공단 장기요양기관 평가 대상 아님" : "평가미대상(신설·평가 전) 또는 공개된 평가결과 없음")) + "</dd>";
      dl += "<dt>기관 코드</dt><dd>" + facEsc(id) + "</dd>";
      dl += "<dt>데이터 출처</dt><dd>" + (isHosp
        ? "건강보험심사평가원 「전국 병의원 및 약국 현황」 2026-09-30 기준"
        : "국민건강보험공단 「장기요양기관 시설별 현황」 2026-06-10 · 「평가 결과」 2026-06-25 기준") + "</dd>";

      var actions = "";
      if (sid && sid.short) {
        actions += '<a class="btn btn--outline btn--sm" href="jobs.html?region=' + encodeURIComponent(sid.short) + '">이 지역 채용공고 보기</a>';
      }
      actions += '<a class="btn btn--outline btn--sm" href="transfer.html">개설·양도양수 보기</a>';

      return '<article class="fac-card">' +
        '<div class="fac-card__head">' + facTypeBadges(types) + facGradeBadge(grade) + "</div>" +
        '<h3 class="fac-name">' + facEsc(name) + "</h3>" +
        '<p class="fac-addr">' + facEsc(addr || (regionName + " " + sg)) + "</p>" +
        '<div class="fac-meta">' + meta + "</div>" +
        '<details class="fac-more"><summary>상세 보기</summary>' +
          '<div class="fac-more__body"><dl class="fac-dl">' + dl + "</dl>" +
          '<div class="fac-actions">' + actions + "</div></div>" +
        "</details>" +
      "</article>";
    }

    function facRenderPager(totalPages) {
      if (!facPager) { return; }
      if (totalPages <= 1) { facPager.innerHTML = ""; return; }
      var cur = facState.page;
      var start = Math.max(1, cur - 2);
      var end = Math.min(totalPages, start + 4);
      start = Math.max(1, end - 4);
      var html = "";
      html += '<button type="button" data-page="' + (cur - 1) + '"' + (cur === 1 ? " disabled" : "") + ' aria-label="이전 페이지">‹ 이전</button>';
      for (var p = start; p <= end; p++) {
        html += '<button type="button" data-page="' + p + '"' + (p === cur ? ' class="is-current" aria-current="page"' : "") + ">" + p + "</button>";
      }
      html += '<button type="button" data-page="' + (cur + 1) + '"' + (cur === totalPages ? " disabled" : "") + ' aria-label="다음 페이지">다음 ›</button>';
      html += '<span class="fac-pager__info">' + facNum(cur) + " / " + facNum(totalPages) + " 페이지</span>";
      facPager.innerHTML = html;
    }

    function facScopeText(list) {
      var parts = [];
      if (facState.sido === "all") { parts.push("전국"); }
      else {
        var info = facSidoInfo(facState.sido);
        if (info) { parts.push(info.name + (facState.sigungu !== "all" ? " " + facState.sigungu : "")); }
      }
      if (facState.type !== "all") { parts.push(TYPE_NAME_FULL[facState.type] || facState.type); }
      if (facState.grade !== "all") { parts.push(facState.grade === "none" ? "평가미대상" : facState.grade + "등급"); }
      if ((facState.q || "").trim()) { parts.push("'" + facState.q.trim() + "' 검색"); }
      return parts.length ? "· " + parts.join(" · ") : "· 전체";
    }

    function facApply(resetPage) {
      if (!facReady) { return; }
      var list = facFiltered();
      var totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
      if (resetPage) { facState.page = 1; }
      if (facState.page > totalPages) { facState.page = totalPages; }
      if (facCount) { facCount.textContent = facNum(list.length); }
      if (facScope) { facScope.textContent = facScopeText(list); }
      if (facEmpty) { facEmpty.hidden = list.length !== 0; }
      if (!list.length) {
        facList.innerHTML = "";
        if (facPager) { facPager.innerHTML = ""; }
        return;
      }
      var from = (facState.page - 1) * PAGE_SIZE;
      var slice = list.slice(from, from + PAGE_SIZE);
      var html = "";
      for (var i = 0; i < slice.length; i++) { html += facCardHtml(slice[i]); }
      facList.innerHTML = html;
      facRenderPager(totalPages);
    }

    function syncChips() {
      facTypeChips.forEach(function (chip) {
        var onChip = chip.getAttribute("data-type") === facState.type;
        chip.classList.toggle("is-active", onChip);
        chip.setAttribute("aria-pressed", onChip ? "true" : "false");
      });
      facGradeChips.forEach(function (chip) {
        var onChip = chip.getAttribute("data-grade") === facState.grade;
        chip.classList.toggle("is-active", onChip);
        chip.setAttribute("aria-pressed", onChip ? "true" : "false");
      });
    }

    facTypeChips.forEach(function (chip) {
      on(chip, "click", function () {
        facState.type = chip.getAttribute("data-type") || "all";
        syncChips();
        facApply(true);
      });
    });
    facGradeChips.forEach(function (chip) {
      on(chip, "click", function () {
        facState.grade = chip.getAttribute("data-grade") || "all";
        syncChips();
        facApply(true);
      });
    });
    on(facSido, "change", function () {
      facState.sido = facSido.value || "all";
      facState.sigungu = "all";
      facFillSigungu();
      facLoad();
    });
    on(facSigungu, "change", function () {
      facState.sigungu = facSigungu.value || "all";
      facApply(true);
    });
    var facTimer = null;
    on(facQuery, "input", function () {
      if (facTimer) { window.clearTimeout(facTimer); }
      facTimer = window.setTimeout(function () {
        facState.q = facQuery.value;
        facApply(true);
      }, 140);
    });
    on(facReset, "click", function () {
      facState = { sido: "11", sigungu: "all", type: "all", grade: "all", q: "", page: 1 };
      if (facSido) { facSido.value = "11"; }
      if (facQuery) { facQuery.value = ""; }
      facFillSigungu();
      syncChips();
      facLoad();
    });
    on(facPager, "click", function (e) {
      var target = e.target instanceof Element ? e.target.closest("button[data-page]") : null;
      if (!target || target.disabled) { return; }
      var p = parseInt(target.getAttribute("data-page"), 10);
      if (!p || p < 1) { return; }
      facState.page = p;
      facApply(false);
      if (facList && typeof facList.scrollIntoView === "function") {
        try { facList.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }); } catch (err) {}
      }
    });

    /* 진입 URL 조건 (?sido=41&sigungu=…&type=nh&grade=A&q=… ) */
    function initFac() {
      var pSido = param("sido");
      var pSigungu = param("sigungu");
      var pType = param("type");
      var pGrade = param("grade");
      var pQ = param("q");
      if (pSido && (pSido === "all" || facSidoInfo(pSido))) {
        facState.sido = pSido;
      } else if (facSido && facSido.value && facSidoInfo(facSido.value)) {
        facState.sido = facSido.value;
      }
      if (pType && (pType === "all" || TYPE_LABEL[pType])) { facState.type = pType; }
      if (pGrade && (pGrade === "all" || pGrade === "none" || /^[A-E]$/.test(pGrade))) { facState.grade = pGrade; }
      if (pQ) { facState.q = pQ; }
      if (facSido) { facSido.value = facState.sido; }
      facFillSigungu();
      if (pSigungu && pSigungu !== "all") {
        var okSg = facSigungu && $all("option", facSigungu).some(function (o) { return o.value === pSigungu; });
        if (okSg) { facState.sigungu = pSigungu; facSigungu.value = pSigungu; }
      }
      if (facQuery && pQ) { facQuery.value = pQ; }
      syncChips();
      facLoad();
    }

    fetch(DATA_BASE + "index.json")
      .then(function (r) {
        if (!r.ok) { throw new Error("HTTP " + r.status); }
        return r.json();
      })
      .then(function (idx) {
        facIndex = idx;
        initFac();
      })
      .catch(function () {
        if (facScope) { facScope.textContent = "데이터를 불러오지 못했습니다"; }
        facList.innerHTML = "<div class=\"fac-loading\">기관 데이터를 불러오지 못했습니다. 잠시 후 새로고침해 주세요.</div>";
      });
  })();

  /* =========================================================
     14. 좌·우 날개 배너 — 이미지 슬롯(.wing-ad-img) 교체 지원
     주석 처리된 <img class="wing-ad-img"> 주석을 풀면 텍스트 카드를 숨기고
     이미지를 꽉 채워 보여 줍니다. 이미지가 없거나 깨지면 텍스트 카드로 폴백합니다.
     ========================================================= */
  $all(".wing-banner .wing-slot").forEach(function (slot) {
    var img = slot.querySelector(".wing-ad-img");
    if (!img) { return; }
    function useImage() { slot.classList.add("has-image"); }
    function useFallback() { slot.classList.remove("has-image"); img.remove(); }
    img.addEventListener("load", useImage);
    img.addEventListener("error", useFallback);
    if (img.complete) {
      if (img.naturalWidth > 0) { useImage(); } else { useFallback(); }
    }
  });
  /* =========================================================
     15. 장기요양등급 모의 계산기 (grade.html)
     · 항목 점수 → 「영역별 100점 득점 환산표」(장기요양등급판정기준에 관한 고시 제2조)는 그대로 적용
     · 8개 서비스 군 수형분석도는 단순화한 가중 추정 모형으로 대신함 (보호자 참고용)
     ========================================================= */
  (function initGrade() {
    var root = $("#gradeCalc");
    if (!root) { return; }

    var SEGS = {
      body: [{ v: 1, label: "완전자립" }, { v: 2, label: "부분도움" }, { v: 3, label: "완전도움" }],
      yesno: [{ v: 0, label: "아니오" }, { v: 1, label: "예" }],
      nurse: [{ v: 0, label: "없다" }, { v: 1, label: "있다" }],
      move: [{ v: 1, label: "없음" }, { v: 2, label: "불완전" }, { v: 3, label: "완전" }],
      joint: [{ v: 1, label: "제한없음" }, { v: 2, label: "한쪽 제한" }, { v: 3, label: "양쪽 제한" }]
    };

    var AREAS = [
      {
        key: "body", name: "신체기능", title: "① 신체기능 (기본적 일상생활 · ADL)",
        desc: "최근 한 달간 옷 입기·세수·식사·화장실 사용 등에서 다른 사람의 도움이 필요한 정도를 항목마다 고릅니다. (12항목 · 완전자립 1점 / 부분도움 2점 / 완전도움 3점)",
        seg: "body",
        items: [
          { id: "b01", name: "옷 벗고 입기" },
          { id: "b02", name: "세수하기" },
          { id: "b03", name: "양치질하기" },
          { id: "b04", name: "목욕하기" },
          { id: "b05", name: "식사하기" },
          { id: "b06", name: "체위변경하기" },
          { id: "b07", name: "일어나 앉기" },
          { id: "b08", name: "옮겨 앉기" },
          { id: "b09", name: "방 밖으로 나오기" },
          { id: "b10", name: "화장실 사용하기" },
          { id: "b11", name: "대변 조절하기" },
          { id: "b12", name: "소변 조절하기" }
        ]
      },
      {
        key: "cog", name: "인지기능", title: "② 인지기능",
        desc: "최근 한 달간 보인 증상 여부를 고릅니다. (7항목 · 예 1점 / 아니오 0점)",
        seg: "yesno",
        items: [
          { id: "c01", name: "단기 기억장애", hint: "방금 전에 들었던 이야기나 일을 잊는다" },
          { id: "c02", name: "날짜 불인지", hint: "오늘이 몇 월 며칠인지 모른다" },
          { id: "c03", name: "장소 불인지", hint: "자신이 있는 장소를 알지 못한다" },
          { id: "c04", name: "나이·생년월일 불인지", hint: "자신의 나이나 생년월일을 모른다" },
          { id: "c05", name: "지시 불인지", hint: "지시를 이해하지 못한다" },
          { id: "c06", name: "상황 판단력 감퇴", hint: "주어진 상황에 대한 판단력이 떨어져 있다" },
          { id: "c07", name: "의사소통·전달 장애", hint: "의사소통이나 전달에 장애가 있다" }
        ]
      },
      {
        key: "beh", name: "행동변화", title: "③ 행동변화",
        desc: "최근 한 달간 보인 행동변화 증상 여부를 고릅니다. (14항목 · 예 1점 / 아니오 0점)",
        seg: "yesno",
        items: [
          { id: "h01", name: "망상", hint: "남이 물건을 훔쳤다고 믿거나 자기를 해하려 한다고 잘못 믿는다" },
          { id: "h02", name: "환각·환청", hint: "헛것을 보거나 환청을 듣는다" },
          { id: "h03", name: "슬픈 상태·울기도 함", hint: "슬퍼 보이거나 기분이 처져 있으며 때로 울기도 한다" },
          { id: "h04", name: "불규칙수면·주야혼돈", hint: "밤에 자다 깨거나 낮에는 지나치게 자고 밤에는 잠을 이루지 못한다" },
          { id: "h05", name: "도움에 저항", hint: "주위 사람이 도와주려 할 때 도와주는 것에 저항한다" },
          { id: "h06", name: "서성거림·안절부절못함", hint: "한군데 가만히 있지 못하고 서성거리거나 안절부절못한다" },
          { id: "h07", name: "길을 잃음", hint: "길을 잃거나 헤맨 적이 있다. 외출하면 혼자 집·병원·시설로 들어오지 못한다" },
          { id: "h08", name: "폭언·위협행동", hint: "화를 내며 폭언이나 폭행 등 위협적인 행동을 보인다" },
          { id: "h09", name: "밖으로 나가려함", hint: "혼자서 밖으로 나가려고 해서 눈을 뗄 수가 없다" },
          { id: "h10", name: "물건 망가트리기", hint: "물건을 망가트리거나 부순다" },
          { id: "h11", name: "의미 없거나 부적절한 행동", hint: "의미없거나 부적절한 행동을 자주 보인다" },
          { id: "h12", name: "돈·물건 감추기", hint: "돈이나 물건을 장롱같이 찾기 어려운 곳에 감춘다" },
          { id: "h13", name: "부적절한 옷 입기", hint: "옷을 부적절하게 입는다" },
          { id: "h14", name: "대소변 불결행위", hint: "대소변을 벽이나 옷에 바르는 등 행위를 한다" }
        ]
      },
      {
        key: "nurse", name: "간호처치", title: "④ 간호처치",
        desc: "최근 2주간 증상 유무를 고릅니다. (9항목 · 있다 1점 / 없다 0점)",
        seg: "nurse",
        items: [
          { id: "n01", name: "기관지 절개관 간호" },
          { id: "n02", name: "흡인" },
          { id: "n03", name: "산소요법" },
          { id: "n04", name: "욕창간호" },
          { id: "n05", name: "경관 영양" },
          { id: "n06", name: "암성통증간호" },
          { id: "n07", name: "도뇨관리" },
          { id: "n08", name: "장루간호" },
          { id: "n09", name: "투석간호" }
        ]
      },
      {
        key: "rehab", name: "재활", title: "⑤ 재활",
        desc: "조사원 앞에서 직접 움직여 보게 한 뒤 표시하는 항목입니다. (운동장애 4부위 + 관절제한 6관절 · 10항목)",
        seg: "move",
        items: [
          { id: "r01", name: "우측 상지", seg: "move", group: "운동장애 정도 (사지 4부위 · 없음 1점 / 불완전 2점 / 완전 3점)" },
          { id: "r02", name: "좌측 상지", seg: "move" },
          { id: "r03", name: "우측 하지", seg: "move" },
          { id: "r04", name: "좌측 하지", seg: "move" },
          { id: "r05", name: "어깨관절", seg: "joint", group: "관절제한 정도 (관절 6부위 · 제한없음 1점 / 한쪽 제한 2점 / 양쪽 제한 3점)" },
          { id: "r06", name: "팔꿈치관절", seg: "joint" },
          { id: "r07", name: "손목 및 수지관절", seg: "joint" },
          { id: "r08", name: "고관절", seg: "joint" },
          { id: "r09", name: "무릎관절", seg: "joint" },
          { id: "r10", name: "발목관절", seg: "joint" }
        ]
      }
    ];

    /* 공식 「영역별 100점 득점 환산표」 — 고시 제2조 제2호 (원점수 → 100점 환산점수) */
    var CONV = {
      body: { min: 12, max: 36, vals: [0.00, 13.19, 22.24, 28.04, 32.38, 35.92, 38.96, 41.68, 44.18, 46.52, 48.76, 50.93, 53.06, 55.17, 57.30, 59.46, 61.71, 64.06, 66.59, 69.36, 72.50, 76.22, 81.02, 88.40, 100.00] },
      cog: { min: 0, max: 7, vals: [0.00, 19.71, 33.81, 44.61, 54.78, 65.71, 80.06, 100.00] },
      beh: { min: 0, max: 14, vals: [0.00, 15.58, 25.55, 32.10, 37.29, 41.80, 45.95, 49.94, 53.93, 58.08, 62.59, 67.80, 74.37, 84.01, 100.00] },
      nurse: { min: 0, max: 9, vals: [0.00, 19.84, 36.90, 47.84, 55.81, 62.53, 68.98, 76.11, 85.86, 100.00] },
      rehab: { min: 10, max: 30, vals: [0.00, 11.51, 19.43, 24.72, 28.93, 32.62, 36.06, 39.46, 42.96, 46.59, 50.72, 54.97, 59.20, 63.19, 66.93, 70.53, 74.16, 78.07, 82.75, 89.57, 100.00] }
    };
    /* 수형분석도를 단순화한 가중치 (최대 합 1.25 → 125점) */
    var WEIGHTS = { body: 0.90, cog: 0.10, beh: 0.03, nurse: 0.10, rehab: 0.12 };
    var BAND = 4;
    var MAX_SCORE = 125;

    var GRADES = {
      g1: { label: "1등급", desc: "일상생활에서 전적으로 다른 사람의 도움이 필요한 상태 (장기요양인정점수 95점 이상)", limit: 2512900, use: "재가급여와 시설급여를 모두 이용할 수 있습니다." },
      g2: { label: "2등급", desc: "일상생활에서 상당 부분 다른 사람의 도움이 필요한 상태 (75점 이상 95점 미만)", limit: 2331200, use: "재가급여와 시설급여를 모두 이용할 수 있습니다." },
      g3: { label: "3등급", desc: "일상생활에서 부분적으로 다른 사람의 도움이 필요한 상태 (60점 이상 75점 미만)", limit: 1528200, use: "재가급여를 이용할 수 있습니다. 시설급여는 등급판정위원회에서 필요하다고 인정한 경우 이용할 수 있습니다." },
      g4: { label: "4등급", desc: "일상생활에서 일정 부분 다른 사람의 도움이 필요한 상태 (51점 이상 60점 미만)", limit: 1409700, use: "재가급여를 이용할 수 있습니다. 시설급여는 등급판정위원회에서 필요하다고 인정한 경우 이용할 수 있습니다." },
      g5: { label: "5등급", desc: "치매(노인성 질병) 환자로서 장기요양인정점수 45점 이상 51점 미만", limit: 1208900, use: "재가급여를 이용할 수 있습니다. 5등급 방문요양은 인지활동형 방문요양·종일 방문요양 등 일부만 가능합니다." },
      cog: { label: "인지지원등급", long: true, desc: "치매(노인성 질병) 환자로서 장기요양인정점수 45점 미만", limit: 676320, use: "주·야간보호(치매전담실 포함), 가족휴가제 단기보호·종일 방문요양, 기타재가급여만 이용할 수 있습니다." },
      none: { label: "등급 외", none: true, desc: "장기요양인정점수 51점 미만으로, 치매 진단이 없으면 4등급 이상에 해당하지 않습니다.", limit: 0, use: "등급 판정을 받지 못하면 장기요양보험 급여(재가급여·복지용구)를 받을 수 없습니다." }
    };
    var COPAY = {
      g15: { rate: 0.15, pct: "15%", label: "일반 15%" },
      g9: { rate: 0.09, pct: "9%", label: "감경 40% (본인부담 9%)" },
      g6: { rate: 0.06, pct: "6%", label: "감경 60% (본인부담 6%)" },
      g0: { rate: 0, pct: "0%", label: "기초생활수급자 (본인부담 0%)" }
    };
    var GOODS_LIMIT = 1600000;

    /* ---------- 상태 ---------- */
    var meta = {};
    var state = {};
    AREAS.forEach(function (area) {
      area.items.forEach(function (it) {
        var segKey = it.seg || area.seg;
        var def = SEGS[segKey][0].v;
        meta[it.id] = { area: area.key, seg: segKey, def: def };
        state[it.id] = def;
      });
    });
    var opts = { dementia: "no", copay: "g15" };
    var revealed = false;

    /* ---------- DOM ---------- */
    var tabs = $all(".grade-tab", root);
    var panels = $all(".grade-panel", root);
    var tablist = $(".grade-tabs", root);
    var progressLabel = $("#gradeProgressLabel");
    var progressFill = $("#gradeProgressFill");
    var result = $("#gradeResult");
    var resTitle = $("#gradeResultTitle");
    var resBadge = $(".grade-verdict__badge", result);
    var resGrade = $("#gradeResGrade");
    var resBand = $("#gradeResBand");
    var resDesc = $("#gradeResDesc");
    var resNotes = $("#gradeResNotes");
    var resLimit = $("#gradeResLimit");
    var resLimitMeta = $("#gradeResLimitMeta");
    var resCopay = $("#gradeResCopay");
    var resCopayMeta = $("#gradeResCopayMeta");
    var resGoods = $("#gradeResGoods");
    var resGoodsMeta = $("#gradeResGoodsMeta");
    var resUse = $("#gradeResUse");
    var resDomains = $("#gradeResDomains");
    var calcBtn = $("#gradeCalcBtn");
    var resetBtn = $("#gradeResetBtn");
    var dementiaBox = $("#gradeDementia");
    var copayBox = $("#gradeCopay");

    function won(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "원"; }
    function copayAmount(amount, rate) { return Math.floor(amount * rate / 10) * 10; }

    /* ---------- 패널 그리기 ---------- */
    function segHtml(segKey, label) {
      var seg = SEGS[segKey];
      var btns = seg.map(function (o, i) {
        return '<button type="button" data-v="' + o.v + '"' + (i === 0 ? ' class="is-on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + o.label + '</button>';
      }).join("");
      return '<div class="seg seg--' + seg.length + '" role="group" aria-label="' + escAttr(label) + '">' + btns + '</div>';
    }

    function renderPanels() {
      AREAS.forEach(function (area) {
        var panel = $("#gradePanel-" + area.key, root);
        if (!panel) { return; }
        var html = '<div class="grade-panel__head"><h2 class="grade-panel__title">' + area.title + '</h2><p class="grade-panel__desc">' + area.desc + '</p></div><div class="grade-items">';
        var group = null;
        area.items.forEach(function (it) {
          if (it.group && it.group !== group) {
            group = it.group;
            html += '<h3 class="grade-group-title">' + group + '</h3>';
          }
          var segKey = it.seg || area.seg;
          html += '<div class="grade-item" data-item="' + it.id + '">' +
            '<div class="grade-item__label"><span class="grade-item__name">' + escAttr(it.name) + '</span>' +
            (it.hint ? '<span class="grade-item__hint">' + escAttr(it.hint) + '</span>' : '') +
            '</div>' + segHtml(segKey, it.name) + '</div>';
        });
        html += '</div>';
        panel.innerHTML = html;
      });
    }

    function syncItem(id) {
      var row = $('.grade-item[data-item="' + id + '"]', root);
      if (!row) { return; }
      var val = state[id];
      $all(".seg button", row).forEach(function (b) {
        var on = parseInt(b.getAttribute("data-v"), 10) === val;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      row.classList.toggle("is-marked", val !== meta[id].def);
    }

    function syncAllItems() {
      Object.keys(meta).forEach(syncItem);
    }

    function countArea(areaKey) {
      var n = 0;
      Object.keys(meta).forEach(function (id) {
        if (meta[id].area === areaKey && state[id] !== meta[id].def) { n += 1; }
      });
      return n;
    }

    function totalMarked() {
      var n = 0;
      Object.keys(meta).forEach(function (id) { if (state[id] !== meta[id].def) { n += 1; } });
      return n;
    }

    function updateCounts() {
      var total = Object.keys(meta).length;
      var m = totalMarked();
      if (progressLabel) { progressLabel.textContent = "표시된 항목 " + m + " / " + total; }
      if (progressFill) { progressFill.style.width = Math.round(m / total * 100) + "%"; }
      AREAS.forEach(function (area) {
        var badge = $('[data-area-count="' + area.key + '"]', root);
        if (!badge) { return; }
        var n = countArea(area.key);
        badge.textContent = String(n);
        badge.classList.toggle("is-zero", n === 0);
      });
    }

    /* ---------- 탭 ---------- */
    function activateTab(key) {
      tabs.forEach(function (t) {
        var on = t.getAttribute("data-area") === key;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.setAttribute("tabindex", on ? "0" : "-1");
      });
      panels.forEach(function (p) {
        p.hidden = p.getAttribute("data-area") !== key;
      });
    }

    tabs.forEach(function (tab) {
      on(tab, "click", function () { activateTab(tab.getAttribute("data-area")); });
    });
    on(tablist, "keydown", function (e) {
      var idx = tabs.indexOf(doc.activeElement);
      if (idx < 0) { return; }
      var next = -1;
      if (e.key === "ArrowRight") { next = (idx + 1) % tabs.length; }
      else if (e.key === "ArrowLeft") { next = (idx - 1 + tabs.length) % tabs.length; }
      else if (e.key === "Home") { next = 0; }
      else if (e.key === "End") { next = tabs.length - 1; }
      if (next < 0) { return; }
      e.preventDefault();
      activateTab(tabs[next].getAttribute("data-area"));
      tabs[next].focus();
    });

    /* ---------- 항목 선택 ---------- */
    on($("#gradePanels", root), "click", function (e) {
      var btn = e.target instanceof Element ? e.target.closest(".seg button") : null;
      if (!btn) { return; }
      var row = btn.closest(".grade-item");
      if (!row) { return; }
      var id = row.getAttribute("data-item");
      if (!meta[id]) { return; }
      state[id] = parseInt(btn.getAttribute("data-v"), 10);
      syncItem(id);
      updateCounts();
      if (revealed) { renderResult(); }
    });

    function bindSeg(box, key) {
      on(box, "click", function (e) {
        var btn = e.target instanceof Element ? e.target.closest("button[data-v]") : null;
        if (!btn) { return; }
        opts[key] = btn.getAttribute("data-v");
        $all("button[data-v]", box).forEach(function (b) {
          var onB = b === btn;
          b.classList.toggle("is-on", onB);
          b.setAttribute("aria-pressed", onB ? "true" : "false");
        });
        if (revealed) { renderResult(); }
      });
    }
    bindSeg(dementiaBox, "dementia");
    bindSeg(copayBox, "copay");

    /* ---------- 점수 계산 ---------- */
    function computeScore() {
      var raw = { body: 0, cog: 0, beh: 0, nurse: 0, rehab: 0 };
      Object.keys(meta).forEach(function (id) { raw[meta[id].area] += state[id]; });
      var conv = {};
      Object.keys(CONV).forEach(function (k) {
        var idx = raw[k] - CONV[k].min;
        if (idx < 0) { idx = 0; }
        if (idx >= CONV[k].vals.length) { idx = CONV[k].vals.length - 1; }
        conv[k] = CONV[k].vals[idx];
      });
      var score = 0;
      Object.keys(WEIGHTS).forEach(function (k) { score += conv[k] * WEIGHTS[k]; });
      return { raw: raw, conv: conv, score: score };
    }

    function gradeKeyAt(score, dementia) {
      if (score >= 95) { return "g1"; }
      if (score >= 75) { return "g2"; }
      if (score >= 60) { return "g3"; }
      if (score >= 51) { return "g4"; }
      if (score >= 45) { return dementia ? "g5" : "none"; }
      return dementia ? "cog" : "none";
    }

    var AREA_LABELS = { body: "신체기능", cog: "인지기능", beh: "행동변화", nurse: "간호처치", rehab: "재활" };

    function renderResult() {
      var marked = totalMarked();
      var calc = computeScore();
      var s1 = Math.round(calc.score * 10) / 10;
      var dementia = opts.dementia === "yes";
      var copay = COPAY[opts.copay] || COPAY.g15;
      var key = gradeKeyAt(s1, dementia);
      var g = GRADES[key];
      var low = Math.max(0, Math.round(s1 - BAND));
      var high = Math.min(MAX_SCORE, Math.round(s1 + BAND));
      if (low > high) { low = high; }

      resGrade.textContent = g.label;
      resBadge.classList.toggle("is-long", !!g.long);
      resBadge.classList.toggle("is-none", !!g.none);
      resBand.innerHTML = "예상 인정점수 대역 " + low + "~" + high + "점<small>중심 추정 " + s1.toFixed(1) + "점</small>";
      resDesc.textContent = g.desc;

      /* 안내 문구 */
      var notes = [];
      if (marked === 0) {
        notes.push('<div class="grade-note grade-note--warn"><span><b>아직 표시한 항목이 없습니다.</b> 처음 상태(모두 완전자립·증상 없음)로는 장기요양등급에 해당하지 않습니다. 도움이 필요한 항목을 선택하면 결과가 바로 바뀝니다.</span></div>');
      }
      var kLow = gradeKeyAt(low, dementia);
      var kHigh = gradeKeyAt(high, dementia);
      if (marked > 0 && kLow !== kHigh) {
        notes.push('<div class="grade-note grade-note--warn"><span><b>등급 경계에 걸쳐 있습니다.</b> 예상 점수 대역(' + low + '~' + high + '점)이 등급 경계를 넘어 <b>' +
          GRADES[kHigh].label + ' 또는 ' + GRADES[kLow].label + '</b>이 될 수 있습니다. 실제 판정은 공단 방문조사 결과에 따라 정해집니다.</span></div>');
      }
      if (dementia && s1 < 75) {
        var corr = s1 < 45 ? 45 : (s1 < 51 ? 51 : (s1 < 60 ? 60 : 75));
        var ck = gradeKeyAt(corr, true);
        notes.push('<div class="grade-note grade-note--info"><span><b>치매 보정 가능성.</b> 75점 미만이면서 치매 소견이 있고 일상생활 자립도(치매노인)가 불완전자립·부분의존·완전의존이면, 공단은 회귀모형 값이 0.5 이상일 때 한 단계 위 등급의 최저점수로 보정합니다. 보정 대상이 되면 예상 점수 <b>' +
          corr + '점 · ' + GRADES[ck].label + '</b>입니다. 회귀모형 값은 본 계산기로 판단할 수 없어 보정 전후 등급을 함께 안내합니다.</span></div>');
      }
      if (!dementia && s1 < 51 && marked > 0) {
        notes.push('<div class="grade-note grade-note--info"><span><b>치매 진단이 있다면?</b> 5등급(45점 이상 51점 미만)과 인지지원등급(45점 미만)은 노인성 질병에 해당하는 치매 환자만 받을 수 있습니다. 치매 진단이 있으면 위에서 <b>‘치매 진단 있음’</b>을 선택해 결과를 다시 확인해 보세요.</span></div>');
      }
      if (g.limit > 0 && s1 >= 60 && s1 < 95) {
        notes.push('<div class="grade-note"><span><b>주·야간보호를 많이 이용하는 경우</b> 월 15일 이상(1일 8시간 이상) 이용하면 ' + (s1 >= 75 ? '1·2등급은 월 한도액의 10%' : '3~5등급은 월 한도액의 20%') + ' 범위에서 한도를 추가 산정할 수 있습니다.</span></div>');
      }
      resNotes.innerHTML = notes.join("");

      /* 급여·본인부담금 */
      if (g.limit > 0) {
        resLimit.textContent = won(g.limit);
        resLimit.classList.remove("is-dash");
        resLimitMeta.textContent = "2026년 1.1. 기준 · 방문요양·방문목욕·방문간호·주·야간보호·단기보호 한도 (복지용구 제외)";
        var cAmt = copayAmount(g.limit, copay.rate);
        resCopay.textContent = won(cAmt);
        resCopay.classList.remove("is-dash");
        resCopayMeta.textContent = copay.rate === 0
          ? "기초생활수급자·의료급여수급권자 본인부담 0원"
          : copay.label + " 적용 — 월 한도액을 모두 사용할 때 " + copay.pct + " 기준";
        resGoods.textContent = "연 " + won(GOODS_LIMIT);
        resGoods.classList.remove("is-dash");
        resGoodsMeta.textContent = "본인부담 " + copay.pct + " 기준 최대 " + won(copayAmount(GOODS_LIMIT, copay.rate)) + " · 전동침대·휠체어·욕창예방매트리스 등";
        resUse.innerHTML = "<b>이용 가능 급여</b> — " + g.use + " 주·야간보호를 월 15일 이상(1일 8시간 이상) 이용하면 등급에 따라 한도액이 일부 증액되며, 월 한도액을 초과한 부분은 전액 본인부담입니다.";
      } else {
        resLimit.textContent = "—";
        resLimit.classList.add("is-dash");
        resLimitMeta.textContent = "등급 외에는 재가급여 월 한도액이 없습니다.";
        resCopay.textContent = "—";
        resCopay.classList.add("is-dash");
        resCopayMeta.textContent = "등급 판정을 받으면 위 한도와 본인부담률이 적용됩니다.";
        resGoods.textContent = "—";
        resGoods.classList.add("is-dash");
        resGoodsMeta.textContent = "등급 외에는 복지용구 급여를 받을 수 없습니다.";
        resUse.innerHTML = "<b>이용 가능 급여</b> — " + g.use;
      }

      /* 영역별 점수 */
      var rows = "";
      ["body", "cog", "beh", "nurse", "rehab"].forEach(function (k) {
        rows += "<tr><td>" + AREA_LABELS[k] + "</td><td class=\"num\">" + calc.raw[k] + "점</td><td class=\"num\">" +
          calc.conv[k].toFixed(2) + "점</td><td class=\"num\">× " + WEIGHTS[k].toFixed(2) + "</td></tr>";
      });
      resDomains.innerHTML = rows;
    }

    /* ---------- 결과 보기 / 다시 계산 ---------- */
    function revealResult() {
      if (!revealed) {
        revealed = true;
        result.hidden = false;
      }
      renderResult();
      if (typeof result.scrollIntoView === "function") {
        try { result.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }); } catch (err) {}
      }
      if (resTitle && typeof resTitle.focus === "function") {
        window.setTimeout(function () { try { resTitle.focus({ preventScroll: true }); } catch (err) {} }, reduceMotion ? 0 : 300);
      }
    }

    on(calcBtn, "click", revealResult);

    on(resetBtn, "click", function () {
      Object.keys(meta).forEach(function (id) { state[id] = meta[id].def; });
      opts.dementia = "no";
      opts.copay = "g15";
      syncAllItems();
      [dementiaBox, copayBox].forEach(function (box) {
        $all("button[data-v]", box).forEach(function (b, i) {
          b.classList.toggle("is-on", i === 0);
          b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
        });
      });
      updateCounts();
      revealed = false;
      result.hidden = true;
      activateTab("body");
      if (typeof root.scrollIntoView === "function") {
        try { root.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }); } catch (err) {}
      }
      if (tabs[0] && typeof tabs[0].focus === "function") {
        window.setTimeout(function () { try { tabs[0].focus({ preventScroll: true }); } catch (err) {} }, reduceMotion ? 0 : 300);
      }
    });

    renderPanels();
    updateCounts();
    activateTab("body");
  })();

})();
