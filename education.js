/*!
 * 시니어케어온 — 교육원 찾기 (education.html)
 * 데이터: data/education/index.json + {시도코드}.json
 *   - 요양보호사 교육원 : 한국보건의료인국가시험원 「요양보호사교육원 현황」 + 보건복지부·지방자치단체 「전국요양보호사교육기관표준데이터」
 *   - 간호조무사 학원   : 한국보건의료인국가시험원 「간호조무사학원 현황」 + 한국간호교육평가원 「간호조무사 교육훈련기관 지정평가 결과 공개」
 * 행 형식: [기관명, 구분(0=요양보호사 교육원·1=간호조무사 학원), 시군구, 주소, 전화번호, 지정일/지정기간 시작, 지정기간 종료, 정원, 홈페이지, (로드 시 붙는) 시도명]
 * app.js 와 styles.css 는 건드리지 않고 이 파일 + education.css 로만 동작합니다.
 */
(function () {
  "use strict";

  var doc = document;
  var grid = doc.getElementById("eduGrid");
  if (!grid) { return; }

  var DATA_BASE = "data/education/";
  var PAGE_SIZE = 20;
  var SRC_TEXT = "교육기관 정보 출처: 보건복지부·지방자치단체·한국보건의료인국가시험원 공공데이터";
  var KIND_LABEL = { 0: "요양보호사 교육원", 1: "간호조무사 학원" };

  var elSido = doc.getElementById("eduSido");
  var elSigungu = doc.getElementById("eduSigungu");
  var elQuery = doc.getElementById("eduQuery");
  var elReset = doc.getElementById("eduReset");
  var elCount = doc.getElementById("eduCount");
  var elScope = doc.getElementById("eduScope");
  var elEmpty = doc.getElementById("eduEmpty");
  var elPager = doc.getElementById("eduPager");
  var elStatTotal = doc.getElementById("eduStatTotal");
  var elStatCare = doc.getElementById("eduStatCare");
  var elStatNurse = doc.getElementById("eduStatNurse");
  var kindChips = Array.prototype.slice.call(doc.querySelectorAll("#eduKindChips .pill"));

  var reduceMotion = false;
  try { reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) {}

  var index = null;
  var cache = {};
  var rows = [];
  var ready = false;
  var loadToken = 0;
  var DEFAULT_KIND = "care"; /* 기본 화면: 요양보호사 교육원 1,443곳 (v2 4대 메뉴와 동일) */
  var state = { kind: DEFAULT_KIND, sido: "all", sigungu: "all", q: "", page: 1 };

  function param(name) {
    try { return new URLSearchParams(window.location.search).get(name); } catch (e) { return null; }
  }
  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function fmtNum(n) {
    try { return Number(n).toLocaleString("ko-KR"); } catch (e) { return String(n); }
  }
  function norm(s) { return String(s || "").toLowerCase().replace(/\s+/g, ""); }
  function on(el, ev, fn) { if (el) { el.addEventListener(ev, fn); } }

  function sidoInfo(code) {
    if (!index) { return null; }
    for (var i = 0; i < index.regions.length; i++) {
      if (index.regions[i].code === code) { return index.regions[i]; }
    }
    return null;
  }
  function sidoCodeFromParam(v) {
    if (!index || !v || v === "all") { return null; }
    for (var i = 0; i < index.regions.length; i++) {
      var r = index.regions[i];
      if (r.code === v || r.name === v) { return r.code; }
    }
    return null;
  }

  function fillSidoSelect() {
    if (!elSido) { return; }
    elSido.innerHTML = "";
    var optAll = doc.createElement("option");
    optAll.value = "all";
    optAll.textContent = "전체 지역";
    elSido.appendChild(optAll);
    index.regions.forEach(function (r) {
      var o = doc.createElement("option");
      o.value = r.code;
      o.textContent = r.name + " (" + fmtNum(r.count) + "곳)";
      elSido.appendChild(o);
    });
  }

  function fillSigunguSelect() {
    if (!elSigungu) { return; }
    elSigungu.innerHTML = "";
    var optAll = doc.createElement("option");
    optAll.value = "all";
    optAll.textContent = "전체 시·군·구";
    elSigungu.appendChild(optAll);
    if (state.sido === "all") {
      elSigungu.disabled = true;
      return;
    }
    var info = sidoInfo(state.sido);
    if (!info) { elSigungu.disabled = true; return; }
    elSigungu.disabled = false;
    (info.districts || []).forEach(function (d) {
      var o = doc.createElement("option");
      o.value = d.name;
      o.textContent = d.name + " (" + fmtNum(d.count) + ")";
      elSigungu.appendChild(o);
    });
  }

  function loadCode(code) {
    if (cache[code]) { return cache[code]; }
    cache[code] = fetch(DATA_BASE + code + ".json")
      .then(function (r) {
        if (!r.ok) { throw new Error("HTTP " + r.status); }
        return r.json();
      })
      .then(function (d) {
        var list = d.rows || [];
        for (var i = 0; i < list.length; i++) { list[i][9] = d.name; }
        return list;
      })
      .catch(function (err) {
        delete cache[code];
        throw err;
      });
    return cache[code];
  }

  function setLoading(msg) {
    if (elScope) { elScope.textContent = "불러오는 중…"; }
    if (elCount) { elCount.textContent = "-"; }
    if (elPager) { elPager.innerHTML = ""; }
    if (elEmpty) { elEmpty.hidden = true; }
    grid.innerHTML = '<div class="fac-loading">' + esc(msg) + "</div>";
  }

  function load() {
    var token = ++loadToken;
    var p;
    if (state.sido === "all") {
      setLoading("전국 17개 시·도의 교육원 정보를 불러오는 중입니다…");
      p = Promise.all(index.regions.map(function (r) { return loadCode(r.code); }))
        .then(function (lists) {
          var out = [];
          lists.forEach(function (l) { out = out.concat(l); });
          return out;
        });
    } else {
      setLoading("교육원 정보를 불러오는 중입니다…");
      p = loadCode(state.sido);
    }
    p.then(function (list) {
      if (token !== loadToken) { return; }
      rows = list;
      ready = true;
      apply(true);
    }).catch(function () {
      if (token !== loadToken) { return; }
      ready = false;
      rows = [];
      if (elCount) { elCount.textContent = "0"; }
      if (elScope) { elScope.textContent = "데이터를 불러오지 못했습니다"; }
      grid.innerHTML = '<div class="fac-loading">교육원 데이터를 불러오지 못했습니다. 잠시 후 새로고침해 주세요.</div>';
      if (elPager) { elPager.innerHTML = ""; }
    });
  }

  function filtered() {
    var q = (state.q || "").trim().toLowerCase();
    var tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    var out = [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (state.kind === "care" && r[1] !== 0) { continue; }
      if (state.kind === "nurse" && r[1] !== 1) { continue; }
      if (state.sigungu !== "all" && r[2] !== state.sigungu) { continue; }
      if (tokens.length) {
        var hay = norm(r[0] + " " + r[3] + " " + r[2] + " " + r[9]);
        var ok = true;
        for (var t = 0; t < tokens.length; t++) {
          if (hay.indexOf(norm(tokens[t])) === -1) { ok = false; break; }
        }
        if (!ok) { continue; }
      }
      out.push(r);
    }
    return out;
  }

  function scopeText() {
    var parts = [];
    parts.push(state.kind === "all" ? "전체 과정" : KIND_LABEL[state.kind === "care" ? 0 : 1]);
    if (state.sido === "all") {
      parts.push("전국");
    } else {
      var info = sidoInfo(state.sido);
      parts.push((info ? info.name : "") + (state.sigungu !== "all" ? " " + state.sigungu : ""));
    }
    if ((state.q || "").trim()) { parts.push("'" + state.q.trim() + "' 검색"); }
    return "· " + parts.join(" · ");
  }

  function telHref(tel) {
    return "tel:" + String(tel || "").replace(/[^0-9+]/g, "");
  }
  function prettyUrl(u) {
    return String(u || "").replace(/^https?:\/\//i, "").replace(/\/$/, "");
  }

  function cardHtml(r) {
    var kind = r[1];
    var isCare = kind === 0;
    var head = '<span class="edu-badge ' + (isCare ? "edu-badge--care" : "edu-badge--nurse") + '">' + esc(KIND_LABEL[kind] || "") + "</span>";
    if (!isCare && r[5] && r[6]) { head += '<span class="edu-tag">지정평가 지정</span>'; }

    var orgParts = [];
    if (r[9]) { orgParts.push(r[9]); }
    if (r[2]) { orgParts.push(r[2]); }

    var li = "";
    li += "<li><span class=\"edu-k\">주소</span>" + esc(r[3] || (orgParts.join(" "))) + "</li>";
    if (r[4]) {
      li += "<li><span class=\"edu-k\">전화</span><a href=\"" + esc(telHref(r[4])) + "\">" + esc(r[4]) + "</a></li>";
    }
    if (isCare) {
      if (r[5]) { li += "<li><span class=\"edu-k\">지정일</span>" + esc(r[5]) + "</li>"; }
      if (r[7]) { li += "<li><span class=\"edu-k\">강좌 정원</span>" + esc(r[7]) + "명</li>"; }
    } else {
      if (r[5] && r[6]) {
        li += "<li><span class=\"edu-k\">지정기간</span>" + esc(r[5]) + " ~ " + esc(r[6]) + "</li>";
      }
    }
    if (r[8]) {
      var href = /^https?:\/\//i.test(r[8]) ? r[8] : "http://" + r[8];
      li += "<li><span class=\"edu-k\">홈페이지</span><a href=\"" + esc(href) + "\" target=\"_blank\" rel=\"noopener noreferrer\">" + esc(prettyUrl(r[8])) + "</a></li>";
    }

    var detail = r[0] + (orgParts.length ? " (" + orgParts.join(" ") + ")" : "") + " 과정 상담을 문의드립니다.";

    return '<article class="edu-card" data-kind="' + (isCare ? "care" : "nurse") + '">' +
      '<div class="edu-head">' + head + "</div>" +
      "<h3>" + esc(r[0]) + "</h3>" +
      '<p class="edu-org">' + esc(orgParts.join(" ")) + "</p>" +
      '<ul class="edu-list">' + li + "</ul>" +
      '<p class="edu-src">' + esc(SRC_TEXT) + "</p>" +
      '<button type="button" class="btn btn--ghost btn--sm js-inquiry" data-subject="교육원 제휴" data-detail="' + esc(detail) + '">과정 상담</button>' +
      "</article>";
  }

  function renderPager(totalPages) {
    if (!elPager) { return; }
    if (totalPages <= 1) { elPager.innerHTML = ""; return; }
    var cur = state.page;
    var start = Math.max(1, cur - 2);
    var end = Math.min(totalPages, start + 4);
    start = Math.max(1, end - 4);
    var html = "";
    html += '<button type="button" data-page="' + (cur - 1) + '"' + (cur === 1 ? " disabled" : "") + ' aria-label="이전 페이지">‹ 이전</button>';
    for (var p = start; p <= end; p++) {
      html += '<button type="button" data-page="' + p + '"' + (p === cur ? ' class="is-current" aria-current="page"' : "") + ">" + p + "</button>";
    }
    html += '<button type="button" data-page="' + (cur + 1) + '"' + (cur === totalPages ? " disabled" : "") + ' aria-label="다음 페이지">다음 ›</button>';
    html += '<span class="fac-pager__info">' + fmtNum(cur) + " / " + fmtNum(totalPages) + " 페이지</span>";
    elPager.innerHTML = html;
  }

  function syncChips() {
    kindChips.forEach(function (chip) {
      var onChip = chip.getAttribute("data-kind") === state.kind;
      chip.classList.toggle("is-active", onChip);
      chip.setAttribute("aria-pressed", onChip ? "true" : "false");
    });
  }

  function apply(resetPage) {
    if (!ready) { return; }
    var list = filtered();
    var totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (resetPage) { state.page = 1; }
    if (state.page > totalPages) { state.page = totalPages; }
    if (elCount) { elCount.textContent = fmtNum(list.length); }
    if (elScope) { elScope.textContent = scopeText(); }
    if (elEmpty) { elEmpty.hidden = list.length !== 0; }
    syncChips();
    if (!list.length) {
      grid.innerHTML = "";
      if (elPager) { elPager.innerHTML = ""; }
      return;
    }
    var from = (state.page - 1) * PAGE_SIZE;
    var slice = list.slice(from, from + PAGE_SIZE);
    var html = "";
    for (var i = 0; i < slice.length; i++) { html += cardHtml(slice[i]); }
    grid.innerHTML = html;
    renderPager(totalPages);
  }

  kindChips.forEach(function (chip) {
    on(chip, "click", function () {
      state.kind = chip.getAttribute("data-kind") || "all";
      apply(true);
    });
  });

  on(elSido, "change", function () {
    state.sido = elSido.value || "all";
    state.sigungu = "all";
    fillSigunguSelect();
    load();
  });

  on(elSigungu, "change", function () {
    state.sigungu = elSigungu.value || "all";
    apply(true);
  });

  var qTimer = null;
  on(elQuery, "input", function () {
    if (qTimer) { window.clearTimeout(qTimer); }
    qTimer = window.setTimeout(function () {
      state.q = elQuery.value;
      apply(true);
    }, 140);
  });

  on(elReset, "click", function () {
    state = { kind: DEFAULT_KIND, sido: "all", sigungu: "all", q: "", page: 1 };
    if (elSido) { elSido.value = "all"; }
    if (elQuery) { elQuery.value = ""; }
    fillSigunguSelect();
    syncChips();
    load();
  });

  on(elPager, "click", function (e) {
    var target = e.target instanceof Element ? e.target.closest("button[data-page]") : null;
    if (!target || target.disabled) { return; }
    var p = parseInt(target.getAttribute("data-page"), 10);
    if (!p || p < 1) { return; }
    state.page = p;
    apply(false);
    if (grid && typeof grid.scrollIntoView === "function") {
      try { grid.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }); } catch (err) {}
    }
  });

  function init() {
    fillSidoSelect();
    if (elStatTotal && index.counts) {
      elStatTotal.textContent = fmtNum(index.counts.total);
      if (elStatCare) { elStatCare.textContent = fmtNum(index.counts.care); }
      if (elStatNurse) { elStatNurse.textContent = fmtNum(index.counts.nurse); }
    }
    /* 진입 URL 조건 (?kind=care&sido=41&sigungu=성남시 분당구&q=…) */
    var pKind = param("kind");
    var pSido = param("sido") || param("region");
    var pSigungu = param("sigungu");
    var pQ = param("q");
    if (pKind === "care" || pKind === "nurse" || pKind === "all") { state.kind = pKind; }
    var code = sidoCodeFromParam(pSido);
    if (code) { state.sido = code; }
    if (elSido) { elSido.value = state.sido; }
    fillSigunguSelect();
    if (pSigungu && pSigungu !== "all") {
      var info = sidoInfo(state.sido);
      var ok = false;
      if (info) {
        (info.districts || []).forEach(function (d) { if (d.name === pSigungu) { ok = true; } });
      }
      if (ok) { state.sigungu = pSigungu; if (elSigungu) { elSigungu.value = pSigungu; } }
    }
    if (pQ) { state.q = pQ; if (elQuery) { elQuery.value = pQ; } }
    syncChips();
    load();
  }

  fetch(DATA_BASE + "index.json")
    .then(function (r) {
      if (!r.ok) { throw new Error("HTTP " + r.status); }
      return r.json();
    })
    .then(function (idx) {
      index = idx;
      init();
    })
    .catch(function () {
      if (elScope) { elScope.textContent = "데이터를 불러오지 못했습니다"; }
      grid.innerHTML = '<div class="fac-loading">교육원 데이터를 불러오지 못했습니다. 잠시 후 새로고침해 주세요.</div>';
    });
})();
