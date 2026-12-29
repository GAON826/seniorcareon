/*!
 * 시니어케어온 v2 공통 크롬 스크립트 (모바일 메뉴 · 로그인 모달) — 2026-12-29
 * v2 프리뷰 index.html의 인라인 스크립트를 공용 파일로 옮긴 것입니다.
 * 서브페이지에는 #quickForm(빠른 검색)이 없어 그 블록은 실행되지 않습니다.
 */
(function () {
  /* ===== 상단 5대 메뉴 활성 상태 =====
     · jobs.html?cat=doctor → '계약의사·방문진료' 활성 (채용관 비활성)
     · 그 외 jobs.html·job-detail.html → '채용관' 활성 */
  function navKeyFromLocation() {
    var path = "";
    try { path = window.location.pathname.split("/").pop() || ""; } catch (e) { path = ""; }
    var cat = null;
    try { cat = new URLSearchParams(window.location.search).get("cat"); } catch (e) { cat = null; }
    if (path === "" || path === "index.html") return "";
    if (path === "jobs.html") return cat === "doctor" ? "doctor" : "jobs";
    if (path === "job-detail.html") return "jobs";
    if (path === "parttime.html") return "parttime";
    if (path === "transfer.html") return "transfer";
    if (path === "education.html") return "education";
    return "";
  }

  function setNav(key) {
    var links = document.querySelectorAll("#v2Header .nav a[data-nav], #v2Header .mobile-menu nav a[data-nav]");
    for (var i = 0; i < links.length; i++) {
      if (key && links[i].getAttribute("data-nav") === key) {
        links[i].setAttribute("aria-current", "page");
      } else {
        links[i].removeAttribute("aria-current");
      }
    }
  }
  window.SCOChrome = { setNav: setNav };

  var initialNavKey = navKeyFromLocation();
  if (initialNavKey) { setNav(initialNavKey); }

  /* 모바일 메뉴 토글 */
  var btn = document.getElementById("menuBtn");
  var menu = document.getElementById("mobileMenu");
  if (btn && menu) {
    btn.addEventListener("click", function () {
      var open = menu.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    });
  }

  /* 빠른 검색 폼 → 4개 축 페이지로 이동 */
  var form = document.getElementById("quickForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var svc = document.getElementById("qService").value;
      var sido = document.getElementById("qSido").value;
      var reg = encodeURIComponent(sido);
      var url = "";
      if (svc === "jobs") url = sido ? "jobs.html?region=" + reg : "jobs.html";
      else if (svc === "doctor") url = sido ? "jobs.html?cat=doctor&region=" + reg : "jobs.html?cat=doctor";
      else if (svc === "parttime") url = sido ? "parttime.html?region=" + reg : "parttime.html";
      else if (svc === "transfer") url = sido ? "transfer.html?region=" + reg : "transfer.html";
      else if (svc === "education") url = "education.html?kind=care" + (sido ? "&region=" + reg : "");
      try { window.location.href = new URL(url, document.baseURI).href; }
      catch (err) { window.location.href = url; }
    });
  }

  /* ===== 로그인 모달 (개인회원 / 기업회원) ===== */
  var loginModal = document.getElementById("loginModal");
  if (loginModal) {
    var loginLastFocus = null;

    var closeMobileMenu = function () {
      if (menu && menu.classList.contains("is-open")) {
        menu.classList.remove("is-open");
        if (btn) {
          btn.setAttribute("aria-expanded", "false");
          btn.setAttribute("aria-label", "메뉴 열기");
        }
      }
    };

    var showLoginMsg = function (panel, text) {
      var msg = panel ? panel.querySelector(".login-msg") : null;
      if (msg) { msg.textContent = text; msg.hidden = false; }
    };

    var setLoginTab = function (tabName) {
      var tabs = loginModal.querySelectorAll("[data-login-tab]");
      var panels = loginModal.querySelectorAll("[data-login-panel]");
      var i;
      for (i = 0; i < tabs.length; i++) {
        var on = tabs[i].getAttribute("data-login-tab") === tabName;
        tabs[i].setAttribute("aria-selected", on ? "true" : "false");
        tabs[i].tabIndex = on ? 0 : -1;
      }
      for (i = 0; i < panels.length; i++) {
        panels[i].hidden = panels[i].getAttribute("data-login-panel") !== tabName;
        if (panels[i].hidden) {
          var m = panels[i].querySelector(".login-msg");
          if (m) { m.hidden = true; m.textContent = ""; }
        }
      }
      loginModal.setAttribute("data-mode", tabName);
    };

    var openLogin = function (tabName, returnEl) {
      loginLastFocus = returnEl || document.activeElement;
      setLoginTab(tabName === "corp" ? "corp" : "personal");
      loginModal.classList.add("is-open");
      loginModal.setAttribute("aria-hidden", "false");
      document.body.classList.add("login-open");
      window.setTimeout(function () {
        var target = loginModal.querySelector(".login-panel:not([hidden]) input");
        if (target) target.focus();
      }, 40);
    };

    var closeLogin = function () {
      loginModal.classList.remove("is-open");
      loginModal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("login-open");
      if (loginLastFocus && typeof loginLastFocus.focus === "function") loginLastFocus.focus();
    };

    var loginOpeners = document.querySelectorAll("[data-login-open]");
    for (var oi = 0; oi < loginOpeners.length; oi++) {
      loginOpeners[oi].addEventListener("click", function () {
        var fromMobile = !!(this.closest && this.closest(".mobile-menu"));
        closeMobileMenu();
        openLogin(this.getAttribute("data-login-open"), fromMobile ? btn : this);
      });
    }

    var loginClosers = loginModal.querySelectorAll("[data-login-close]");
    for (var ci = 0; ci < loginClosers.length; ci++) {
      loginClosers[ci].addEventListener("click", closeLogin);
    }

    var loginTabs = loginModal.querySelectorAll("[data-login-tab]");
    for (var ti = 0; ti < loginTabs.length; ti++) {
      loginTabs[ti].addEventListener("click", function () {
        setLoginTab(this.getAttribute("data-login-tab"));
      });
      loginTabs[ti].addEventListener("keydown", function (e) {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        var next = this.getAttribute("data-login-tab") === "personal" ? "corp" : "personal";
        setLoginTab(next);
        var nextTab = loginModal.querySelector('[data-login-tab="' + next + '"]');
        if (nextTab) nextTab.focus();
      });
    }

    var loginNoteBtns = loginModal.querySelectorAll("[data-preview-note]");
    for (var ni = 0; ni < loginNoteBtns.length; ni++) {
      loginNoteBtns[ni].addEventListener("click", function () {
        var panel = this.closest ? this.closest(".login-panel") : null;
        showLoginMsg(panel, this.getAttribute("data-preview-note") + "은(는) 준비 중입니다. 오픈 후 제공됩니다.");
      });
    }

    var loginOwnerBtn = loginModal.querySelector("[data-close-to-owner]");
    if (loginOwnerBtn) {
      loginOwnerBtn.addEventListener("click", function () {
        closeLogin();
        var ownerSec = document.getElementById("owner");
        if (ownerSec && ownerSec.scrollIntoView) {
          ownerSec.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          window.location.href = "index.html#owner";
        }
      });
    }

    var loginForms = loginModal.querySelectorAll(".login-form");
    for (var fi = 0; fi < loginForms.length; fi++) {
      loginForms[fi].addEventListener("submit", function (e) {
        e.preventDefault();
        var panel = this.closest ? this.closest(".login-panel") : null;
        var inputs = this.querySelectorAll("input");
        var idVal = inputs[0] ? inputs[0].value.trim() : "";
        var pwVal = inputs[1] ? inputs[1].value : "";
        if (!idVal || !pwVal) {
          showLoginMsg(panel, "아이디와 비밀번호를 모두 입력해 주세요.");
          if (inputs[0] && inputs[1]) (!idVal ? inputs[0] : inputs[1]).focus();
          return;
        }
        showLoginMsg(panel, "로그인 기능은 준비 중입니다. 오픈 후 제공됩니다.");
      });
    }

    document.addEventListener("keydown", function (e) {
      if (!loginModal.classList.contains("is-open")) return;
      if (e.key === "Escape") { closeLogin(); return; }
      if (e.key === "Tab") {
        var nodes = loginModal.querySelectorAll("button, input, a[href], [tabindex]");
        var list = [];
        for (var i = 0; i < nodes.length; i++) {
          var el = nodes[i];
          if (!el.disabled && el.offsetParent !== null && el.getAttribute("tabindex") !== "-1") list.push(el);
        }
        if (!list.length) return;
        var first = list[0], last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }
})();
