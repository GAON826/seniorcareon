/*!
 * 시니어케어온 — 교육원 찾기 (education.html)
 * 데이터: data/education/index.json + {시도코드}.json + coords.json
 *   - 요양보호사 교육원 : 한국보건의료인국가시험원 「요양보호사교육원 현황」 + 보건복지부·지방자치단체 「전국요양보호사교육기관표준데이터」
 *   - 간호조무사 학원   : 한국보건의료인국가시험원 「간호조무사학원 현황」 + 한국간호교육평가원 「간호조무사 교육훈련기관 지정평가 결과 공개」
 * 행 형식: [기관명, 구분(0=요양보호사 교육원·1=간호조무사 학원), 시군구, 주소, 전화번호, 지정일/지정기간 시작, 지정기간 종료, 정원, 홈페이지, 시도명, 좌표[lat,lng,정밀도], 키]
 *   정밀도: 3=건물(번지) 일치, 2=도로명 중심, 1=동·읍·면 중심, 0=시군구 중심
 * 지도: Leaflet + OpenStreetMap(CARTO Positron) + MarkerCluster (API 키 없음)
 * app.js 와 styles.css 는 건드리지 않고 이 파일 + education.css 로만 동작합니다.
 */
(function () {
  "use strict";

  var doc = document;
  var grid = doc.getElementById("eduGrid");
  if (!grid) { return; }

  var DATA_BASE = "data/education/";
  var PAGE_SIZE = 20;
  var SRC_TEXT = "교육기관 정보 출처: 보건복지부·지방자치단체·한국보건의료인국가시험원 공개데이터";
  var KIND_LABEL = { 0: "요양보호사 교육원", 1: "간호조무사 학원" };
  var LEVEL_LABEL = { 3: "건물(번지) 일치", 2: "도로명 중심", 1: "동·읍·면 중심", 0: "시군구 중심" };
  var MAP_DEFAULT = [36.45, 127.8];
  var MAP_DEFAULT_ZOOM = 7;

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
  var elNear = doc.getElementById("eduNear");
  var elGeoMsg = doc.getElementById("eduGeoMsg");
  var elMapCount = doc.getElementById("eduMapCount");
  var elMapEl = doc.getElementById("eduMap");
  var elMapFallback = doc.getElementById("eduMapFallback");
  var kindChips = Array.prototype.slice.call(doc.querySelectorAll("#eduKindChips .pill"));

  var reduceMotion = false;
  try { reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) {}

  var index = null;
  var coordsData = null;
  var cache = {};
  var rows = [];
  var ready = false;
  var loadToken = 0;
  var DEFAULT_KIND = "care"; /* 기본 화면: 요양보호사 교육원 1,443곳 (v2 4대 메뉴와 동일) */
  var state = { kind: DEFAULT_KIND, sido: "all", sigungu: "all", q: "", page: 1, near: null };

  /* 지도 상태 */
  var map = null, cluster = null, mapReady = false, mapFailed = false;
  var markers = {};      /* key -> L.Marker */
  var rowsByKey = {};    /* key -> row */
  var activeKey = null;
  var userMarker = null;
  var iconCare = null, iconNurse = null;
  var mapEmptyEl = null;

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
        var cc = coordsData && coordsData.byCode ? coordsData.byCode[code] : null;
        for (var i = 0; i < list.length; i++) {
          var c = cc && cc[i];
          list[i][9] = d.name;
          list[i][10] = (c && isFinite(c[0]) && isFinite(c[1])) ? c : null;
          list[i][11] = code + "-" + i;
        }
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

  /* ---------- 거리 ---------- */
  function distKm(lat1, lng1, lat2, lng2) {
    var R = 6371;
    var dLat = (lat2 - lat1) * Math.PI / 180;
    var dLng = (lng2 - lng1) * Math.PI / 180;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
  function rowDist(r) {
    if (!state.near || !r[10]) { return null; }
    return distKm(state.near.lat, state.near.lng, r[10][0], r[10][1]);
  }
  function fmtDist(d) {
    if (d == null) { return ""; }
    if (d < 1) { return Math.max(10, Math.round(d * 1000 / 10) * 10) + "m"; }
    if (d < 10) { return d.toFixed(1) + "km"; }
    return Math.round(d) + "km";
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
    if (state.near) {
      out.sort(function (a, b) {
        var da = rowDist(a), db = rowDist(b);
        if (da == null && db == null) { return 0; }
        if (da == null) { return 1; }
        if (db == null) { return -1; }
        return da - db;
      });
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
    if (state.near) { parts.push("내 주변 가까운 순"); }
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
    var key = r[11] || "";
    var hasCoord = !!(r[10] && r[10].length >= 2);
    var dist = rowDist(r);
    var head = '<span class="edu-badge ' + (isCare ? "edu-badge--care" : "edu-badge--nurse") + '">' + esc(KIND_LABEL[kind] || "") + "</span>";
    if (!isCare && r[5] && r[6]) { head += '<span class="edu-tag">지정평가 지정</span>'; }
    if (dist != null) { head += '<span class="edu-dist">약 ' + esc(fmtDist(dist)) + "</span>"; }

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

    var slot = '<div class="edu-card-mapslot">' +
      '<button type="button" class="btn btn--ghost btn--sm js-inquiry" data-subject="교육원 제휴" data-detail="' + esc(detail) + '">과정 상담</button>' +
      (hasCoord ? '<button type="button" class="edu-maplink" data-mapkey="' + esc(key) + '"><span aria-hidden="true">📍</span> 지도에서 보기</button>' : "") +
      "</div>";

    return '<article class="edu-card" data-kind="' + (isCare ? "care" : "nurse") + '" data-key="' + esc(key) + '">' +
      '<div class="edu-head">' + head + "</div>" +
      "<h3>" + esc(r[0]) + "</h3>" +
      '<p class="edu-org">' + esc(orgParts.join(" ")) + "</p>" +
      '<ul class="edu-list">' + li + "</ul>" +
      '<p class="edu-src">' + esc(SRC_TEXT) + "</p>" +
      slot +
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

  /* =========================================================
     지도 (Leaflet + MarkerCluster)
     ========================================================= */
  function makeIcons() {
    if (iconCare || !window.L) { return; }
    iconCare = window.L.divIcon({
      className: "edu-pin-wrap",
      html: '<span class="edu-pin edu-pin--care"></span>',
      iconSize: [26, 28], iconAnchor: [13, 26], popupAnchor: [0, -24]
    });
    iconNurse = window.L.divIcon({
      className: "edu-pin-wrap",
      html: '<span class="edu-pin edu-pin--nurse"></span>',
      iconSize: [26, 28], iconAnchor: [13, 26], popupAnchor: [0, -24]
    });
  }

  function initMap() {
    if (mapReady) { return true; }
    if (mapFailed || !elMapEl || !window.L) {
      mapFailed = true;
      if (elMapFallback) { elMapFallback.hidden = false; }
      if (elMapEl) { elMapEl.style.display = "none"; }
      return false;
    }
    try {
      makeIcons();
      map = window.L.map(elMapEl, {
        center: MAP_DEFAULT, zoom: MAP_DEFAULT_ZOOM,
        scrollWheelZoom: false, zoomControl: true, attributionControl: true, tap: false
      });
      window.L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19, minZoom: 5,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
      }).addTo(map);
      if (window.L.markerClusterGroup) {
        cluster = window.L.markerClusterGroup({
          showCoverageOnHover: false, maxClusterRadius: 46, spiderfyOnMaxZoom: true,
          disableClusteringAtZoom: 16, chunkedLoading: true, removeOutsideVisibleBounds: true
        });
      } else {
        cluster = window.L.layerGroup();
      }
      map.addLayer(cluster);
      mapReady = true;
      try { window.__eduMap = map; window.__eduCluster = cluster; } catch (e) {}
      window.setTimeout(function () { try { map.invalidateSize(); } catch (e) {} }, 120);
      return true;
    } catch (e) {
      mapFailed = true;
      map = null;
      if (elMapFallback) { elMapFallback.hidden = false; }
      if (elMapEl) { elMapEl.style.display = "none"; }
      return false;
    }
  }

  function mapEmpty(show) {
    if (!elMapEl) { return; }
    if (!mapEmptyEl) {
      mapEmptyEl = doc.createElement("div");
      mapEmptyEl.className = "edu-mapempty";
      mapEmptyEl.textContent = "조건에 맞는 교육원이 없어 지도에 표시할 위치가 없습니다.";
      if (elMapEl.parentNode) { elMapEl.parentNode.appendChild(mapEmptyEl); }
      mapEmptyEl.hidden = true;
    }
    mapEmptyEl.hidden = !show;
  }

  function popupHtml(r) {
    var kind = r[1];
    var isCare = kind === 0;
    var lv = r[10] && r[10][2] != null ? r[10][2] : null;
    var h = '<div class="edu-pop">' +
      '<span class="edu-pop__kind ' + (isCare ? "edu-pop__kind--care" : "edu-pop__kind--nurse") + '">' + esc(KIND_LABEL[kind] || "") + "</span>" +
      '<span class="edu-pop__name">' + esc(r[0]) + "</span>" +
      '<span class="edu-pop__row"><span class="edu-pop__k">주소</span>' + esc(r[3] || (r[9] + " " + r[2])) + "</span>";
    if (r[4]) {
      h += '<span class="edu-pop__row"><span class="edu-pop__k">전화</span><a href="' + esc(telHref(r[4])) + '">' + esc(r[4]) + "</a></span>";
    } else {
      h += '<span class="edu-pop__row"><span class="edu-pop__k">전화</span>공공데이터에 미포함</span>';
    }
    if (isCare) {
      if (r[5]) { h += '<span class="edu-pop__row"><span class="edu-pop__k">지정일</span>' + esc(r[5]) + "</span>"; }
      if (r[7]) { h += '<span class="edu-pop__row"><span class="edu-pop__k">정원</span>' + esc(r[7]) + "명</span>"; }
    } else if (r[5] && r[6]) {
      h += '<span class="edu-pop__row"><span class="edu-pop__k">지정기간</span>' + esc(r[5]) + " ~ " + esc(r[6]) + "</span>";
    }
    if (lv != null && LEVEL_LABEL[lv]) {
      h += '<span class="edu-pop__lv">지도 위치: ' + esc(LEVEL_LABEL[lv]) + "</span>";
    }
    return h + "</div>";
  }

  function setActiveMarker(key) {
    if (activeKey && markers[activeKey] && markers[activeKey]._icon) {
      markers[activeKey]._icon.classList.remove("is-active");
    }
    activeKey = key;
    if (key && markers[key] && markers[key]._icon) {
      markers[key]._icon.classList.add("is-active");
    }
  }

  function markCards(key) {
    var cards = grid.querySelectorAll(".edu-card");
    for (var i = 0; i < cards.length; i++) {
      cards[i].classList.toggle("is-active", !!key && cards[i].getAttribute("data-key") === key);
    }
  }

  function placeUserMarker() {
    if (!mapReady || !state.near) { return; }
    if (userMarker) { try { map.removeLayer(userMarker); } catch (e) {} userMarker = null; }
    userMarker = window.L.circleMarker([state.near.lat, state.near.lng], {
      radius: 8, color: "#ffffff", weight: 2, fillColor: "#1d5bbf", fillOpacity: 1
    }).addTo(map);
    userMarker.bindTooltip("내 위치", { direction: "top", offset: [0, -6] });
  }

  function fitTo(bounds, count) {
    if (!mapReady || !count) { return; }
    if (state.near) {
      map.setView([state.near.lat, state.near.lng], 12);
      return;
    }
    if (count === 1) {
      map.setView(bounds.getCenter(), 15);
    } else {
      map.fitBounds(bounds, { padding: [28, 28], maxZoom: 13 });
    }
  }

  function updateMap(list, doFit) {
    if (!initMap()) {
      if (elMapCount) {
        var c0 = 0;
        for (var k = 0; k < list.length; k++) { if (list[k][10]) { c0++; } }
        elMapCount.textContent = fmtNum(c0);
      }
      return;
    }
    markers = {};
    rowsByKey = {};
    var arr = [];
    var bounds = window.L.latLngBounds([]);
    var coordCount = 0;
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      rowsByKey[r[11]] = r;
      var c = r[10];
      if (!c) { continue; }
      coordCount++;
      var m = window.L.marker([c[0], c[1]], { icon: r[1] === 0 ? iconCare : iconNurse, title: r[0], keyboard: false, riseOnHover: true });
      m.bindPopup(popupHtml(r), { maxWidth: 290, minWidth: 220, className: "edu-pop", autoPan: true });
      m.__key = r[11];
      m.on("click", (function (mk) {
        return function () {
          setActiveMarker(mk.__key);
          markCards(mk.__key);
        };
      })(m));
      markers[r[11]] = m;
      arr.push(m);
      bounds.extend([c[0], c[1]]);
    }
    try { cluster.clearLayers(); } catch (e) {}
    if (arr.length) {
      try { cluster.addLayers(arr); } catch (e) { for (var j = 0; j < arr.length; j++) { cluster.addLayer(arr[j]); } }
    }
    if (elMapCount) { elMapCount.textContent = fmtNum(coordCount); }
    mapEmpty(coordCount === 0);
    if (activeKey) { setActiveMarker(activeKey); }
    if (coordCount === 0) {
      if (doFit) { map.setView(MAP_DEFAULT, MAP_DEFAULT_ZOOM); }
      return;
    }
    if (doFit) { fitTo(bounds, coordCount); }
  }

  function focusKey(key, scroll) {
    var r = rowsByKey[key];
    if (!r) { return; }
    var m = markers[key];
    setActiveMarker(key);
    markCards(key);
    if (!mapReady) { return; }
    if (!r[10]) { return; }
    var latlng = [r[10][0], r[10][1]];
    if (state.near) { map.setView(latlng, 15); } else { map.setView(latlng, 16); }
    if (m) {
      window.setTimeout(function () {
        try {
          m.openPopup();
        } catch (e) {}
      }, 80);
    }
    if (scroll && elMapEl) {
      var col = elMapEl.parentNode;
      var rect = elMapEl.getBoundingClientRect();
      if (rect.top < 0 || rect.bottom > window.innerHeight) {
        try { (col || elMapEl).scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" }); } catch (e) {}
      }
    }
  }

  function setGeoMsg(msg) {
    if (!elGeoMsg) { return; }
    if (msg) {
      elGeoMsg.textContent = msg;
      elGeoMsg.hidden = false;
    } else {
      elGeoMsg.textContent = "";
      elGeoMsg.hidden = true;
    }
  }

  function resetNearButton() {
    if (!elNear) { return; }
    elNear.disabled = false;
    elNear.setAttribute("aria-pressed", "false");
    elNear.removeAttribute("title");
    elNear.innerHTML = '<span aria-hidden="true">📍</span> 내 주변(가까운 순)';
  }

  function clearNear() {
    state.near = null;
    if (userMarker && mapReady) { try { map.removeLayer(userMarker); } catch (e) {} }
    userMarker = null;
    resetNearButton();
    setGeoMsg("");
  }

  /* =========================================================
     목록 렌더링
     ========================================================= */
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
    activeKey = null;
    if (!list.length) {
      grid.innerHTML = "";
      if (elPager) { elPager.innerHTML = ""; }
      if (resetPage) { updateMap(list, true); }
      return;
    }
    var from = (state.page - 1) * PAGE_SIZE;
    var slice = list.slice(from, from + PAGE_SIZE);
    var html = "";
    for (var i = 0; i < slice.length; i++) { html += cardHtml(slice[i]); }
    grid.innerHTML = html;
    renderPager(totalPages);
    if (resetPage) { updateMap(list, true); }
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
    }, 220);
  });

  on(elReset, "click", function () {
    if (state.near) { clearNear(); }
    state = { kind: DEFAULT_KIND, sido: "all", sigungu: "all", q: "", page: 1, near: null };
    if (elSido) { elSido.value = "all"; }
    if (elQuery) { elQuery.value = ""; }
    fillSigunguSelect();
    syncChips();
    setGeoMsg("");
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

  /* 카드 클릭 → 지도 해당 마커로 이동 */
  on(grid, "click", function (e) {
    var t = e.target instanceof Element ? e.target : null;
    if (!t) { return; }
    if (t.closest("a")) { return; }
    if (t.closest(".js-inquiry")) { return; }
    var card = t.closest(".edu-card");
    if (!card) { return; }
    var key = card.getAttribute("data-key");
    if (!key) { return; }
    focusKey(key, true);
  });

  /* 📍 내 주변(가까운 순) */
  on(elNear, "click", function () {
    if (state.near) {
      clearNear();
      apply(true);
      return;
    }
    if (!navigator.geolocation) {
      setGeoMsg("이 브라우저에서는 위치 기능을 지원하지 않습니다.");
      return;
    }
    elNear.disabled = true;
    elNear.innerHTML = '<span aria-hidden="true">📍</span> 위치 확인 중…';
    setGeoMsg("");
    navigator.geolocation.getCurrentPosition(function (pos) {
      elNear.disabled = false;
      state.near = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      elNear.setAttribute("aria-pressed", "true");
      elNear.title = "다시 누르면 가까운 순 정렬을 해제합니다";
      elNear.innerHTML = '<span aria-hidden="true">📍</span> 내 주변 순위 · 해제';
      setGeoMsg("현재 위치에서 가까운 순서로 정렬했습니다. 거리는 직선거리 기준입니다.");
      apply(true);
      placeUserMarker();
      if (mapReady) { map.setView([state.near.lat, state.near.lng], 12); }
    }, function (err) {
      resetNearButton();
      var msg = "위치 정보를 가져오지 못했습니다. 기기의 위치 서비스가 켜져 있는지 확인해 주세요.";
      if (err && err.code === 1) {
        msg = "위치 권한이 거부되어 내 주변 정렬을 사용할 수 없습니다. 브라우저 주소창의 위치 권한을 허용한 뒤 다시 눌러 주세요.";
      } else if (err && err.code === 3) {
        msg = "위치 확인 시간이 초과되었습니다. 잠시 후 다시 시도해 주세요.";
      }
      setGeoMsg(msg);
    }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 });
  });

  function init() {
    fillSidoSelect();
    if (elStatTotal && index.counts) {
      elStatTotal.textContent = fmtNum(index.counts.total);
      if (elStatCare) { elStatCare.textContent = fmtNum(index.counts.care); }
      if (elStatNurse) { elStatNurse.textContent = fmtNum(index.counts.nurse); }
    }
    initMap();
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

  function loadCoords() {
    return fetch(DATA_BASE + "coords.json")
      .then(function (r) { if (!r.ok) { throw new Error("HTTP " + r.status); } return r.json(); })
      .catch(function () { return null; });
  }

  Promise.all([
    fetch(DATA_BASE + "index.json").then(function (r) {
      if (!r.ok) { throw new Error("HTTP " + r.status); }
      return r.json();
    }),
    loadCoords()
  ])
    .then(function (res) {
      index = res[0];
      coordsData = res[1];
      init();
    })
    .catch(function () {
      if (elScope) { elScope.textContent = "데이터를 불러오지 못했습니다"; }
      grid.innerHTML = '<div class="fac-loading">교육원 데이터를 불러오지 못했습니다. 잠시 후 새로고침해 주세요.</div>';
    });
})();
