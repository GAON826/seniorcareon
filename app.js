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
      return fetch(DATA_BASE + code + ".json", { cache: "force-cache" })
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

    fetch(DATA_BASE + "index.json", { cache: "force-cache" })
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
})();
