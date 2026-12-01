/* =====================================================================
   宝宝记录 · 界面与交互
   单页应用：hash 路由 + 集中渲染 + 弹层/对话框/Toast
   视觉与结构严格对照 Stitch 原稿 5 屏
   ===================================================================== */
(function () {
  "use strict";

  var Store = window.Store;
  var U = window.U;
  Store.load();

  var $ = function (sel, root) {
    return (root || document).querySelector(sel);
  };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pad2(n) {
    return n < 10 ? "0" + n : "" + n;
  }

  /* ---------------- 图标 ---------------- */
  var ICONS = {
    settings:
      '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34h.08a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v.08a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.55 1Z"/>',
    user: '<circle cx="12" cy="8" r="3.7"/><path d="M4.6 20.4a7.4 7.4 0 0 1 14.8 0"/>',
    book:
      '<path d="M7 3.6h11.4v16.8H7A2.4 2.4 0 0 1 4.6 18V6A2.4 2.4 0 0 1 7 3.6Z"/><path d="M7 3.6v16.8"/><path d="M10.4 8.2h5M10.4 12h5"/>',
    diaper:
      '<path d="M4.8 6.4h14.4l-1.2 7.6a5.4 5.4 0 0 1-5.4 4.4h-1.2a5.4 5.4 0 0 1-5.4-4.4L4.8 6.4Z"/><path d="M4.8 9.8h14.4"/>',
    bottle:
      '<path d="M9.4 6.3h5.2v2.9l1 1.7v6.3a3.4 3.4 0 0 1-3.4 3.4h-.4a3.4 3.4 0 0 1-3.4-3.4v-6.3l1-1.7V6.3Z"/><path d="M10.6 6.3V4.4a1.4 1.4 0 0 1 2.8 0v1.9"/><path d="M9.4 13h5.2"/>',
    moon: '<path d="M20.4 14.3A8.5 8.5 0 0 1 9.7 3.6 8.5 8.5 0 1 0 20.4 14.3Z"/>',
    drop: '<path d="M12 3.4c3.3 3.5 5 6.1 5 8.6a5 5 0 0 1-10 0c0-2.5 1.7-5.1 5-8.6Z"/>',
    pill: '<path d="M10.4 3.9a4 4 0 0 1 5.7 5.6l-6.6 6.6a4 4 0 0 1-5.7-5.6l6.6-6.6Z"/><path d="M8.1 8.1l5.8 5.8"/>',
    spray:
      '<path d="M8.4 9.2h5.6v10.2a1.2 1.2 0 0 1-1.2 1.2H9.6a1.2 1.2 0 0 1-1.2-1.2V9.2Z"/><path d="M10.4 9.2V6.4h2.6v2.8"/><path d="M15.8 7.4h2.4M16.2 10.4h2.6M15.8 13.4h2.2"/>',
    temp:
      '<path d="M12 4.2a2.2 2.2 0 0 1 2.2 2.2v7.4a3.6 3.6 0 1 1-4.4 0V6.4A2.2 2.2 0 0 1 12 4.2Z"/><path d="M12 17.4v-4.6"/>',
    plus: '<path d="M12 5.2v13.6M5.2 12h13.6"/>',
    play: '<path d="M8.4 5.6v12.8L19 12 8.4 5.6Z"/>',
    pause:
      '<rect x="7.2" y="5" width="3.4" height="14" rx="1.4" fill="currentColor" stroke="none"/><rect x="13.4" y="5" width="3.4" height="14" rx="1.4" fill="currentColor" stroke="none"/>',
    stop: '<rect x="6.6" y="6.6" width="10.8" height="10.8" rx="2.6"/>',
    right: '<path d="M9.2 5.2 16 12l-6.8 6.8"/>',
    left: '<path d="M14.8 5.2 8 12l6.8 6.8"/>',
    down: '<path d="M6.4 9.4 12 15l5.6-5.6"/>',
    arrow: '<path d="M4.4 12h14.2M13 6.4l5.6 5.6-5.6 5.6"/>',
    more: '<circle cx="5.2" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="18.8" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
    edit: '<path d="M4.2 19.8h4.3L20 8.3a2.1 2.1 0 0 0-3-3L5.6 16.8l-1.4 3Z"/><path d="M15.6 6.7l3 3"/>',
    trash: '<path d="M4.2 6.8h15.6M9.4 6.8V4.6h5.2v2.2M6.4 6.8l.9 13h9.4l.9-13"/>',
    close: '<path d="M6.2 6.2 17.8 17.8M17.8 6.2 6.2 17.8"/>',
    check: '<path d="M4.8 12.4 9.6 17.2 19.2 6.8"/>',
    calendar:
      '<rect x="3.6" y="5" width="16.8" height="15.6" rx="3.2"/><path d="M8 3.2v3.6M16 3.2v3.6M3.6 10.2h16.8"/>',
    clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.2V12l3.1 2"/>',
    info: '<circle cx="12" cy="12" r="8.4"/><path d="M12 11.2v4.6M12 8.2h.01"/>',
    download: '<path d="M12 3.8v10.4M7.4 10.2 12 14.8l4.6-4.6"/><path d="M4.4 18.6h15.2"/>',
    upload: '<path d="M12 14.6V4.2M7.4 8.6 12 4l4.6 4.6"/><path d="M4.4 18.6h15.2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.4v2.2M12 19.4v2.2M4.2 12H2M22 12h-2.2M5.9 5.9 4.4 4.4M19.6 19.6l-1.5-1.5M18.1 5.9l1.5-1.5M4.4 19.6l1.5-1.5"/>',
    warn: '<path d="M12 4.2 21 19.4H3L12 4.2Z"/><path d="M12 9.6v4M12 16.4h.01"/>',
    spark: '<path d="M12 3.6 13.9 9l5.5 1.9-5.5 1.9L12 18.4l-1.9-5.6L4.6 10.9 10.1 9 12 3.6Z"/>'
  };
  function icon(name, cls) {
    return (
      '<svg class="ic ' +
      (cls || "") +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONS[name] || "") +
      "</svg>"
    );
  }

  /* ---------------- 运行状态 ---------------- */
  var route = "home";
  var ui = {
    diaperFilter: "all",
    calMonth: null,
    calDay: null,
    showYesterday: false
  };
  var scrollMem = {};
  var timers = { toast: 0, clock: 0 };
  var storageError = null;

  function todayKey() {
    return U.dayKey(Date.now());
  }

  /* ---------------- Toast ---------------- */
  function toast(text, opts) {
    opts = opts || {};
    var root = $("#layers");
    var old = $("#toast");
    if (old) old.parentNode.removeChild(old);
    var el = document.createElement("div");
    el.id = "toast";
    el.className = "toast";
    el.innerHTML =
      '<i class="toast-dot"></i><span class="toast-text">' +
      text +
      '</span>' +
      (opts.undo ? '<button class="toast-action" id="toast-undo">撤销</button>' : "");
    root.appendChild(el);
    setTimeout(function () {
      el.classList.add("show");
    }, 16);
    var close = function () {
      el.classList.remove("show");
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 260);
    };
    if (opts.undo) {
      var b = $("#toast-undo", el);
      b.addEventListener("click", function () {
        opts.undo();
        close();
      });
    }
    clearTimeout(timers.toast);
    timers.toast = setTimeout(close, opts.duration || (opts.undo ? 6000 : 3200));
  }

  /* ---------------- 弹层 ---------------- */
  function openLayer(inner, opts) {
    opts = opts || {};
    var root = $("#layers");
    var layer = document.createElement("div");
    layer.className = "layer";
    layer.innerHTML = '<div class="backdrop"></div>' + inner;
    root.appendChild(layer);
    setTimeout(function () {
      layer.classList.add("in");
    }, 16);
    var closes = [];
    var close = function (val) {
      layer.classList.remove("in");
      setTimeout(function () {
        if (layer.parentNode) layer.parentNode.removeChild(layer);
      }, 320);
      document.removeEventListener("keydown", onKey);
      closes.forEach(function (fn) {
        fn(val);
      });
    };
    function onKey(e) {
      if (e.key === "Escape") close();
    }
    document.addEventListener("keydown", onKey);
    var bd = $(".backdrop", layer);
    if (opts.dismissable !== false) {
      bd.addEventListener("click", function () {
        close();
      });
    }
    return { el: layer, close: close, onClose: function (fn) { closes.push(fn); } };
  }

  function confirmDialog(opts) {
    var actions = (opts.actions || [])
      .map(function (a, i) {
        return (
          '<button class="btn ' +
          (a.danger ? "btn-danger" : a.primary ? "btn-primary" : "btn-soft") +
          '" data-i="' +
          i +
          '">' +
          esc(a.label) +
          "</button>"
        );
      })
      .join("");
    var layer = openLayer(
      '<div class="dialog-wrap"><div class="dialog"><h3>' +
        esc(opts.title || "") +
        "</h3>" +
        (opts.text ? "<p>" + esc(opts.text) + "</p>" : "") +
        '<div class="dialog-actions">' +
        actions +
        "</div></div></div>",
      { dismissable: opts.cancelable !== false }
    );
    $$("[data-i]", layer.el).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var a = opts.actions[+btn.getAttribute("data-i")];
        layer.close();
        if (a && a.fn) setTimeout(a.fn, 120);
      });
    });
    return layer;
  }

  /* ---------------- 时间选择弹层 ---------------- */
  function confirmDelete(layer, label, onYes) {
    confirmDialog({
      title: "删除这条记录？",
      text: label + "删除后无法恢复。",
      actions: [
        {
          label: "删除",
          danger: true,
          fn: function () {
            layer.close();
            onYes();
          }
        },
        { label: "取消" }
      ]
    });
  }

  /* ---------------- 时间轮盘选择器 ---------------- */
  var WHEEL_ITEM = 44;

  function buildWheel(el, items, selectedIndex, onChange) {
    var html = "";
    items.forEach(function (label, i) {
      html += '<div class="wheel-item" data-i="' + i + '">' + esc(label) + "</div>";
    });
    el.innerHTML = html;
    el.scrollTop = Math.max(0, selectedIndex) * WHEEL_ITEM;
    var nodes = $$(".wheel-item", el);
    var timer = 0;
    function sync() {
      var idx = Math.round(el.scrollTop / WHEEL_ITEM);
      idx = Math.max(0, Math.min(items.length - 1, idx));
      nodes.forEach(function (it, i) {
        it.classList.toggle("active", i === idx);
      });
      onChange(idx);
    }
    el.addEventListener("scroll", function () {
      clearTimeout(timer);
      timer = setTimeout(sync, 70);
    });
    sync();
    return {
      set: function (idx) {
        el.scrollTop = idx * WHEEL_ITEM;
        nodes.forEach(function (it, i) {
          it.classList.toggle("active", i === idx);
        });
        onChange(idx);
      }
    };
  }

  function openTimeSheet(opts) {
    var base = new Date(opts.ts || Date.now());
    var day = new Date(base.getFullYear(), base.getMonth(), base.getDate());
    var hour = base.getHours();
    var minute = base.getMinutes();

    var hours = [];
    for (var i = 0; i < 24; i++) hours.push(pad2(i));
    var minutes = [];
    for (var j = 0; j < 60; j++) minutes.push(pad2(j));

    var layer = openLayer(
      '<div class="sheet wheel-sheet" role="dialog" aria-modal="true">' +
        '<div class="sheet-grip"></div>' +
        '<div class="sheet-head"><div class="sheet-title">' +
        esc(opts.title || "选择时间") +
        '</div><button class="sheet-cancel" data-x>取消</button></div>' +
        '<div class="wheel-date">' +
        '<button class="wheel-arrow" data-dprev aria-label="前一天">' + icon("left") + "</button>" +
        '<div class="wheel-day" id="w-day"></div>' +
        '<button class="wheel-arrow" data-dnext aria-label="后一天">' + icon("right") + "</button>" +
        "</div>" +
        '<div class="wheel-quick" id="w-quick">' +
        '<button data-day="0">今天</button>' +
        '<button data-day="-1">昨天</button>' +
        '<button data-day="-2">前天</button>' +
        "</div>" +
        '<div class="wheel-wrap">' +
        '<div class="wheel-band"></div>' +
        '<div class="wheel" data-wheel="h"></div>' +
        '<span class="wheel-sep">:</span>' +
        '<div class="wheel" data-wheel="m"></div>' +
        "</div>" +
        '<div class="sheet-foot"><button class="btn btn-primary btn-block btn-lg" data-ok>确定</button></div>' +
        "</div>"
    );

    var dayEl = $("#w-day", layer.el);
    var hEl = $('[data-wheel="h"]', layer.el);
    var mEl = $('[data-wheel="m"]', layer.el);

    function paintDay() {
      var t = day.getTime();
      var isToday = U.dayKey(t) === U.dayKey(Date.now());
      dayEl.innerHTML =
        (day.getMonth() + 1) + " 月 " + day.getDate() + " 日" +
        '<small>' + U.weekday(t) + (isToday ? " · 今天" : "") + "</small>";
      $$("[data-day]", layer.el).forEach(function (b) {
        var off = parseInt(b.getAttribute("data-day"), 10);
        b.classList.toggle("on", U.dayKey(U.addDays(Date.now(), off)) === U.dayKey(t));
      });
    }

    var hWheel = buildWheel(hEl, hours, hour, function (idx) { hour = idx; });
    var mWheel = buildWheel(mEl, minutes, minute, function (idx) { minute = idx; });

    paintDay();

    $("[data-dprev]", layer.el).onclick = function () {
      day = new Date(day.getFullYear(), day.getMonth(), day.getDate() - 1);
      paintDay();
    };
    $("[data-dnext]", layer.el).onclick = function () {
      day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
      paintDay();
    };
    $$("[data-day]", layer.el).forEach(function (b) {
      b.onclick = function () {
        var off = parseInt(b.getAttribute("data-day"), 10);
        var d = new Date(U.addDays(Date.now(), off));
        day = new Date(d.getFullYear(), d.getMonth(), d.getDate());
        paintDay();
      };
    });

    $("[data-x]", layer.el).onclick = function () { layer.close(); };
    $("[data-ok]", layer.el).onclick = function () {
      var ts = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, minute, 0, 0).getTime();
      layer.close();
      setTimeout(function () {
        if (opts.onPick) opts.onPick(ts);
      }, 120);
    };
    return layer;
  }

  /* ---------------- 日期轮盘（出生日期等） ---------------- */
  function openDateSheet(opts) {
    var base = new Date(opts.value || Date.now());
    var year = base.getFullYear();
    var month = base.getMonth() + 1;
    var day = base.getDate();
    var nowY = new Date().getFullYear();
    var years = [];
    for (var y = nowY - 6; y <= nowY; y++) years.push(y);

    var layer = openLayer(
      '<div class="sheet wheel-sheet" role="dialog" aria-modal="true">' +
        '<div class="sheet-grip"></div>' +
        '<div class="sheet-head"><div class="sheet-title">' +
        esc(opts.title || "选择日期") +
        '</div><button class="sheet-cancel" data-x>取消</button></div>' +
        '<div class="wheel-day" id="d-caption"></div>' +
        '<div class="wheel-wrap wheel-date-mode">' +
        '<div class="wheel-band"></div>' +
        '<div class="wheel" data-wheel="y"></div>' +
        '<div class="wheel" data-wheel="m"></div>' +
        '<div class="wheel" data-wheel="d"></div>' +
        "</div>" +
        '<div class="sheet-foot"><button class="btn btn-primary btn-block btn-lg" data-ok>确定</button></div>' +
        "</div>"
    );

    var yEl = $('[data-wheel="y"]', layer.el);
    var mEl = $('[data-wheel="m"]', layer.el);
    var dEl = $('[data-wheel="d"]', layer.el);
    var caption = $("#d-caption", layer.el);
    var monthItems = [];
    for (var mi = 1; mi <= 12; mi++) monthItems.push(mi);
    var inited = false;

    function daysInMonth(y, m) {
      return new Date(y, m, 0).getDate();
    }
    function paintCaption() {
      var ts = new Date(year, month - 1, day).getTime();
      caption.innerHTML = year + " 年 " + month + " 月 " + day + " 日<small>" + U.weekday(ts) + "</small>";
    }
    function rebuildDays() {
      var max = daysInMonth(year, month);
      if (day > max) day = max;
      var items = [];
      for (var i = 1; i <= max; i++) items.push(i);
      buildWheel(dEl, items, day - 1, function (idx) {
        day = idx + 1;
        if (inited) paintCaption();
      });
      paintCaption();
    }

    buildWheel(yEl, years, years.indexOf(year), function (idx) {
      year = years[idx];
      if (inited) rebuildDays();
    });
    buildWheel(mEl, monthItems, month - 1, function (idx) {
      month = idx + 1;
      if (inited) rebuildDays();
    });
    rebuildDays();
    inited = true;

    $("[data-x]", layer.el).onclick = function () { layer.close(); };
    $("[data-ok]", layer.el).onclick = function () {
      var ts = new Date(year, month - 1, day, 0, 0, 0, 0).getTime();
      layer.close();
      setTimeout(function () {
        if (opts.onPick) opts.onPick(ts);
      }, 120);
    };
    return layer;
  }

  function fmtYMD(ts) {
    var d = new Date(ts);
    return d.getFullYear() + " 年 " + (d.getMonth() + 1) + " 月 " + d.getDate() + " 日";
  }

  /* ---------------- 路由 ---------------- */
  function parseHash() {
    var h = location.hash.replace(/^#\/?/, "");
    if (!h) return "home";
    return h.split("!")[0].split("?")[0] || "home";
  }
  var navStack = [];
  function go(path) {
    if (parseHash() === path) return;
    navStack.push(route);
    location.hash = "#/" + path;
  }
  function back() {
    var prev = navStack.pop();
    if (prev && prev !== route) location.hash = "#/" + prev;
    else location.hash = "#/home";
  }
  window.addEventListener("hashchange", function () {
    route = parseHash();
    render({ reset: true });
  });

  /* ---------------- 渲染入口 ---------------- */
  function render(opts) {
    opts = opts || {};
    var view = $("#view");
    scrollMem[route] = view.scrollTop;
    if (feedObserver) {
      feedObserver.disconnect();
      feedObserver = null;
    }
    renderBar();
    if (route === "diaper") view.innerHTML = screenDiaper();
    else if (route === "supp") view.innerHTML = screenSupp();
    else if (route === "calendar") view.innerHTML = screenCalendar();
    else if (route === "settings") view.innerHTML = screenSettings();
    else view.innerHTML = screenHome();
    if (route === "diaper") initDiaperFeed();
    renderTabs();
    view.scrollTop = opts.reset ? 0 : scrollMem[route] || 0;
    bindScreen();
  }

  function renderBar() {
    var bar = $("#appbar");
    var isMain = route === "home" || route === "diaper" || route === "supp";
    var titles = { home: "宝宝记录", diaper: "尿布记录", supp: "补充记录", calendar: "日历", settings: "设置" };
    var left = "";
    if (!isMain) {
      left = '<button class="icon-btn" data-back aria-label="返回">' + icon("left") + "</button>";
    }
    var right = "";
    if (isMain) {
      right =
        '<button class="icon-btn" data-go="settings" aria-label="设置">' +
        icon("settings") +
        "</button>" +
        '<button class="avatar" data-go="settings" aria-label="宝宝档案">' +
        icon("user") +
        "</button>";
    } else if (route === "calendar") {
      right = '<button class="icon-btn" data-today aria-label="回到今天">' + icon("clock") + "</button>";
    }
    bar.innerHTML =
      '<div class="appbar-inner">' +
      left +
      '<div class="appbar-title">' +
      esc(titles[route] || "宝宝记录") +
      "</div>" +
      '<div class="appbar-actions">' +
      right +
      "</div></div>";
  }

  function renderTabs() {
    var tabs = $("#tabbar");
    if (route === "settings" || route === "calendar") {
      tabs.classList.add("hidden");
      return;
    }
    tabs.classList.remove("hidden");
    var items = [
      { key: "home", label: "记录", ic: "book" },
      { key: "diaper", label: "尿布", ic: "diaper" },
      { key: "supp", label: "补充", ic: "plus" }
    ];
    tabs.innerHTML = items
      .map(function (it) {
        return (
          '<button class="tab ' +
          (route === it.key ? "active" : "") +
          '" data-go="' +
          it.key +
          '">' +
          icon(it.ic) +
          "<span>" +
          it.label +
          "</span></button>"
        );
      })
      .join("");
  }

  /* =====================================================================
     首页
     ===================================================================== */
  function screenHome() {
    var S = Store.state;
    var key = todayKey();
    var st = Store.dayStats(key);
    var now = Date.now();
    var birth = S.baby.birth ? U.fromDayKey(S.baby.birth) : null;
    var dayIndex = birth ? Math.floor((U.startOfDay(now) - birth.getTime()) / 86400000) + 1 : null;
    var fullMoon = dayIndex != null ? 30 - dayIndex : null;
    var tm = st.tempLast;
    var tmSt = tm ? Store.tempStatus(tm.value) : null;

    var html = '<div class="page">';

    /* 顶部：昵称 / 日龄 / 体温 / 时钟 */
    html +=
      '<section class="hero">' +
      "<div>" +
      '<button class="baby-name" data-baby>' +
      esc(S.baby.name || "宝宝") +
      icon("edit") +
      "</button>" +
      '<div class="baby-meta">' +
      (dayIndex != null && dayIndex > 0 ? '<span class="pill-soft">出生第 ' + dayIndex + " 天</span>" : "") +
      '<button class="temp-chip' +
      (tmSt && tmSt.key !== "ok" ? " warn" : "") +
      '" data-temp>' +
      icon("temp") +
      "<span>" +
      (tm ? "体温 " + Number(tm.value).toFixed(1) + "℃" : "体温 未记录") +
      "</span>" +
      (tmSt ? '<em class="temp-badge ' + tmSt.key + '">' + tmSt.label + "</em>" : "") +
      (tm ? '<small>' + U.fmtHM(tm.t) + "</small>" : "") +
      "</button>" +
      "</div>" +
      "</div>" +
      '<div class="clock"><div class="clock-time" id="clock">' +
      U.fmtHM(now) +
      '</div><div class="clock-sub">' +
      U.periodLabel(now) +
      " · " +
      U.weekday(now) +
      "</div></div>" +
      "</section>";

    /* 历史日历入口 */
    var monthMap = Store.monthActivity(new Date().getFullYear(), new Date().getMonth());
    var marked = Object.keys(monthMap).length;
    html +=
      '<button class="card cal-teaser" data-go="calendar">' +
      '<span class="cal-ico">' + icon("calendar") + "</span>" +
      '<span class="cal-body"><span class="cal-title">历史日历' +
      (marked > 0 ? '<span class="pill-soft warm">已记录 ' + marked + " 天</span>" : "") +
      "</span>" +
      '<span class="cal-sub">' +
      U.fmtMonthDay(now) +
      (marked > 0
        ? fullMoon != null && fullMoon > 0
          ? " · 满月倒计时 " + fullMoon + " 天"
          : " · 查看每日记录"
        : " · 还没有记录，先去记一笔") +
      "</span></span>" +
      '<span class="cal-go">查看' + icon("right") + "</span>" +
      "</button>";

    html += eventCard("feed");
    html += eventCard("sleep");

    /* 今日汇总 */
    html +=
      '<div class="section-head"><h2 class="section-title">今日汇总</h2><span class="section-note">统计重置于 00:00</span></div>';
    html += '<div class="tiles">';
    html += tile("feed", "喂奶", st.feedCount, st.feedCount ? "共 " + U.fmtDur(st.feedMs) : "还没有记录", null);
    html += tile("sleep", "睡眠", st.sleepCount, st.sleepCount ? "共 " + U.fmtDur(st.sleepMs) : "还没有记录", null);
    html += tile(
      "diaper",
      "尿布",
      st.diaperCount,
      st.diaperCount ? st.peeCount + " 次小便 · " + st.pooCount + " 次大便" : "还没有记录",
      "diaper"
    );
    html += tile(
      "supp",
      "补充",
      st.suppCount,
      st.suppLast ? st.suppLast.name + " 已服用" : "还没有记录",
      "supp"
    );
    html += "</div>";

    /* 今日时间线 */
    var events = Store.dayEvents(key).slice(0, 5);
    html +=
      '<div class="section-head"><h2 class="section-title">今日时间线</h2>' +
      (events.length ? '<button class="link-btn" data-go="calendar">查看全部' + icon("arrow") + "</button>" : "") +
      "</div>";
    if (!events.length) {
      html +=
        '<div class="card empty"><strong>今天还没有记录</strong>点上面的按钮就能开始，2 步完成一次记录</div>';
    } else {
      html += '<ol class="timeline">';
      events.forEach(function (ev) {
        html += timelineItem(ev);
      });
      html += "</ol>";
    }

    html += "</div>";
    return html;
  }

  function timelineItem(ev) {
    var tagCls =
      ev.tagKind === "live" ? "live" : ev.tagKind === "paused" ? "paused" : ev.tagKind === "ok" ? "ok" : ev.tagKind === "done" ? "done" : ev.tagKind === "warn" ? "warn" : "plain";
    var evAttr = ev.ref ? ' data-ev="' + ev.kind + ":" + ev.ref + '"' : "";
    return (
      '<li class="tl-item" data-tone="' +
      ev.tone +
      '"' +
      evAttr +
      '><span class="tl-time">' +
      U.fmtHM(ev.t) +
      '</span><i class="tl-dot"></i><div class="tl-body"><div class="tl-title">' +
      esc(ev.title) +
      '</div><div class="tl-sub">' +
      esc(ev.sub || "") +
      "</div></div>" +
      (ev.tag ? '<span class="tl-tag ' + tagCls + '">' + esc(ev.tag) + "</span>" : "") +
      "</li>"
    );
  }

  function tile(tone, label, num, sub, target) {
    var isLinked = tone === "diaper" || tone === "supp";
    return (
      '<button class="tile" data-tone="' +
      tone +
      '"' +
      (target ? ' data-go="' + target + '"' : "") +
      "><span class=\"tile-top\">" +
      label +
      (isLinked
        ? icon("right")
        : icon(tone === "feed" ? "bottle" : "moon")) +
      '</span><span class="tile-num">' +
      num +
      "<span>次</span></span>" +
      '<span class="tile-sub' +
      (tone === "diaper" ? " ok" : "") +
      '">' +
      esc(sub) +
      "</span></button>"
    );
  }

  function eventCard(kind) {
    var isFeed = kind === "feed";
    var name = isFeed ? "喂奶" : "睡眠";
    var op = Store.open(kind);
    var last = Store.lastCompleted(kind);
    var tone = kind;
    var endClass = isFeed ? "btn-primary" : "btn-sleep";
    var paused = op ? Store.isPaused(op) : false;
    var line, strong, status;

    if (op) {
      status = paused
        ? '<span class="status paused"><i class="dot"></i>已暂停</span>'
        : '<span class="status live ' + tone + '"><i class="dot"></i>记录中</span>';
      line = (paused ? "已暂停" : "进行中") + " · 开始于 " + U.fmtHM(op.start);
      var net = U.fmtDur(Store.effectiveMs(op));
      var pc = (op.pauses || []).length;
      strong = "<span>" + (isFeed ? "已喂 " : "已熟睡 ") + net + (pc ? " · 暂停 " + pc + " 次" : "") + "</span>";
    } else if (last) {
      status = '<span class="status">就绪</span>';
      line = "上次 " + U.fmtHM(last.end) + " 结束";
      var gap = U.fmtGap(Date.now() - last.end);
      strong = gap ? "已间隔 <b>" + gap + "</b>" : "刚刚结束";
    } else {
      status = '<span class="status">就绪</span>';
      line = "还没有记录";
      strong = "<span>点「开始」记录当前时间</span>";
    }

    var left;
    if (!op) {
      left = '<button class="btn ' + (isFeed ? "btn-primary" : "btn-sleep") + '" data-start="' + kind + '">' + icon("play") + "开始</button>";
    } else if (paused) {
      left = '<button class="btn ' + (isFeed ? "btn-primary" : "btn-sleep") + '" data-resume="' + kind + '">' + icon("play") + "继续</button>";
    } else {
      left = '<button class="btn btn-pause" data-pause="' + kind + '">' + icon("pause") + "暂停</button>";
    }
    var right =
      '<button class="btn ' +
      (op ? (paused ? "btn-outline" : endClass) : "btn-ghost") +
      '" data-end="' +
      kind +
      '"' +
      (op ? "" : " disabled") +
      ">" +
      icon("stop") +
      "结束</button>";

    return (
      '<section class="event-card card" data-tone="' +
      tone +
      '">' +
      '<div class="ec-head"><span class="ec-icon">' +
      icon(isFeed ? "bottle" : "moon") +
      '</span><h3 class="ec-title">' +
      name +
      "</h3>" +
      '<button class="ec-manual" data-manual="' +
      kind +
      '" aria-label="手动填写时间">' +
      icon("clock") +
      "补记</button>" +
      status +
      "</div>" +
      '<p class="ec-line">' +
      line +
      "</p>" +
      '<p class="ec-strong">' +
      strong +
      "</p>" +
      '<div class="ec-actions">' +
      left +
      right +
      "</div></section>"
    );
  }

  /* =====================================================================
     尿布
     ===================================================================== */
  function screenDiaper() {
    var S = Store.state;
    var key = todayKey();
    var st = Store.dayStats(key);
    var all = S.diapers.slice().sort(function (a, b) {
      return b.t - a.t;
    });
    var filtered = all.filter(function (d) {
      if (ui.diaperFilter === "stool") return d.stool;
      if (ui.diaperFilter === "urine") return d.urine && !d.stool;
      return true;
    });
    var groups = {};
    filtered.forEach(function (d) {
      var k = U.dayKey(d.t);
      (groups[k] = groups[k] || []).push(d);
    });
    var keys = Object.keys(groups).sort().reverse();

    var html = '<div class="page">';

    html +=
      '<div class="banner">' +
      icon("drop") +
      '<div class="banner-main">大便 ' +
      st.pooCount +
      " 次 · 小便 " +
      st.peeCount +
      " 次<small>" +
      U.fmtMonthDay(Date.now()) +
      " · 共 " +
      st.diaperCount +
      " 次更换</small></div>" +
      (st.diaperCount
        ? '<span class="banner-badge"><i class="dot"></i>今日已记录</span>'
        : '<span class="banner-badge" style="color:var(--muted)"><i class="dot" style="background:#c9bfb2"></i>今日未记录</span>') +
      "</div>";

    html += '<button class="btn btn-diaper btn-block btn-lg" data-new-diaper>' + icon("plus") + "记录一次尿布</button>";

    html +=
      '<div class="chips">' +
      chip("all", "全部", ui.diaperFilter === "all") +
      chip("stool", "有大便", ui.diaperFilter === "stool") +
      chip("urine", "只有小便", ui.diaperFilter === "urine") +
      "</div>";

    if (!keys.length) {
      html +=
        '<div class="card empty"><strong>' +
        (ui.diaperFilter === "all" ? "还没有尿布记录" : "这个筛选下没有记录") +
        "</strong>点上面的按钮记录第一次更换</div>";
    }

    /* 分组先算好（只算计数，不生成 DOM），列表按需分批渲染 */
    var feedGroups = keys.map(function (k) {
      var list = groups[k];
      var poo = 0,
        pee = 0;
      list.forEach(function (d) {
        if (d.stool) poo++;
        if (d.urine) pee++;
      });
      return { key: k, list: list, poo: poo, pee: pee, firstT: list[0].t };
    });
    diaperFeed = {
      groups: feedGroups,
      gi: 0,
      ii: 0,
      shown: 0,
      total: filtered.length,
      done: false
    };

    if (feedGroups.length) {
      html += '<div id="diaper-feed" class="feed-list"></div>';
      html += '<div id="feed-end" class="feed-end"></div>';
    }

    html +=
      '<div class="note-card">' +
      icon("info") +
      "<span>母乳或配方奶喂养阶段，宝宝大便金黄或黄绿色糊状均为正常体态。若有持续发白、发黑或大量黏液，请随手拍照咨询儿保医生。</span></div>";

    html += "</div>";
    return html;
  }

  /* ---------- 尿布列表：按需分批渲染 ---------- */
  var FEED_BATCH = 20;
  var diaperFeed = null;
  var feedObserver = null;

  function dayHeadHtml(g) {
    var right = "";
    if (g.key === todayKey()) {
      var diff = Date.now() - g.firstT;
      if (diff > 60000) right = "距上次更换 " + U.fmtDur(diff);
    } else {
      right = "大便 " + g.poo + " 次 · 小便 " + g.pee + " 次";
    }
    return (
      '<div class="day-head"><h3>' +
      esc(U.dayLabel(g.key)) +
      '</h3><span class="sub">' +
      U.fmtMonthDay(g.firstT) +
      "</span>" +
      (right ? '<span class="right">' + right + "</span>" : "") +
      "</div>"
    );
  }

  function appendDiaperBatch(n) {
    var feed = $("#diaper-feed");
    if (!feed || !diaperFeed || diaperFeed.done) return;
    var html = "";
    var added = 0;
    while (added < n && diaperFeed.gi < diaperFeed.groups.length) {
      var g = diaperFeed.groups[diaperFeed.gi];
      if (diaperFeed.ii === 0) html += dayHeadHtml(g);
      html += diaperItem(g.list[diaperFeed.ii]);
      diaperFeed.ii++;
      diaperFeed.shown++;
      added++;
      if (diaperFeed.ii >= g.list.length) {
        diaperFeed.gi++;
        diaperFeed.ii = 0;
      }
    }
    if (html) feed.insertAdjacentHTML("beforeend", html);
    if (diaperFeed.gi >= diaperFeed.groups.length) diaperFeed.done = true;
    updateFeedEnd();
  }

  function updateFeedEnd() {
    var end = $("#feed-end");
    if (!end || !diaperFeed) return;
    if (diaperFeed.total <= FEED_BATCH) {
      end.innerHTML = "";
      if (feedObserver) {
        feedObserver.disconnect();
        feedObserver = null;
      }
      return;
    }
    if (diaperFeed.done) {
      end.innerHTML = '<span class="feed-done">已经到底了 · 共 ' + diaperFeed.total + " 条</span>";
      if (feedObserver) {
        feedObserver.disconnect();
        feedObserver = null;
      }
    } else {
      end.innerHTML =
        '<button class="btn-more" data-more>加载更多</button>' +
        '<span class="feed-done">已显示 ' +
        diaperFeed.shown +
        " / " +
        diaperFeed.total +
        " 条</span>";
    }
  }

  function initDiaperFeed() {
    var feed = $("#diaper-feed");
    if (!feed || !diaperFeed) return;
    feed.innerHTML = "";
    diaperFeed.gi = 0;
    diaperFeed.ii = 0;
    diaperFeed.shown = 0;
    diaperFeed.done = false;
    feed.onclick = function (e) {
      var menu = e.target.closest("[data-menu]");
      if (menu) {
        e.stopPropagation();
        openRecMenu(menu.getAttribute("data-menu"));
        return;
      }
      var rec = e.target.closest("[data-diaper]");
      if (rec) openDiaperSheet(rec.getAttribute("data-diaper"));
    };
    appendDiaperBatch(FEED_BATCH);

    var end = $("#feed-end");
    if (!end) return;
    end.onclick = function (e) {
      if (e.target.closest("[data-more]")) appendDiaperBatch(FEED_BATCH);
    };
    if (feedObserver) {
      feedObserver.disconnect();
      feedObserver = null;
    }
    if ("IntersectionObserver" in window) {
      feedObserver = new IntersectionObserver(
        function (entries) {
          if (entries[0].isIntersecting && diaperFeed && !diaperFeed.done) {
            appendDiaperBatch(FEED_BATCH);
          }
        },
        { root: $("#view"), rootMargin: "320px 0px" }
      );
      feedObserver.observe(end);
    }
  }

  function chip(key, label, active) {
    return (
      '<button class="chip' +
      (active ? " active" : "") +
      '" data-filter="' +
      key +
      '">' +
      (key !== "all" ? '<i class="dot"></i>' : "") +
      esc(label) +
      "</button>"
    );
  }

  function diaperItem(d) {
    var tags = [];
    if (d.urine) tags.push('<span class="tag tag-pee">小便</span>');
    if (d.stool) {
      var c = Store.COLOR_MAP[d.color];
      tags.push('<span class="tag tag-poo"><i class="swatch-dot" style="background:' + (c ? c.hex : "#ccc") + '"></i>' + esc(Store.diaperDetail(d) || "大便") + "</span>");
    }
    return (
      '<button class="rec" data-diaper="' +
      d.id +
      '"><span class="rec-time"><b>' +
      U.fmtHM(d.t) +
      "</b><span>" +
      U.periodLabel(d.t) +
      '</span></span><span class="rec-body"><span class="rec-tags">' +
      tags.join("") +
      "</span>" +
      (d.note ? '<span class="rec-note">' + esc(d.note) + "</span>" : "") +
      '</span><span class="rec-more" data-menu="' +
      d.id +
      '">' +
      icon("more") +
      "</span></button>"
    );
  }

  /* =====================================================================
     补充
     ===================================================================== */
  function screenSupp() {
    var S = Store.state;
    var key = todayKey();
    var st = Store.dayStats(key);
    var todayList = S.supps.filter(function (s) {
      return U.dayKey(s.t) === key;
    });
    var groups = {};
    S.supps
      .filter(function (s) {
        return U.dayKey(s.t) !== key;
      })
      .forEach(function (s) {
        var k = U.dayKey(s.t);
        (groups[k] = groups[k] || []).push(s);
      });
    var keys = Object.keys(groups).sort().reverse();

    var html = '<div class="page">';

    html +=
      '<div class="banner" style="background:var(--supp-soft);color:var(--supp-ink)">' +
      icon("spark") +
      '<div class="banner-main">营养与护理<small>今日已补充 ' +
      st.suppCount +
      " 次 · " +
      (st.suppCount ? "状态安稳" : "还没有记录") +
      "</small></div>" +
      '<span class="banner-badge" style="color:var(--supp-ink)"><i class="dot" style="background:' +
      (st.suppCount ? "#6fa07c" : "#c9bfb2") +
      '"></i>' +
      (st.suppCount ? "全部准时" : "待记录") +
      "</span>" +
      "</div>";

    html +=
      '<div class="section-head"><h2 class="section-title" style="font-size:15px">常用预设</h2><span class="section-note">一键预填</span></div>';
    html += '<div class="chips">';
    S.presets.forEach(function (p) {
      html +=
        '<button class="chip" data-preset="' + p.id + '">' + icon(p.icon || "pill") + esc(p.name) + "</button>";
    });
    html += '<button class="chip" data-new-preset>' + icon("plus") + "自定义</button>";
    html += "</div>";

    html += '<button class="btn btn-supp btn-block btn-lg" data-new-supp>' + icon("plus") + "记录一次补充</button>";

    /* 今天 */
    html +=
      '<div class="day-head"><h3 class="today">今天</h3>' +
      '<span class="right">' + todayList.length + " 项已完成</span></div>";
    if (!todayList.length) {
      html += '<div class="card empty"><strong>今天还没有补充记录</strong>维生素 AD、眼药水、脐带消毒都可以在这里记</div>';
    } else {
      html += '<div class="rec-list">';
      todayList
        .slice()
        .sort(function (a, b) {
          return b.t - a.t;
        })
        .forEach(function (s) {
          html += suppItem(s, false);
        });
      html += "</div>";
    }

    /* 历史：折叠 */
    keys.forEach(function (k, idx) {
      var list = groups[k].slice().sort(function (a, b) {
        return b.t - a.t;
      });
      var open = !!ui.showYesterday;
      if (idx > 0) {
        /* 只展示最近一组历史，其余进入日历 */
        return;
      }
      html +=
        '<button class="collapse-head" data-toggle-yesterday>' +
        '<span class="collapse-title">' + esc(U.dayLabel(k)) + " (" + U.fmtMonthDay(list[0].t) + ")</span>" +
        '<span class="collapse-right">共 ' + list.length + " 项" + icon(open ? "down" : "right") + "</span></button>";
      if (open) {
        html += '<div class="rec-list history">';
        list.forEach(function (s) {
          html += suppItem(s, true);
        });
        html += "</div>";
      }
    });

    html += "</div>";
    return html;
  }

  function suppItem(s, isHistory) {
    var pre = Store.state.presets.filter(function (p) {
      return p.name === s.name;
    })[0];
    var tag = (pre && pre.tag) || "";
    var tagCls = tag === "护理" ? "care" : tag === "医嘱" ? "doctor" : "daily";
    var sub = U.fmtHM(s.t) + (s.dose ? " · 剂量：" + s.dose : "") + (s.note ? " · " + s.note : "");
    if (isHistory) sub = U.dayLabel(U.dayKey(s.t)) + " " + sub;
    return (
      '<button class="sup-item' + (isHistory ? " history" : "") + '" data-supp="' + s.id + '">' +
      '<span class="sup-ico">' + icon(pre ? pre.icon : "pill") + "</span>" +
      '<span class="sup-main"><span class="sup-title">' + esc(s.name) +
      (tag && !isHistory ? '<em class="meta-tag ' + tagCls + '">' + esc(tag) + "</em>" : "") +
      '</span><span class="sup-sub">' + esc(sub) + "</span></span>" +
      (isHistory ? '<span class="sup-arrow">' + icon("right") + "</span>" : '<span class="sup-check">' + icon("check") + "</span>") +
      "</button>"
    );
  }

  /* =====================================================================
     日历
     ===================================================================== */
  function screenCalendar() {
    var now = new Date();
    if (!ui.calMonth) ui.calMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    if (!ui.calDay) ui.calDay = todayKey();
    var y = ui.calMonth.getFullYear();
    var m = ui.calMonth.getMonth();
    var act = Store.monthActivity(y, m);
    var offset = new Date(y, m, 1).getDay(); /* 周日开头，与原稿一致 */
    var daysInMonth = new Date(y, m + 1, 0).getDate();
    var prevDays = new Date(y, m, 0).getDate();
    var cells = [];
    for (var i = 0; i < offset; i++) cells.push({ dim: true, n: prevDays - offset + i + 1, key: null });
    for (var d = 1; d <= daysInMonth; d++) cells.push({ dim: false, n: d, key: y + "-" + pad2(m + 1) + "-" + pad2(d) });
    while (cells.length % 7 !== 0) cells.push({ dim: true, n: cells.length - offset - daysInMonth + 1, key: null });

    /* 本月统计 */
    var monthDays = 0,
      monthFeed = 0,
      monthSleepMs = 0,
      monthDiaper = 0;
    Object.keys(act).forEach(function (k) {
      monthDays++;
      if (act[k].feed) monthFeed += act[k].feed;
      if (act[k].sleep) monthSleepMs += act[k].sleep;
      if (act[k].diaper) monthDiaper += act[k].diaper;
    });

    var html = '<div class="page">';
    html +=
      '<div class="cal-head"><div><div class="cal-month">' +
      y + " 年 " + (m + 1) + " 月</div></div>" +
      '<div class="cal-nav">' +
      '<button class="cal-today" data-today>今天</button>' +
      '<button class="icon-btn" data-month="-1" aria-label="上个月">' + icon("left") + "</button>" +
      '<button class="icon-btn" data-month="1" aria-label="下个月">' + icon("right") + "</button>" +
      "</div></div>";

    html += '<div class="cal-pills">';
    html += statPill("calendar", "打卡 <b>" + monthDays + "</b> 天", "brand");
    html += statPill("bottle", "喂奶 <b>" + monthFeed + "</b> 次", "brand");
    html += statPill("moon", "睡眠 <b>" + Math.round(monthSleepMs / 3600000) + "</b> 小时", "sleep");
    html += statPill("diaper", "尿布 <b>" + monthDiaper + "</b> 次", "diaper");
    html += "</div>";

    html += '<div class="cal-grid-card"><div class="cal-week">';
    ["日", "一", "二", "三", "四", "五", "六"].forEach(function (w) {
      html += "<span>" + w + "</span>";
    });
    html += '</div><div class="cal-days">';

    cells.forEach(function (c) {
      var isToday = c.key === todayKey();
      var isSel = c.key && c.key === ui.calDay;
      var marks = c.key && act[c.key] ? act[c.key] : null;
      var dots = "";
      if (marks) {
        dots = '<span class="cal-dots">';
        ["feed", "sleep", "diaper", "supp"].forEach(function (tone) {
          if (marks[tone]) dots += '<i class="cal-dot" data-tone="' + tone + '"></i>';
        });
        dots += "</span>";
      }
      html +=
        '<button class="cal-cell' + (c.dim ? " dim" : "") + (isToday ? " today" : "") + (isSel ? " selected" : "") + '"' +
        (c.key ? ' data-day="' + c.key + '"' : " disabled") + ">" + c.n + dots + "</button>";
    });
    html += "</div>";
    html +=
      '<div class="cal-legend">' + legend("feed", "喂奶") + legend("sleep", "睡眠") + legend("diaper", "尿布") + legend("supp", "补充") + "</div></div>";

    /* 选中日 */
    var selKey = ui.calDay;
    var dst = Store.dayStats(selKey);
    var devs = Store.dayEvents(selKey);
    var selDate = U.fromDayKey(selKey);
    var isTodaySel = selKey === todayKey();
    var birth = Store.state.baby.birth ? U.fromDayKey(Store.state.baby.birth) : null;
    var dayIdx = birth ? Math.floor((U.startOfDay(selDate.getTime()) - birth.getTime()) / 86400000) + 1 : null;

    html +=
      '<div class="day-title-row"><div><div class="day-title">' +
      (m + 1) + "月" + selDate.getDate() + "日 " + U.weekday(selDate.getTime()) +
      (isTodaySel ? '<em class="today-chip">今天</em>' : "") +
      '</div><p class="day-sub">' +
      (dayIdx ? esc(Store.state.baby.name || "宝宝") + "出生第 " + dayIdx + " 天 · 状态安稳" : "还没有填写出生日期") +
      '</p></div><span class="record-count">' + icon("info") + "共 " + devs.length + " 条记录</span></div>";

    html += '<div class="count-strip">';
    html += countCell("喂奶", dst.feedCount, "feed");
    html += countCell("睡眠", dst.sleepCount, "sleep");
    html += countCell("尿布", dst.diaperCount, "diaper");
    html += countCell("补充", dst.suppCount, "supp");
    html += "</div>";

    if (!devs.length) {
      html += '<div class="card empty"><strong>这一天还没有记录</strong>可以回到今天补记，或查看其他日期</div>';
    } else {
      html += '<div class="day-list">';
      devs.forEach(function (ev) {
        html += dayCard(ev);
      });
      html += "</div>";
    }

    html += "</div>";
    return html;
  }

  function statPill(ic, text, tone) {
    return '<span class="stat-pill ' + tone + '">' + icon(ic) + "<span>" + text + "</span></span>";
  }
  function countCell(label, num, tone) {
    return '<div class="count-cell"><span>' + esc(label) + '</span><b data-tone="' + tone + '">' + num + " 次</b></div>";
  }
  function legend(tone, label) {
    return '<span class="legend-item"><i class="cal-dot" data-tone="' + tone + '"></i>' + label + "</span>";
  }

  function dayCard(ev) {
    var toneIcon = { feed: "bottle", sleep: "moon", diaper: "diaper", supp: "pill", temp: "temp" }[ev.tone] || "info";
    var typeLabel = { feed: "喂奶", sleep: "睡眠", diaper: "尿布", supp: "补充", temp: "体温" }[ev.tone];
    var tagCls =
      ev.tagKind === "live" ? "live" : ev.tagKind === "ok" ? "ok" : ev.tagKind === "warn" ? "warn" : "plain";
    var showFlag = ev.tagKind === "live" || ev.tagKind === "ok" || ev.tagKind === "warn";
    return (
      '<button class="day-card" data-tone="' + ev.tone + '">' +
      '<span class="day-ico">' + icon(toneIcon) + "</span>" +
      '<span class="day-body">' +
      '<span class="day-row"><span class="day-name">' + esc(ev.title) + "</span>" +
      '<span class="type-tag">' + typeLabel + "</span>" +
      (showFlag && ev.tag ? '<span class="day-flag ' + tagCls + '">' + esc(ev.tag) + "</span>" : "") +
      '<span class="day-time">' + U.fmtHM(ev.t) + "</span></span>" +
      '<span class="day-detail">' + esc(ev.sub || "") + "</span>" +
      "</span></button>"
    );
  }

  /* =====================================================================
     设置
     ===================================================================== */
  function screenSettings() {
    var S = Store.state;
    var theme = S.settings.theme || "system";
    var themeLabel = { system: "跟随系统", light: "浅色", dark: "深色" }[theme];
    var info = Store.storageInfo();
    var html = '<div class="page">';

    if (info.memoryOnly) {
      html +=
        '<div class="storage-warn">' +
        icon("warn") +
        "<div><b>本地存储写入失败</b><span>" +
        (info.quota ? "存储空间已满，新记录不会保存。" : "浏览器拒绝了写入，新记录不会保存。") +
        "请先导出备份，清理空间后再点右侧重试。</span></div>" +
        '<button data-retry-storage>重试</button></div>';
    }

    html += '<div class="group-title">宝宝</div>';
    html += '<div class="list-card">';
    html += row(
      "user",
      "宝宝档案",
      (S.baby.name || "宝宝") + " · " + (S.baby.birth ? U.fmtMonthDay(U.fromDayKey(S.baby.birth).getTime()) + "出生" : "未设置生日"),
      "baby"
    );
    html += "</div>";

    html += '<div class="group-title">记录</div>';
    html += '<div class="list-card">';
    html += row("pill", "常用补充项", S.presets.length + " 项", "presets");
    html += "</div>";

    html += '<div class="group-title">外观</div>';
    html += '<div class="list-card">';
    html += row("sun", "主题", themeLabel, "theme");
    html += "</div>";

    html += '<div class="group-title">数据</div>';
    html += '<div class="list-card">';
    html += row("download", "导出备份", "保存为 JSON 文件", "export");
    html += row("upload", "导入备份", "从文件恢复", "import");
    html += row("spark", "填入演示数据", "用于预览完整界面", "demo");
    html += row("trash", "清空全部数据", "不可恢复", "clear", true);
    html += "</div>";

    html += '<div class="group-title">关于</div>';
    html += '<div class="list-card">';
    html += row("info", "关于宝宝记录", "v1.0 · 完全离线", "about");
    html += "</div>";

    html +=
      '<div class="about">所有记录只保存在这台设备的浏览器存储里，不会上传任何服务器。<br>卸载 App 或清除网站数据会一并删除，请定期导出备份。</div>';
    html += "</div>";
    return html;
  }

  function row(ic, title, sub, act, danger) {
    return (
      '<button class="row' + (danger ? " danger" : "") + '" data-set="' + act + '">' +
      '<span class="row-ico">' + icon(ic) + "</span>" +
      '<span class="row-main"><span class="row-title">' + esc(title) + "</span>" +
      '<span class="row-sub">' + esc(sub) + "</span></span>" +
      '<span class="row-value">' + icon("right") + "</span></button>"
    );
  }

  /* =====================================================================
     绑定
     ===================================================================== */
  function bindScreen() {
    $$("[data-start]").forEach(function (el) {
      el.onclick = function () {
        startFlow(el.getAttribute("data-start"));
      };
    });
    $$("[data-end]").forEach(function (el) {
      el.onclick = function () {
        endFlow(el.getAttribute("data-end"));
      };
    });
    var babyBtn = $("[data-baby]");
    if (babyBtn) babyBtn.onclick = openBabySheet;
    var tempBtn = $("[data-temp]");
    if (tempBtn) tempBtn.onclick = function () { openTempSheet(); };

    $$("[data-manual]").forEach(function (el) {
      el.onclick = function () {
        openManualSessionSheet(el.getAttribute("data-manual"));
      };
    });
    $$("[data-pause]").forEach(function (el) {
      el.onclick = function () {
        togglePause(el.getAttribute("data-pause"));
      };
    });
    $$("[data-resume]").forEach(function (el) {
      el.onclick = function () {
        togglePause(el.getAttribute("data-resume"));
      };
    });
    $$(".timeline").forEach(function (tl) {
      tl.onclick = function (e) {
        var item = e.target.closest("[data-ev]");
        if (!item) return;
        var parts = item.getAttribute("data-ev").split(":");
        var k = parts[0];
        var id = parts[1];
        if (k === "feed" || k === "sleep") openManualSessionSheet(k, id);
        else if (k === "diaper") openDiaperSheet(id);
        else if (k === "supp") openSuppSheet(id);
        else if (k === "temp") openTempSheet(id);
      };
    });

    var newD = $("[data-new-diaper]");
    if (newD) newD.onclick = function () { openDiaperSheet(); };
    $$("[data-filter]").forEach(function (el) {
      el.onclick = function () {
        ui.diaperFilter = el.getAttribute("data-filter");
        render();
      };
    });

    var newS = $("[data-new-supp]");
    if (newS) newS.onclick = function () { openSuppSheet(); };
    $$("[data-preset]").forEach(function (el) {
      el.onclick = function () {
        var p = Store.state.presets.filter(function (x) {
          return x.id === el.getAttribute("data-preset");
        })[0];
        openSuppSheet(null, p);
      };
    });
    var newP = $("[data-new-preset]");
    if (newP) newP.onclick = function () { openPresetSheet(); };
    $$("[data-supp]").forEach(function (el) {
      el.onclick = function () {
        openSuppSheet(el.getAttribute("data-supp"));
      };
    });
    var tog = $("[data-toggle-yesterday]");
    if (tog)
      tog.onclick = function () {
        ui.showYesterday = !ui.showYesterday;
        render();
      };

    $$("[data-month]").forEach(function (el) {
      el.onclick = function () {
        var d = parseInt(el.getAttribute("data-month"), 10);
        ui.calMonth = new Date(ui.calMonth.getFullYear(), ui.calMonth.getMonth() + d, 1);
        render();
      };
    });
    $$("[data-day]").forEach(function (el) {
      el.onclick = function () {
        ui.calDay = el.getAttribute("data-day");
        render();
      };
    });

    $$("[data-set]").forEach(function (el) {
      el.onclick = function () {
        settingsAction(el.getAttribute("data-set"));
      };
    });
    var retry = $("[data-retry-storage]");
    if (retry)
      retry.onclick = function () {
        var ok = Store.retryStorage();
        storageError = ok ? null : Store.storageInfo();
        render();
        toast(ok ? "已恢复本地保存" : "仍然无法写入，请清理存储空间后重试");
      };
  }

  /* =====================================================================
     记录动作
     ===================================================================== */
  function kindName(kind) {
    return kind === "feed" ? "喂奶" : "睡眠";
  }

  function startFlow(kind) {
    var op = Store.open(kind);
    if (op) {
      confirmDialog({
        title: "上一段" + kindName(kind) + "还没结束",
        text: "开始于 " + U.fmtHM(op.start) + "，已经过去 " + U.fmtDur(Date.now() - op.start) + "。",
        actions: [
          {
            label: "结束它，并开始新的",
            primary: true,
            fn: function () {
              var rec = Store.end(kind, Date.now(), op.id);
              doStart(kind);
              toast("已结束上一段 · 本次 " + U.fmtDur(rec.end - rec.start));
            }
          },
          { label: "继续上一段", fn: function () { toast("没有新建记录，继续上一段"); } },
          { label: "取消" }
        ]
      });
      return;
    }
    doStart(kind);
  }

  function doStart(kind) {
    var rec = Store.start(kind, Date.now());
    render();
    toast("已记录 · " + kindName(kind) + "开始 " + U.fmtHM(rec.start), {
      undo: function () {
        Store.removeSession(kind, rec.id);
        render();
      }
    });
  }

  function endFlow(kind) {
    var op = Store.open(kind);
    if (!op) {
      confirmDialog({
        title: "还没有" + kindName(kind) + "开始时间",
        text: "没有开始时间就算不出本次时长。可以补记一个开始时间。",
        actions: [
          {
            label: "补记开始（20 分钟前）",
            primary: true,
            fn: function () {
              var start = Date.now() - 20 * 60000;
              var rec = Store.start(kind, start);
              Store.end(kind, Date.now(), rec.id);
              render();
              toast(kindName(kind) + "结束 · 本次 " + U.fmtDur(Date.now() - start) + "（含补记）");
            }
          },
          { label: "取消" }
        ]
      });
      return;
    }
    var prev = null;
    Store.list(kind).forEach(function (x) {
      if (x.end && x.end <= op.start && (!prev || x.end > prev.end)) prev = x;
    });
    var rec = Store.end(kind, Date.now(), op.id);
    var dur = rec.end - rec.start;
    var gap = prev ? U.fmtDur(rec.start - prev.end) : null;
    render();
    toast(kindName(kind) + "结束 · 本次 <b>" + U.fmtDur(dur) + "</b>" + (gap ? " · 距上次 " + gap : ""), {
      undo: function () {
        Store.updateSession(kind, rec.id, { end: null });
        render();
      }
    });
  }

  /* ---------------- 暂停 / 继续 ---------------- */
  function togglePause(kind) {
    var op = Store.open(kind);
    if (!op) return;
    var name = kindName(kind);
    if (Store.isPaused(op)) {
      Store.resumeSession(kind, Date.now(), op.id);
      render();
      toast("已继续" + name);
      return;
    }
    Store.pauseSession(kind, Date.now(), op.id);
    var rec = Store.open(kind);
    var net = Store.effectiveMs(rec);
    render();
    toast("已暂停 · 累计 " + U.fmtDur(net), {
      undo: function () {
        Store.unpauseSession(kind, rec.id);
        render();
      }
    });
  }

  /* ---------------- 手动补记 / 修改喂奶、睡眠时间 ---------------- */
  function openManualSessionSheet(kind, editId) {
    var arr = Store.list(kind);
    var src = editId
      ? arr.filter(function (x) {
          return x.id === editId;
        })[0]
      : null;
    var now = Date.now();
    var draft = src
      ? {
          id: src.id,
          start: src.start,
          end: src.end || now,
          note: src.note || "",
          pauses: JSON.parse(JSON.stringify(src.pauses || []))
        }
      : { id: null, start: now - 20 * 60000, end: now, note: "", pauses: [] };
    var isFeed = kind === "feed";
    var name = isFeed ? "喂奶" : "睡眠";

    var layer = openLayer(
      '<div class="sheet" role="dialog" aria-modal="true">' +
        '<div class="sheet-grip"></div>' +
        '<div class="sheet-head">' +
        (editId ? '<button class="sheet-close danger" data-del aria-label="删除">' + icon("trash") + "</button>" : "") +
        '<div class="sheet-title">' +
        (editId ? "修改" + name + "时间" : "补记" + name) +
        '</div><button class="sheet-cancel" data-x>取消</button></div>' +
        '<div class="sheet-body" id="m-body"></div>' +
        '<div class="sheet-foot"><button class="btn ' +
        (isFeed ? "btn-primary" : "btn-sleep") +
        ' btn-block btn-lg" data-save>' +
        icon("check") +
        "保存</button></div></div>"
    );
    var body = $("#m-body", layer.el);

    function timeBox(label, ts, which) {
      return (
        '<div><div class="field-label">' +
        label +
        '</div><button class="time-box" data-pick="' +
        which +
        '"><span class="time-ico">' +
        icon("clock") +
        '</span><span class="time-main"><b>' +
        U.fmtHM(ts) +
        "</b><small>" +
        U.dayLabel(U.dayKey(ts)) +
        " · " +
        U.periodLabel(ts) +
        '</small></span><span class="time-gap"></span><span class="time-edit">' +
        icon("edit") +
        "</span></button></div>"
      );
    }

    function netDuration(d) {
      var total = d.end - d.start;
      (d.pauses || []).forEach(function (p) {
        var s = Math.max(p.s, d.start);
        var e = Math.min(p.e == null ? d.end : p.e, d.end);
        if (e > s) total -= e - s;
      });
      return Math.max(0, total);
    }

    function paint() {
      var net = netDuration(draft);
      var pauseCount = (draft.pauses || []).length;
      var html = "";
      html += timeBox("开始时间", draft.start, "start");
      html += timeBox("结束时间", draft.end, "end");
      html +=
        '<div class="manual-dur">本次时长 <b>' +
        (net > 0 ? U.fmtDur(net) : "—") +
        "</b>" +
        (pauseCount ? "<small>含暂停 " + pauseCount + " 次</small>" : "") +
        "</div>";
      html +=
        '<div><div class="field-label">备注<small>选填</small></div>' +
        '<input class="text-input" id="m-note" maxlength="40" placeholder="' +
        (isFeed ? "如：亲喂双侧、奶瓶 90ml" : "如：小床自主入睡") +
        '" value="' +
        esc(draft.note) +
        '"></div>';

      body.innerHTML = html;
      bind();
    }

    function bind() {
      $$("[data-pick]", body).forEach(function (b) {
        b.onclick = function () {
          var which = b.getAttribute("data-pick");
          openTimeSheet({
            title: which === "start" ? "开始时间" : "结束时间",
            ts: which === "start" ? draft.start : draft.end,
            onPick: function (ts) {
              if (which === "start") draft.start = ts;
              else draft.end = ts;
              paint();
            }
          });
        };
      });
      var note = $("#m-note", body);
      if (note)
        note.oninput = function () {
          draft.note = note.value;
        };
      var delBtn = $("[data-del]", layer.el);
      if (delBtn)
        delBtn.onclick = function () {
          confirmDelete(layer, "这条" + name + "记录", function () {
            Store.removeSession(kind, editId);
            render();
            toast("已删除记录");
          });
        };
    }

    paint();

    $("[data-x]", layer.el).onclick = function () {
      layer.close();
    };
    $("[data-save]", layer.el).onclick = function () {
      var t = Date.now();
      if (draft.end <= draft.start) return toast("结束时间需要晚于开始时间");
      if (draft.start > t + 60000) return toast("开始时间不能在未来");
      if (draft.end > t + 60000) return toast("结束时间不能在未来");
      var dur = netDuration(draft);
      if (editId)
        Store.updateSession(kind, editId, {
          start: draft.start,
          end: draft.end,
          note: draft.note,
          pauses: draft.pauses
        });
      else Store.addSession(kind, draft.start, draft.end, draft.note, draft.pauses);
      layer.close();
      render();
      toast((editId ? "已修改 · " : "已补记 · ") + U.fmtDur(dur));
    };
  }

  /* ---------------- 体温 ---------------- */
  function openTempSheet(editId) {
    var S = Store.state;
    var src = editId
      ? S.temps.filter(function (x) {
          return x.id === editId;
        })[0]
      : null;
    var draft = src
      ? JSON.parse(JSON.stringify(src))
      : { id: null, t: Date.now(), value: 36.6, site: "腋温", note: "" };
    var sites = ["腋温", "耳温", "额温", "肛温"];

    var layer = openLayer(
      '<div class="sheet" role="dialog" aria-modal="true">' +
        '<div class="sheet-grip"></div>' +
        '<div class="sheet-head">' +
        (editId ? '<button class="sheet-close danger" data-del aria-label="删除">' + icon("trash") + "</button>" : "") +
        '<div class="sheet-title">' +
        (editId ? "编辑体温记录" : "记录体温") +
        '</div><button class="sheet-cancel" data-x>取消</button></div>' +
        '<div class="sheet-body" id="t-body"></div>' +
        '<div class="sheet-foot"><button class="btn btn-primary btn-block btn-lg" data-save>' +
        icon("check") +
        "保存记录</button></div></div>"
    );
    var body = $("#t-body", layer.el);

    function paint() {
      var st = Store.tempStatus(draft.value);
      var html = "";
      html +=
        '<div class="temp-editor"><button class="temp-step" data-step="-1">−</button>' +
        '<div class="temp-read"><b>' + Number(draft.value).toFixed(1) + '</b><span>℃</span><em class="temp-badge ' + st.key + '">' + st.label + "</em></div>" +
        '<button class="temp-step" data-step="1">+</button></div>';

      html +=
        '<div><button class="time-box" data-pick-time><span class="time-ico">' + icon("clock") +
        '</span><span class="time-main"><b>' + U.fmtHM(draft.t) +
        "</b><small>" + U.dayLabel(U.dayKey(draft.t)) + " · 测量时间</small></span>" +
        '<span class="time-badge">' + U.periodLabel(draft.t) + '</span><span class="time-edit">' + icon("edit") + "</span></button></div>";

      html += '<div><div class="field-label">测量部位</div><div class="segmented" data-seg="site">';
      sites.forEach(function (s) {
        html += '<button class="seg' + (draft.site === s ? " on" : "") + '" data-site="' + s + '" data-tone="feed">' + s + "</button>";
      });
      html += "</div></div>";

      html +=
        '<div><div class="field-label">备注<small>选填</small></div>' +
        '<input class="text-input" id="t-note" maxlength="40" placeholder="如：腋温 · 状态平稳" value="' + esc(draft.note) + '"></div>';



      body.innerHTML = html;
      bind();
    }

    function bind() {
      $$("[data-step]", body).forEach(function (b) {
        b.onclick = function () {
          var delta = parseInt(b.getAttribute("data-step"), 10) * 0.1;
          draft.value = Math.min(42, Math.max(34, Math.round((draft.value + delta) * 10) / 10));
          paint();
        };
      });
      var pick = $("[data-pick-time]", body);
      if (pick)
        pick.onclick = function () {
          openTimeSheet({
            title: "体温测量时间",
            ts: draft.t,
            onPick: function (ts) {
              draft.t = ts;
              paint();
            }
          });
        };
      $$("[data-site]", body).forEach(function (b) {
        b.onclick = function () {
          draft.site = b.getAttribute("data-site");
          paint();
        };
      });
      var note = $("#t-note", body);
      if (note) note.oninput = function () { draft.note = note.value; };
      var delBtn = $("[data-del]", layer.el);
      if (delBtn)
        delBtn.onclick = function () {
          confirmDelete(layer, "这条体温记录", function () {
            Store.removeTemp(editId);
            render();
            toast("已删除体温记录");
          });
        };
    }

    paint();
    $("[data-x]", layer.el).onclick = function () { layer.close(); };
    $("[data-save]", layer.el).onclick = function () {
      if (draft.id) Store.updateTemp(draft.id, draft);
      else Store.addTemp(draft);
      layer.close();
      render();
      toast("已记录体温 · " + Number(draft.value).toFixed(1) + "℃");
    };
  }

  /* =====================================================================
     尿布弹层
     ===================================================================== */
  function openDiaperSheet(editId) {
    var src = editId
      ? Store.state.diapers.filter(function (x) {
          return x.id === editId;
        })[0]
      : null;
    var draft = src
      ? JSON.parse(JSON.stringify(src))
      : { id: null, t: Date.now(), urine: true, stool: false, color: null, texture: null, amount: "medium", note: "" };

    var layer = openLayer(
      '<div class="sheet" role="dialog" aria-modal="true">' +
        '<div class="sheet-grip"></div>' +
        '<div class="sheet-head">' +
        (editId ? '<button class="sheet-close danger" data-del aria-label="删除">' + icon("trash") + "</button>" : "") +
        '<div class="sheet-title">' +
        (editId ? "编辑尿布记录" : "记录尿布") +
        '</div><button class="sheet-cancel" data-x>取消</button></div>' +
        '<div class="sheet-body" id="d-body"></div>' +
        '<div class="sheet-foot"><button class="btn btn-diaper btn-block btn-lg" data-save>' +
        icon("check") + "保存记录</button></div></div>"
    );
    var body = $("#d-body", layer.el);

    function paint() {
      var colorMeta = draft.color ? Store.COLOR_MAP[draft.color] : null;
      var html = "";
      html +=
        '<div><button class="time-box" data-pick-time><span class="time-ico">' + icon("clock") +
        '</span><span class="time-main"><b>' + U.fmtHM(draft.t) +
        "</b><small>" + U.dayLabel(U.dayKey(draft.t)) + " · 换尿布时间</small></span>" +
        '<span class="time-badge">' + U.periodLabel(draft.t) + '</span><span class="time-edit">' + icon("edit") + "</span></button></div>";

      html +=
        '<div><div class="field-label">有没有小便 <span class="req">*</span><small>' + (draft.urine ? "已记录 · 有" : "已记录 · 无") + "</small></div>" +
        '<div class="segmented" data-seg="urine">' +
        '<button class="seg' + (draft.urine ? " on" : "") + '" data-urine="1" data-tone="diaper">' + icon("check") + "有</button>" +
        '<button class="seg' + (!draft.urine ? " on" : "") + '" data-urine="0" data-tone="diaper">无</button></div></div>';

      html +=
        '<div class="switch-row"><span class="switch-txt"><b>本次有大便</b><small>记录颜色、性状和量</small></span>' +
        '<button class="switch' + (draft.stool ? " on" : "") + '" data-stool role="switch" aria-checked="' + (draft.stool ? "true" : "false") + '"></button></div>';

      if (draft.stool) {
        html += '<div class="stool-block">';
        html +=
          '<div><div class="field-label">大便颜色 <span class="req">*</span><small>' +
          (colorMeta ? "当前选中：" + colorMeta.label : "点击色块选择") +
          "</small></div><div class=\"swatches\">";
        Store.COLORS.forEach(function (c) {
          html +=
            '<button class="swatch' + (draft.color === c.key ? " on" : "") + '" data-color="' + c.key + '">' +
            '<i style="background:' + c.hex + '">' + icon("check") + "</i>" + c.label + "</button>";
        });
        html += "</div></div>";

        html += '<div><div class="field-label">大便性状 <span class="req">*</span></div><div class="pill-grid">';
        Store.TEXTURES.forEach(function (t) {
          html += '<button class="pill' + (draft.texture === t.key ? " on" : "") + '" data-texture="' + t.key + '">' + t.label + "</button>";
        });
        html += "</div></div>";

        html += '<div><div class="field-label">大便量</div><div class="amount-row">';
        Store.AMOUNTS.forEach(function (a) {
          html +=
            '<button class="amount' + (draft.amount === a.key ? " on" : "") + '" data-amount="' + a.key + '" data-amt="' + a.key + '">' +
            icon("drop") + a.label + "</button>";
        });
        html += "</div></div>";
        html += "</div>";
      }

      html +=
        '<div><div class="field-label">备注<small>选填</small></div>' +
        '<input class="text-input" id="d-note" maxlength="40" placeholder="如：颜色偏绿、量比平时多" value="' + esc(draft.note || "") + '"></div>';

      if (draft.stool && Store.WARN_COLORS[draft.color]) {
        html +=
          '<div class="note-card" style="background:var(--feed-soft);border-color:transparent;color:var(--feed-ink)">' +
          icon("warn") + "<span>这类颜色建议拍照留存，儿保时给医生看。不做任何判断，仅作提醒。</span></div>";
      }



      body.innerHTML = html;
      bind();
    }

    function bind() {
      var noteEl = $("#d-note", body);
      if (noteEl) noteEl.oninput = function () { draft.note = noteEl.value; };
      var pick = $("[data-pick-time]", body);
      if (pick)
        pick.onclick = function () {
          openTimeSheet({
            title: "换尿布时间",
            ts: draft.t,
            onPick: function (ts) {
              draft.t = ts;
              paint();
            }
          });
        };
      $$("[data-urine]", body).forEach(function (b) {
        b.onclick = function () {
          draft.urine = b.getAttribute("data-urine") === "1";
          paint();
        };
      });
      var sw = $("[data-stool]", body);
      if (sw)
        sw.onclick = function () {
          draft.stool = !draft.stool;
          if (draft.stool && !draft.amount) draft.amount = "medium";
          paint();
        };
      $$("[data-color]", body).forEach(function (b) {
        b.onclick = function () {
          draft.color = b.getAttribute("data-color");
          paint();
        };
      });
      $$("[data-texture]", body).forEach(function (b) {
        b.onclick = function () {
          draft.texture = b.getAttribute("data-texture");
          paint();
        };
      });
      $$("[data-amount]", body).forEach(function (b) {
        b.onclick = function () {
          draft.amount = b.getAttribute("data-amount");
          paint();
        };
      });
      var delBtn = $("[data-del]", layer.el);
      if (delBtn)
        delBtn.onclick = function () {
          confirmDelete(layer, "这条尿布记录", function () {
            Store.removeDiaper(editId);
            render();
            toast("已删除尿布记录");
          });
        };
    }

    paint();
    $("[data-x]", layer.el).onclick = function () { layer.close(); };
    $("[data-save]", layer.el).onclick = function () {
      if (draft.stool) {
        if (!draft.color) return toast("请选择大便颜色");
        if (!draft.texture) return toast("请选择大便性状");
      }
      if (draft.id) Store.updateDiaper(draft.id, draft);
      else {
        delete draft.id;
        Store.addDiaper(draft);
      }
      layer.close();
      render();
      toast(draft.id ? "已更新尿布记录" : "已记录尿布 · " + U.fmtHM(draft.t));
    };
  }

  /* =====================================================================
     补充弹层
     ===================================================================== */
  function openSuppSheet(editId, preset) {
    var src = editId
      ? Store.state.supps.filter(function (x) {
          return x.id === editId;
        })[0]
      : null;
    var draft = src
      ? JSON.parse(JSON.stringify(src))
      : { id: null, t: Date.now(), name: preset ? preset.name : "", dose: preset ? preset.dose : "", note: "" };

    var layer = openLayer(
      '<div class="sheet" role="dialog" aria-modal="true">' +
        '<div class="sheet-grip"></div>' +
        '<div class="sheet-head">' +
        (editId ? '<button class="sheet-close danger" data-del aria-label="删除">' + icon("trash") + "</button>" : "") +
        '<div class="sheet-title">' +
        (editId ? "编辑补充记录" : "记录补充") +
        '</div><button class="sheet-cancel" data-x>取消</button></div>' +
        '<div class="sheet-body" id="s-body"></div>' +
        '<div class="sheet-foot"><button class="btn btn-supp btn-block btn-lg" data-save>' +
        icon("check") + "保存</button></div></div>"
    );
    var body = $("#s-body", layer.el);

    function paint() {
      var html = "";
      html +=
        '<div><div class="field-label">名称 <span class="req">*</span></div>' +
        '<input class="text-input" id="s-name" maxlength="12" placeholder="如：维生素 AD" value="' + esc(draft.name) + '"></div>';
      html +=
        '<div><button class="time-box" data-pick-time><span class="time-ico">' + icon("clock") +
        '</span><span class="time-main"><b>' + U.fmtHM(draft.t) +
        "</b><small>" + U.dayLabel(U.dayKey(draft.t)) + " · 补充时间</small></span>" +
        '<span class="time-badge">' + U.periodLabel(draft.t) + '</span><span class="time-edit">' + icon("edit") + "</span></button></div>";

      html += '<div><div class="field-label">剂量 / 用量<small>选填</small></div><div class="pill-grid">';
      ["1 粒", "1 滴", "1 片", "适量", "半片"].forEach(function (d) {
        html += '<button class="pill' + (draft.dose === d ? " on" : "") + '" data-dose="' + esc(d) + '">' + esc(d) + "</button>";
      });
      html += "</div></div>";

      html +=
        '<div><div class="field-label">备注<small>选填</small></div>' +
        '<input class="text-input" id="s-note" maxlength="40" placeholder="如：左眼、洗澡后" value="' + esc(draft.note || "") + '"></div>';

      if (!editId) {
        html +=
          '<div class="check-row" data-remember><span class="check-box' + (draft.remember ? " on" : "") + '">' + icon("check") + "</span>存为常用预设</div>";
        html += '<div class="pill-grid" style="margin-top:-4px">';
        Store.state.presets.forEach(function (p) {
          html += '<button class="pill" data-fill="' + p.id + '">' + icon(p.icon || "pill") + esc(p.name) + "</button>";
        });
        html += "</div>";
      }



      body.innerHTML = html;
      bind();
    }

    function bind() {
      var nameEl = $("#s-name", body);
      if (nameEl) nameEl.oninput = function () { draft.name = nameEl.value; };
      var noteEl = $("#s-note", body);
      if (noteEl) noteEl.oninput = function () { draft.note = noteEl.value; };
      var pick = $("[data-pick-time]", body);
      if (pick)
        pick.onclick = function () {
          openTimeSheet({
            title: "补充时间",
            ts: draft.t,
            onPick: function (ts) {
              draft.t = ts;
              paint();
            }
          });
        };
      $$("[data-dose]", body).forEach(function (b) {
        b.onclick = function () {
          var d = b.getAttribute("data-dose");
          draft.dose = draft.dose === d ? "" : d;
          paint();
        };
      });
      var rem = $("[data-remember]", body);
      if (rem)
        rem.onclick = function () {
          draft.remember = !draft.remember;
          paint();
        };
      var delBtn = $("[data-del]", layer.el);
      if (delBtn)
        delBtn.onclick = function () {
          confirmDelete(layer, "这条补充记录", function () {
            Store.removeSupp(editId);
            render();
            toast("已删除补充记录");
          });
        };
      $$("[data-fill]", body).forEach(function (b) {
        b.onclick = function () {
          var p = Store.state.presets.filter(function (x) {
            return x.id === b.getAttribute("data-fill");
          })[0];
          if (!p) return;
          draft.name = p.name;
          draft.dose = p.dose || "";
          paint();
        };
      });
    }

    paint();
    $("[data-x]", layer.el).onclick = function () { layer.close(); };
    $("[data-save]", layer.el).onclick = function () {
      if (!draft.name.trim()) return toast("请填写补充名称");
      var patch = { name: draft.name.trim(), t: draft.t, dose: draft.dose, note: draft.note };
      if (draft.id) Store.updateSupp(draft.id, patch);
      else Store.addSupp(patch);
      if (draft.remember) {
        var exists = Store.state.presets.some(function (p) {
          return p.name === patch.name;
        });
        if (!exists) Store.addPreset({ name: patch.name, dose: patch.dose, icon: "pill", tag: "护理" });
      }
      var isEdit = !!draft.id;
      layer.close();
      render();
      toast(isEdit ? "已更新补充记录" : "已记录 · " + patch.name + " " + U.fmtHM(patch.t));
    };
  }

  /* =====================================================================
     其它弹层
     ===================================================================== */
  function openRecMenu(id) {
    confirmDialog({
      title: "这条记录",
      text: "可以编辑或删除这次尿布记录。",
      actions: [
        { label: "编辑", primary: true, fn: function () { openDiaperSheet(id); } },
        {
          label: "删除",
          danger: true,
          fn: function () {
            Store.removeDiaper(id);
            render();
            toast("已删除");
          }
        },
        { label: "取消" }
      ]
    });
  }

  function openPresetSheet(editId) {
    var src = editId
      ? Store.state.presets.filter(function (x) {
          return x.id === editId;
        })[0]
      : null;
    var draft = src
      ? JSON.parse(JSON.stringify(src))
      : { id: null, name: "", dose: "", icon: "pill", tag: "护理" };
    var icons = ["pill", "drop", "spray", "bottle", "spark", "sun"];
    var tags = ["每日例行", "护理", "医嘱"];
    var layer = openLayer(
      '<div class="sheet" role="dialog" aria-modal="true">' +
        '<div class="sheet-grip"></div>' +
        '<div class="sheet-head"><div class="sheet-title">' +
        (editId ? "编辑常用项" : "新增常用项") +
        '</div><button class="sheet-cancel" data-x>取消</button></div>' +
        '<div class="sheet-body">' +
        '<div><div class="field-label">名称 <span class="req">*</span></div><input class="text-input" id="p-name" maxlength="10" placeholder="如：维生素 D3" value="' + esc(draft.name) + '"></div>' +
        '<div><div class="field-label">默认剂量<small>选填</small></div><input class="text-input" id="p-dose" maxlength="10" placeholder="如：1 粒" value="' + esc(draft.dose) + '"></div>' +
        '<div><div class="field-label">分类</div><div class="segmented" id="p-tags">' +
        tags.map(function (t) {
          return '<button class="seg' + (draft.tag === t ? " on" : "") + '" data-tag="' + t + '">' + t + "</button>";
        }).join("") +
        "</div></div>" +
        '<div><div class="field-label">图标</div><div class="pill-grid" id="p-icons">' +
        icons.map(function (ic) {
          return '<button class="pill' + (draft.icon === ic ? " on" : "") + '" data-icon="' + ic + '">' + icon(ic) + "</button>";
        }).join("") +
        "</div></div>" +
        (editId ? '<button class="btn btn-danger btn-block" data-del>删除这个常用项</button>' : "") +
        "</div>" +
        '<div class="sheet-foot"><button class="btn btn-primary btn-block btn-lg" data-ok>保存</button></div></div>'
    );
    var nameEl = $("#p-name", layer.el);
    var doseEl = $("#p-dose", layer.el);
    $$("[data-icon]", layer.el).forEach(function (b) {
      b.onclick = function () {
        draft.icon = b.getAttribute("data-icon");
        $$("[data-icon]", layer.el).forEach(function (x) {
          x.classList.toggle("on", x === b);
        });
      };
    });
    $$("[data-tag]", layer.el).forEach(function (b) {
      b.onclick = function () {
        draft.tag = b.getAttribute("data-tag");
        $$("[data-tag]", layer.el).forEach(function (x) {
          x.classList.toggle("on", x === b);
        });
      };
    });
    $("[data-x]", layer.el).onclick = function () { layer.close(); };
    var del = $("[data-del]", layer.el);
    if (del)
      del.onclick = function () {
        Store.removePreset(editId);
        layer.close();
        render();
        toast("已删除常用项");
      };
    $("[data-ok]", layer.el).onclick = function () {
      var name = nameEl.value.trim();
      if (!name) return toast("请填写名称");
      if (editId) Store.updatePreset(editId, { name: name, dose: doseEl.value.trim(), icon: draft.icon, tag: draft.tag });
      else Store.addPreset({ name: name, dose: doseEl.value.trim(), icon: draft.icon, tag: draft.tag });
      layer.close();
      render();
      toast(editId ? "已更新" : "已添加常用项");
    };
  }

  function openBabySheet() {
    var S = Store.state;
    var draft = { name: S.baby.name || "", birth: S.baby.birth || U.dayKey(Date.now()), gender: S.baby.gender || "" };
    var layer = openLayer(
      '<div class="sheet" role="dialog" aria-modal="true">' +
        '<div class="sheet-grip"></div>' +
        '<div class="sheet-head"><div class="sheet-title">宝宝档案</div><button class="sheet-cancel" data-x>取消</button></div>' +
        '<div class="sheet-body">' +
        '<div><div class="field-label">昵称</div><input class="text-input" id="b-name" maxlength="8" value="' + esc(draft.name) + '" placeholder="宝宝"></div>' +
        '<div><div class="field-label">出生日期</div>' +
        '<button class="time-box" data-pick-birth><span class="time-ico">' +
        icon("calendar") +
        '</span><span class="time-main"><b id="b-birth-label">' +
        esc(fmtYMD(U.fromDayKey(draft.birth).getTime())) +
        '</b><small>点击修改</small></span><span class="time-gap"></span>' +
        '<span class="time-edit">' + icon("edit") + "</span></button></div>" +
        '<div><div class="field-label">性别<small>选填</small></div><div class="segmented">' +
        ["", "男", "女"].map(function (g) {
          return '<button class="seg' + (draft.gender === g ? " on" : "") + '" data-gender="' + g + '">' + (g || "不填") + "</button>";
        }).join("") +
        "</div></div></div>" +
        '<div class="sheet-foot"><button class="btn btn-primary btn-block btn-lg" data-ok>保存</button></div></div>'
    );
    $$("[data-gender]", layer.el).forEach(function (b) {
      b.onclick = function () {
        draft.gender = b.getAttribute("data-gender");
        $$("[data-gender]", layer.el).forEach(function (x) {
          x.classList.toggle("on", x === b);
        });
      };
    });
    $("[data-x]", layer.el).onclick = function () { layer.close(); };
    var birthBtn = $("[data-pick-birth]", layer.el);
    if (birthBtn)
      birthBtn.onclick = function () {
        openDateSheet({
          title: "出生日期",
          value: U.fromDayKey(draft.birth).getTime(),
          onPick: function (ts) {
            draft.birth = U.dayKey(ts);
            $("#b-birth-label", layer.el).textContent = fmtYMD(ts);
          }
        });
      };
    $("[data-ok]", layer.el).onclick = function () {
      var name = $("#b-name", layer.el).value.trim();
      var birth = draft.birth;
      Store.state.baby = { name: name || "宝宝", birth: birth || U.dayKey(Date.now()), gender: draft.gender };
      Store.save();
      layer.close();
      render();
      toast("已更新宝宝档案");
    };
  }

  function openThemeSheet() {
    var S = Store.state;
    var cur = S.settings.theme || "system";
    var layer = openLayer(
      '<div class="sheet" role="dialog" aria-modal="true">' +
        '<div class="sheet-grip"></div>' +
        '<div class="sheet-head"><div class="sheet-title">外观</div><button class="sheet-cancel" data-x>取消</button></div>' +
        '<div class="sheet-body">' +
        '<div class="segmented" id="theme-seg">' +
        [
          { k: "system", l: "跟随系统" },
          { k: "light", l: "浅色" },
          { k: "dark", l: "深色" }
        ].map(function (t) {
          return '<button class="seg' + (cur === t.k ? " on" : "") + '" data-theme-opt="' + t.k + '">' + t.l + "</button>";
        }).join("") +
        "</div>" +
        '<div class="note-card">' + icon("info") + "<span>深色模式采用暖黑底色，夜里查看不刺眼。也可以跟随系统的深色设置自动切换。</span></div>" +
        "</div></div>"
    );
    $$("[data-theme-opt]", layer.el).forEach(function (b) {
      b.onclick = function () {
        S.settings.theme = b.getAttribute("data-theme-opt");
        Store.save();
        applyTheme();
        $$("[data-theme-opt]", layer.el).forEach(function (x) {
          x.classList.toggle("on", x === b);
        });
        setTimeout(function () {
          layer.close();
          render();
        }, 160);
      };
    });
    $("[data-x]", layer.el).onclick = function () { layer.close(); };
  }

  function openPresetsManager() {
    var S = Store.state;
    var html =
      '<div class="sheet" role="dialog" aria-modal="true">' +
      '<div class="sheet-grip"></div>' +
      '<div class="sheet-head"><div class="sheet-title">常用补充项</div><button class="sheet-cancel" data-x>完成</button></div>' +
      '<div class="sheet-body"><div class="rec-list">';
    S.presets.forEach(function (p) {
      html +=
        '<button class="rec" data-edit-preset="' + p.id + '">' +
        '<span class="rec-time" style="width:38px;text-align:left">' + icon(p.icon || "pill") + "</span>" +
        '<span class="rec-body"><span class="rec-tags"><span class="tag tag-supp">' + esc(p.name) + "</span>" +
        (p.tag ? '<span class="tag">' + esc(p.tag) + "</span>" : "") +
        (p.dose ? '<span class="tag">' + esc(p.dose) + "</span>" : "") +
        '</span></span><span class="rec-more">' + icon("edit") + "</span></button>";
    });
    html += '</div><button class="btn btn-soft btn-block" data-add-preset>' + icon("plus") + "新增常用项</button></div></div>";

    var layer = openLayer(html);
    $("[data-x]", layer.el).onclick = function () {
      layer.close();
      render();
    };
    $$("[data-edit-preset]", layer.el).forEach(function (b) {
      b.onclick = function () {
        layer.close();
        setTimeout(function () {
          openPresetSheet(b.getAttribute("data-edit-preset"));
        }, 200);
      };
    });
    var add = $("[data-add-preset]", layer.el);
    if (add)
      add.onclick = function () {
        layer.close();
        setTimeout(function () {
          openPresetSheet();
        }, 200);
      };
  }

  /* =====================================================================
     设置动作
     ===================================================================== */
  function settingsAction(act) {
    if (act === "baby") return openBabySheet();
    if (act === "presets") return openPresetsManager();
    if (act === "theme") return openThemeSheet();
    if (act === "export") return doExport();
    if (act === "import") return doImport();
    if (act === "demo") return doDemo();
    if (act === "clear") return doClear();
    if (act === "about") return doAbout();
  }

  function doExport() {
    var text = Store.exportJSON();
    var name = "宝宝记录-备份-" + U.dayKey(Date.now()) + ".json";
    try {
      var blob = new Blob([text], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        URL.revokeObjectURL(url);
        if (a.parentNode) a.parentNode.removeChild(a);
      }, 1000);
      toast("已导出备份文件");
    } catch (e) {
      confirmDialog({ title: "导出失败", text: "当前环境不支持直接下载。", actions: [{ label: "知道了", primary: true }] });
    }
  }

  function doImport() {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json,.json";
    input.onchange = function () {
      var f = input.files && input.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          Store.importJSON(String(reader.result));
          applyTheme();
          render();
          toast("已导入备份");
        } catch (e) {
          toast("导入失败：文件格式不正确");
        }
      };
      reader.readAsText(f, "utf-8");
    };
    input.click();
  }

  function doDemo() {
    confirmDialog({
      title: "填入演示数据",
      text: "会用一组示例记录覆盖当前数据（喂奶、睡眠、尿布、补充、体温），方便预览完整界面。",
      actions: [
        {
          label: "填入演示数据",
          primary: true,
          fn: function () {
            Store.seedDemo();
            render();
            toast("已填入演示数据");
          }
        },
        { label: "取消" }
      ]
    });
  }

  function doClear() {
    confirmDialog({
      title: "清空全部数据？",
      text: "所有记录都会被删除，且无法恢复。建议先导出备份。",
      actions: [
        {
          label: "确认清空",
          danger: true,
          fn: function () {
            var keep = Store.state.baby;
            var presets = Store.state.presets;
            Store.clearAll();
            Store.state.baby = keep;
            Store.state.presets = presets;
            Store.save();
            render();
            toast("已清空全部记录");
          }
        },
        { label: "取消" }
      ]
    });
  }

  function doAbout() {
    confirmDialog({
      title: "宝宝记录 v1.0",
      text: "完全离线的宝宝记录本。数据只保存在本机，不需要账号，也不会上传。添加到主屏幕后可以像普通 App 一样打开使用。",
      actions: [{ label: "好的", primary: true }]
    });
  }

  /* =====================================================================
     主题
     ===================================================================== */
  var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  function applyTheme() {
    var t = (Store.state.settings && Store.state.settings.theme) || "system";
    var dark = t === "dark" || (t === "system" && mq && mq.matches);
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#14120F" : "#FAF6F1");
  }
  if (mq) {
    var onScheme = function () {
      if ((Store.state.settings.theme || "system") === "system") applyTheme();
    };
    if (mq.addEventListener) mq.addEventListener("change", onScheme);
    else if (mq.addListener) mq.addListener(onScheme);
  }

  /* =====================================================================
     启动
     ===================================================================== */
  function startClock() {
    clearInterval(timers.clock);
    timers.clock = setInterval(function () {
      if (route !== "home") return;
      if ($("#layers .layer")) return;
      var c = $("#clock");
      if (c) c.textContent = U.fmtHM(Date.now());
      render();
    }, 60000);
  }

  function onboarding() {
    if (Store.state.onboarded) return;
    var obBirth = U.dayKey(Date.now());
    var layer = openLayer(
      '<div class="sheet" role="dialog" aria-modal="true">' +
        '<div class="sheet-grip"></div>' +
        '<div class="sheet-head"><div class="sheet-title">欢迎使用</div></div>' +
        '<div class="sheet-body">' +
        '<div class="card" style="padding:16px;text-align:center;box-shadow:none;background:var(--card-soft)">' +
        '<div style="font-size:34px">🍼</div>' +
        '<div style="font-weight:800;font-size:16px;margin-top:6px">宝宝记录</div>' +
        '<div style="font-size:12px;color:var(--muted);margin-top:4px;line-height:1.6">喂奶、睡眠、尿布、补充<br>点一下记下当前时间，自动算间隔</div>' +
        "</div>" +
        '<div><div class="field-label">宝宝昵称</div><input class="text-input" id="ob-name" maxlength="8" placeholder="宝宝"></div>' +
        '<div><div class="field-label">出生日期</div>' +
        '<button class="time-box" data-pick-birth id="ob-birth"><span class="time-ico">' +
        icon("calendar") +
        '</span><span class="time-main"><b>' +
        fmtYMD(Date.now()) +
        '</b><small>点击修改</small></span><span class="time-gap"></span>' +
        '<span class="time-edit">' + icon("edit") + "</span></button></div>" +
        "</div>" +
        '<div class="sheet-foot"><button class="btn btn-primary btn-block btn-lg" data-ok>开始使用</button>' +
        '<button class="btn btn-block" style="margin-top:8px;color:var(--muted)" data-skip>先跳过</button></div></div>',
      { dismissable: false }
    );
    $("[data-pick-birth]", layer.el).onclick = function () {
      openDateSheet({
        title: "出生日期",
        value: U.fromDayKey(obBirth).getTime(),
        onPick: function (ts) {
          obBirth = U.dayKey(ts);
          var b = $("[data-pick-birth] b", layer.el);
          if (b) b.textContent = fmtYMD(ts);
        }
      });
    };
    $("[data-ok]", layer.el).onclick = function () {
      var n = $("#ob-name", layer.el).value.trim() || "宝宝";
      var b = obBirth;
      Store.state.baby.name = n;
      Store.state.baby.birth = b;
      Store.state.onboarded = true;
      Store.save();
      layer.close();
      render();
      toast("欢迎，" + n);
    };
    $("[data-skip]", layer.el).onclick = function () {
      Store.state.onboarded = true;
      Store.save();
      layer.close();
      render();
    };
  }

  function init() {
    var Q = location.search;
    var DEV = /[?&]dev=1/.test(Q);
    if (DEV) {
      var m = /[?&]w=(\d+)/.exec(Q);
      if (m) document.documentElement.style.setProperty("--app-w", m[1] + "px");
      if (/[?&]dark=1/.test(Q)) {
        Store.state.settings.theme = "dark";
        Store.save();
      }
      if (/[?&]blank=1/.test(Q)) {
        Store.state.onboarded = true;
        Store.save();
      }
      if (/[?&]open=1/.test(Q)) {
        ui.showYesterday = true;
      }
      if (/[?&]many=1/.test(Q)) {
        Store.state.onboarded = true;
        for (var mi = 0; mi < 60; mi++) {
          Store.addDiaper({
            t: Date.now() - mi * 3 * 3600000,
            urine: true,
            stool: mi % 3 === 0,
            color: mi % 3 === 0 ? "golden" : null,
            texture: mi % 3 === 0 ? "paste" : null,
            amount: "medium",
            note: mi % 5 === 0 ? "已清洁并涂抹护臀霜" : ""
          });
        }
      }
      if (/[?&]seed=1/.test(Q)) {
        Store.seedDemo();
        history.replaceState(null, "", location.pathname + location.hash);
      }
    }
    applyTheme();
    route = parseHash();
    render({ reset: true });
    startClock();

    /* 写入失败时立刻让用户知道，而不是静默降级 */
    Store.onError = function () {
      storageError = Store.storageInfo();
      var msg = storageError.quota
        ? "存储空间已满，记录只保留在内存里，请先导出备份"
        : "本地存储不可用，记录只保留在内存里，请先导出备份";
      if ($("#layers")) toast(msg, { duration: 7000 });
      if (route === "settings") render();
    };
    var view = $("#view");
    view.addEventListener("scroll", function () {
      var bar = $("#appbar");
      if (bar) bar.classList.toggle("scrolled", view.scrollTop > 4);
    });

    document.addEventListener("click", function (e) {
      var g = e.target.closest && e.target.closest("[data-go]");
      if (g) {
        go(g.getAttribute("data-go"));
        return;
      }
      if (e.target.closest && e.target.closest("[data-back]")) {
        back();
        return;
      }
      if (e.target.closest && e.target.closest("[data-today]")) {
        ui.calMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        ui.calDay = todayKey();
        render();
      }
    });

    setTimeout(onboarding, 240);

    if (DEV) {
      var st = document.createElement("style");
      st.textContent = "*,*::before,*::after{transition:none!important;animation:none!important}";
      document.head.appendChild(st);
      var flag = location.hash.split("!")[1] || "";
      setTimeout(function () {
        if (flag === "diaper") openDiaperSheet();
        else if (flag === "edit") {
          var d0 = Store.state.diapers[0];
          if (d0) openDiaperSheet(d0.id);
        }
        else if (flag === "stool") {
          openDiaperSheet();
          setTimeout(function () { var b = document.querySelector("[data-stool]"); if (b) b.click(); }, 120);
          setTimeout(function () { var c = document.querySelector('[data-color="golden"]'); if (c) c.click(); }, 240);
          setTimeout(function () { var t = document.querySelector('[data-texture="paste"]'); if (t) t.click(); }, 360);
        } else if (flag === "supp") openSuppSheet();
        else if (flag === "manual") openManualSessionSheet("feed");
        else if (flag === "date")
          openDateSheet({ title: "出生日期", value: Date.now(), onPick: function () {} });
        else if (flag === "temp") openTempSheet();
        else if (flag === "active") {
          Store.start("sleep", Date.now() - 12 * 60000);
          render();
        } else if (flag === "paused") {
          var pr = Store.start("feed", Date.now() - 12 * 60000);
          Store.pauseSession("feed", Date.now() - 3 * 60000, pr.id);
          render();
        } else if (flag === "baby") openBabySheet();
        else if (flag === "theme") openThemeSheet();
        else if (flag === "time") openTimeSheet({ title: "修改喂奶开始时间", ts: Date.now(), onPick: function () {} });
      }, 600);
    }

    if (!DEV && "serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("./sw.js").catch(function () {});
      });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
