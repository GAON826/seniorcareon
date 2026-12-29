/*!
 * 시니어케어온 — 채용 공고 상세 (job-detail.html?id=…)
 * 데이터: data/jobs.json (일반 공고 26건 + 프리미엄 [예시] 4건)
 */
(function () {
  "use strict";
  var root = document.getElementById("jobDetail");
  if (!root) { return; }

  var DATA_URL = "data/jobs.json";

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function param(name) {
    try { return new URLSearchParams(window.location.search).get(name); } catch (e) { return null; }
  }

  function badgesHtml(j) {
    var h = '<span class="jd-cat">' + esc(j.catLabel) + "</span>";
    if (j.premium) { h += '<span class="jd-prem"><img src="premium-medal.png" alt="" class="prem-medal-icon prem-medal-icon--sm" width="10" height="16"> 프리미엄</span>'; }
    else if (j.badge) { h += '<span class="jd-status jd-status--' + esc(j.badge.type) + '">' + esc(j.badge.text) + "</span>"; }
    h += '<span class="jd-example">[예시] 공고</span>';
    return h;
  }

  function deadlineValue(d) {
    var s = String(d || "").trim();
    return s.replace(/^마감\s*·\s*/, "") || s;
  }

  function relatedJobs(jobs, cur) {
    var rest = jobs.filter(function (x) { return x.id !== cur.id; });
    function score(x) {
      var s = 0;
      if (x.cat === cur.cat) { s += 4; }
      if (x.regionGroup === cur.regionGroup) { s += 2; }
      if (x.premium) { s += 1; }
      return s;
    }
    return rest.slice().sort(function (a, b) { return score(b) - score(a); }).slice(0, 5);
  }

  function relatedHtml(jobs, cur) {
    var list = relatedJobs(jobs, cur);
    var h = "";
    list.forEach(function (x) {
      h += '<li><a href="job-detail.html?id=' + encodeURIComponent(x.id) + '">' +
        '<span class="jd-r-top">' + (x.premium ? '<span class="jd-r-prem"><img src="premium-medal.png" alt="" class="prem-medal-icon prem-medal-icon--sm" width="10" height="16"> 프리미엄</span>' : "") +
        '<span class="jd-r-cat">' + esc(x.catLabel) + "</span></span>" +
        '<strong class="jd-r-title">' + esc(x.title) + "</strong>" +
        '<span class="jd-r-org">' + esc(x.org) + " · " + esc(x.region) + "</span>" +
        '<span class="jd-r-pay">' + esc(x.pay) + "</span>" +
        "</a></li>";
    });
    return h;
  }

  function inquiryButton(j, extraClass) {
    var detail = j.title + " 공고에 대해 문의드립니다.";
    return '<button type="button" class="btn btn--primary' + (extraClass ? " " + extraClass : "") + ' js-inquiry" data-subject="채용 공고 등록" data-detail="' +
      esc(detail) + '">지원 문의하기</button>';
  }

  function sectionHtml(sec, idx) {
    var items = (sec.items || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
    return '<section class="jd-sec" aria-labelledby="jdSec' + idx + '">' +
      '<h2 id="jdSec' + idx + '">' + esc(sec.title) + "</h2>" +
      '<ul class="jd-list">' + items + "</ul></section>";
  }

  function render(jobs, j) {
    document.title = j.title + " | 시니어케어온";
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute("content", j.title + " — " + j.org + " · " + j.region + " · " + j.pay + ". 시니어케어온 채용관 공고 상세([예시]).");
    }

    var metaHtml = "";
    if (!j.premium && j.meta && j.meta.length) {
      metaHtml = '<ul class="jd-meta">' + j.meta.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul>";
    }
    var tagsHtml = "";
    if (j.tags && j.tags.length) {
      tagsHtml = '<ul class="jd-tags" aria-label="핵심 태그">' + j.tags.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
    }

    var sections = (j.sections || []).slice();
    var hasApply = sections.some(function (s) { return /접수/.test(s.title || ""); });
    if (!hasApply) {
      sections.push({
        title: "접수 방법",
        items: ["아래 '지원 문의하기' 버튼으로 문의를 남겨 주세요. 담당자 확인 후 연락드립니다.", "이 공고는 화면 구성을 위한 [예시] 공고로 실제 접수·지원은 진행되지 않습니다."]
      });
    }

    var secsHtml = sections.map(sectionHtml).join("");
    var isDoctor = j.cat === "doctor";
    var listHref = isDoctor ? "jobs.html?cat=doctor" : "jobs.html";
    var back = '<a class="btn btn--outline" href="' + listHref + '">← 목록으로 돌아가기</a>';
    var inq = inquiryButton(j, "");
    var inqBlock = inquiryButton(j, "btn--block");

    var html = "" +
      '<div class="jd-hero' + (j.premium ? " jd-hero--premium" : "") + '">' +
        '<div class="jd-hero__main">' +
          '<div class="jd-badges">' + badgesHtml(j) + "</div>" +
          '<h1 class="jd-title">' + esc(j.title) + "</h1>" +
          '<p class="jd-org">' + esc(j.org) + " · " + esc(j.region) + "</p>" +
          metaHtml + tagsHtml +
        "</div>" +
        '<div class="jd-keybox" role="group" aria-label="핵심 정보">' +
          '<div class="jd-key"><span class="jd-key__k">급여</span><strong class="jd-key__v jd-key__v--pay">' + esc(j.pay) + "</strong>" + (j.paySub ? '<span class="jd-key__s">' + esc(j.paySub) + "</span>" : "") + "</div>" +
          '<div class="jd-key"><span class="jd-key__k">고용형태</span><strong class="jd-key__v">' + esc(j.emp) + "</strong></div>" +
          '<div class="jd-key"><span class="jd-key__k">마감일</span><strong class="jd-key__v">' + esc(deadlineValue(j.deadline)) + "</strong></div>" +
        "</div>" +
      "</div>" +
      '<div class="jd-layout">' +
        '<div class="jd-card">' +
          '<section class="jd-sec jd-summary" aria-label="공고 요약"><p>' + esc(j.summary) + "</p></section>" +
          secsHtml +
          '<div class="jd-actions">' + back + inq + "</div>" +
        "</div>" +
        '<aside class="jd-side">' +
          '<div class="jd-side-card">' +
            '<h2>' + (j.premium ? '<img src="premium-medal.png" alt="" class="prem-medal-icon prem-medal-icon--side" width="11" height="18"> 프리미엄 공고 문의' : "지원·문의") + "</h2>" +
            '<p class="jd-side-desc">' + (j.premium ? "유료 상단 노출 예시 공고입니다. 실제 입점 공고가 아니며, 입점·등록 문의는 버튼으로 남겨 주세요." : "이 공고는 [예시] 공고입니다. 실제 지원·문의 대상이 아닙니다.") + "</p>" +
            '<div class="jd-side-btns">' + inqBlock + '<a class="btn btn--outline btn--block" href="' + listHref + '">목록으로 돌아가기</a></div>' +
          "</div>" +
          '<div class="jd-side-card jd-related">' +
            '<h2>같은 직종·지역 다른 공고</h2>' +
            '<ul>' + relatedHtml(jobs, j) + "</ul>" +
          "</div>" +
        "</aside>" +
      "</div>";
    root.innerHTML = html;
    root.classList.add("is-ready");

    /* 계약의사·방문진료 공고이면 상단 메뉴와 브레드크럼을 그 메뉴로 맞춥니다 */
    if (isDoctor) {
      var crumbLink = document.querySelector(".crumb-bar a[href='jobs.html']");
      if (crumbLink) {
        crumbLink.setAttribute("href", "jobs.html?cat=doctor");
        crumbLink.textContent = "계약의사·방문진료";
      }
    }
    if (window.SCOChrome && window.SCOChrome.setNav) { window.SCOChrome.setNav(isDoctor ? "doctor" : "jobs"); }
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  function renderNotFound(id) {
    root.innerHTML = '<div class="jd-notfound">' +
      '<span class="jd-notfound__ico" aria-hidden="true">🔎</span>' +
      "<h1>공고를 찾을 수 없습니다.</h1>" +
      "<p>" + (id ? "요청하신 공고(<code>" + esc(id) + "</code>)가 없거나 닫혔습니다." : "공고 번호(id)가 없습니다.") + " 채용관에서 다시 확인해 주세요.</p>" +
      '<div class="jd-notfound__btns"><a class="btn btn--primary" href="jobs.html">채용관으로 돌아가기</a>' +
      '<a class="btn btn--outline" href="index.html">홈으로</a></div>' +
      "</div>";
  }

  fetch(DATA_URL)
    .then(function (r) { if (!r.ok) { throw new Error("HTTP " + r.status); } return r.json(); })
    .then(function (data) {
      var jobs = (data && data.jobs) || [];
      var id = param("id") || "";
      var job = null;
      for (var i = 0; i < jobs.length; i++) { if (jobs[i].id === id) { job = jobs[i]; break; } }
      if (!job) { renderNotFound(id); return; }
      render(jobs, job);
    })
    .catch(function () {
      root.innerHTML = '<div class="jd-notfound"><h1>공고 정보를 불러오지 못했습니다.</h1><p>잠시 후 새로고침하거나 채용관에서 다시 확인해 주세요.</p><div class="jd-notfound__btns"><a class="btn btn--primary" href="jobs.html">채용관으로 돌아가기</a></div></div>';
    });
})();
