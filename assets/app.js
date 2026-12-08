/* 栖云小筑 · 交互
   夜读、检索、目录、竖排、进度。无依赖。 */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 夜读 / 日览 ---------- */
  var themeButtons = doc.querySelectorAll("[data-theme-toggle]");

  function syncThemeButtons() {
    var night = root.getAttribute("data-theme") === "night";
    themeButtons.forEach(function (btn) {
      btn.setAttribute("aria-pressed", night ? "true" : "false");
      btn.setAttribute("aria-label", night ? "切换至日览模式" : "切换至夜读模式");
      var label = btn.querySelector(".theme-label");
      if (label) label.textContent = night ? "日览" : "夜读";
    });
    var meta = doc.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", night ? "#121513" : "#f4efe4");
  }

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("qiyun-theme", theme);
    } catch (e) {
      /* 隐私模式下忽略 */
    }
    syncThemeButtons();
  }

  themeButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var night = root.getAttribute("data-theme") === "night";
      setTheme(night ? "light" : "night");
    });
  });
  syncThemeButtons();

  /* ---------- 提示 ---------- */
  var toastTimer;
  function showToast(message) {
    var toast = doc.querySelector(".toast");
    if (!toast) {
      toast = doc.createElement("div");
      toast.className = "toast";
      toast.setAttribute("role", "status");
      doc.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("show");
    }, 2200);
  }

  /* ---------- 渐显 ---------- */
  var revealItems = doc.querySelectorAll(".reveal");
  if (revealItems.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach(function (el) {
        el.classList.add("is-visible");
      });
    } else {
      revealItems.forEach(function (el) {
        el.classList.add("reveal-pending");
      });
      var revealer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
      );
      revealItems.forEach(function (el) {
        revealer.observe(el);
      });
    }
  }

  /* ---------- 文集检索 ---------- */
  var archive = doc.querySelector("[data-archive]");
  if (archive) {
    var items = Array.prototype.slice.call(archive.querySelectorAll(".archive-item"));
    var input = doc.querySelector("#archive-search");
    var chips = Array.prototype.slice.call(doc.querySelectorAll(".chip"));
    var countEl = doc.querySelector("#result-count");
    var emptyEl = doc.querySelector("#archive-empty");
    var activeCat = "全部";

    var cnNums = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
    function cnCount(n) {
      if (n <= 10) return cnNums[n];
      if (n < 20) return "十" + cnNums[n - 10];
      var tens = Math.floor(n / 10);
      var ones = n % 10;
      return cnNums[tens] + "十" + (ones ? cnNums[ones] : "");
    }

    function applyFilter() {
      var q = input ? input.value.trim().toLowerCase() : "";
      var shown = 0;
      items.forEach(function (item) {
        var cat = item.getAttribute("data-cat") || "";
        var haystack = (item.getAttribute("data-search") || item.textContent || "").toLowerCase();
        var catOK = activeCat === "全部" || cat === activeCat;
        var queryOK = !q || haystack.indexOf(q) !== -1;
        var visible = catOK && queryOK;
        item.hidden = !visible;
        if (visible) shown += 1;
      });
      if (countEl) countEl.textContent = "共" + cnCount(shown) + "篇";
      if (emptyEl) emptyEl.hidden = shown !== 0;
      archive.classList.toggle("is-empty", shown === 0);
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        activeCat = chip.getAttribute("data-cat") || "全部";
        chips.forEach(function (c) {
          c.setAttribute("aria-pressed", c === chip ? "true" : "false");
        });
        applyFilter();
      });
    });

    var params = new URLSearchParams(window.location.search);
    var initialCat = params.get("cat");
    if (initialCat) {
      var match = chips.filter(function (c) {
        return c.getAttribute("data-cat") === initialCat;
      })[0];
      if (match) {
        activeCat = initialCat;
        chips.forEach(function (c) {
          c.setAttribute("aria-pressed", c === match ? "true" : "false");
        });
      }
    }

    if (input) {
      input.addEventListener("input", applyFilter);
      input.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
          input.value = "";
          applyFilter();
          input.blur();
        }
      });
      doc.addEventListener("keydown", function (e) {
        if (e.key === "/" && doc.activeElement !== input && !/INPUT|TEXTAREA/.test(doc.activeElement.tagName)) {
          e.preventDefault();
          input.focus();
        }
      });
    }
    applyFilter();
  }

  /* ---------- 文章目录 ---------- */
  var prose = doc.querySelector(".prose");
  var tocList = doc.querySelector(".toc ol");
  if (prose && tocList) {
    var headings = Array.prototype.slice.call(prose.querySelectorAll("h2"));
    if (!headings.length) {
      var toc = doc.querySelector(".toc");
      if (toc) toc.hidden = true;
    } else {
      headings.forEach(function (h, i) {
        if (!h.id) h.id = "section-" + (i + 1);
        var li = doc.createElement("li");
        var a = doc.createElement("a");
        a.href = "#" + h.id;
        a.textContent = h.textContent;
        li.appendChild(a);
        tocList.appendChild(li);
      });

      if ("IntersectionObserver" in window) {
        var tocLinks = Array.prototype.slice.call(tocList.querySelectorAll("a"));
        var setActive = function (id) {
          tocLinks.forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("href") === "#" + id);
          });
        };
        var headingObserver = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) setActive(entry.target.id);
            });
          },
          { rootMargin: "-8% 0px -72% 0px", threshold: 0 }
        );
        headings.forEach(function (h) {
          headingObserver.observe(h);
        });
        if (headings[0]) setActive(headings[0].id);
      }
    }
  }

  /* ---------- 阅读进度 ---------- */
  var progressBar = doc.querySelector("#progress-bar");
  if (progressBar) {
    var ticking = false;
    var updateProgress = function () {
      var max = doc.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? window.scrollY / max : 0;
      var pct = Math.min(100, Math.max(0, ratio * 100));
      progressBar.style.width = pct.toFixed(2) + "%";
      ticking = false;
    };
    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          window.requestAnimationFrame(updateProgress);
          ticking = true;
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", updateProgress, { passive: true });
    updateProgress();
  }

  /* ---------- 竖排 / 横排 ---------- */
  var verticalBtn = doc.querySelector("[data-vertical-toggle]");
  if (verticalBtn) {
    var verticalLabel = verticalBtn.querySelector("[data-vertical-label]");
    var applyVertical = function (on) {
      doc.body.classList.toggle("is-vertical", on);
      verticalBtn.setAttribute("aria-pressed", on ? "true" : "false");
      if (verticalLabel) verticalLabel.textContent = on ? "横排" : "竖排";
      try {
        localStorage.setItem("qiyun-vertical", on ? "1" : "0");
      } catch (e) {
        /* ignore */
      }
      if (on && prose) window.scrollTo({ top: Math.max(0, prose.getBoundingClientRect().top + window.scrollY - 90), behavior: "smooth" });
    };
    var storedVertical = null;
    try {
      storedVertical = localStorage.getItem("qiyun-vertical");
    } catch (e) {
      /* ignore */
    }
    if (storedVertical === "1") applyVertical(true);
    verticalBtn.addEventListener("click", function () {
      applyVertical(!doc.body.classList.contains("is-vertical"));
    });
  }

  /* ---------- 复制链接 ---------- */
  var copyBtn = doc.querySelector("[data-copy-link]");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var url = window.location.href;
      var done = function () {
        showToast("链接已抄录");
      };
      var fail = function () {
        showToast("未能抄录，请从地址栏复制");
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, fail);
      } else {
        var ta = doc.createElement("textarea");
        ta.value = url;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        doc.body.appendChild(ta);
        ta.select();
        try {
          doc.execCommand("copy");
          done();
        } catch (e) {
          fail();
        }
        doc.body.removeChild(ta);
      }
    });
  }
})();
