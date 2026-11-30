/* 存储 / 渲染性能基准：同步跑完再让页面 load，便于 --dump-dom 抓到结果 */
(function () {
  var KEY = "newborn-log.v1";
  var out = document.getElementById("bench-out");
  var lines = [];
  function log(s) {
    lines.push(s);
    out.textContent = lines.join("\n");
  }
  function ms(n) {
    return (Math.round(n * 10) / 10).toFixed(1) + "ms";
  }
  function mb(bytes) {
    return (bytes / 1024 / 1024).toFixed(2) + "MB";
  }

  function buildState(total) {
    var now = Date.now();
    var DAY = 86400000;
    var nf = Math.round(total * 0.4);
    var ns = Math.round(total * 0.3);
    var nd = Math.round(total * 0.2);
    var nu = total - nf - ns - nd;
    var feeds = [],
      sleeps = [],
      diapers = [],
      supps = [];
    function ts(i, n) {
      var back = Math.floor((i / Math.max(1, n)) * 365);
      var t = now - back * DAY;
      if (back === 0) t = now - (i + 1) * 60000;
      return t;
    }
    var i;
    for (i = 0; i < nf; i++) {
      var fs = ts(i, nf);
      feeds.push({ id: "f" + i, start: fs, end: fs + 18 * 60000, note: "亲喂双侧" });
    }
    for (i = 0; i < ns; i++) {
      var ss = ts(i, ns);
      sleeps.push({ id: "s" + i, start: ss, end: ss + 95 * 60000, note: "小床自主入睡" });
    }
    for (i = 0; i < nd; i++) {
      diapers.push({
        id: "d" + i,
        t: ts(i, nd),
        urine: true,
        stool: i % 2 === 0,
        color: i % 2 === 0 ? "golden" : null,
        texture: i % 2 === 0 ? "paste" : null,
        amount: "medium",
        note: "已清洁并涂抹护臀霜"
      });
    }
    for (i = 0; i < nu; i++) {
      supps.push({ id: "u" + i, t: ts(i, nu), name: "维生素 AD", dose: "1 粒", note: "" });
    }
    return {
      v: 1,
      onboarded: true,
      baby: { name: "小满", birth: "2026-11-07", gender: "" },
      settings: { theme: "light" },
      feeds: feeds,
      sleeps: sleeps,
      diapers: diapers,
      supps: supps,
      temps: [],
      presets: [
        { id: "preset-ad", name: "维生素 AD", dose: "1 粒", icon: "pill", tag: "每日例行" },
        { id: "preset-eye", name: "眼药水", dose: "1 滴", icon: "drop", tag: "医嘱" },
        { id: "preset-cord", name: "脐带消毒", dose: "适量", icon: "spray", tag: "护理" }
      ]
    };
  }

  function renderMs(hash) {
    history.replaceState(null, "", hash);
    var t0 = performance.now();
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    document.getElementById("view").offsetHeight;
    return performance.now() - t0;
  }

  document.addEventListener("DOMContentLoaded", function () {
    var sizes = [1000, 6000, 30000];
    var rows = [];
    log("条数\tJSON体积\tstringify\t写入\t读取(get+parse+normalize)\t首页\t日历\t尿布页\t单日统计");
    for (var k = 0; k < sizes.length; k++) {
      var n = sizes[k];
      var st = buildState(n);

      var t0 = performance.now();
      var json = JSON.stringify(st);
      var tStringify = performance.now() - t0;
      var bytes = json.length * 2;

      var tWrite = 0,
        note = "";
      try {
        var t1 = performance.now();
        localStorage.setItem(KEY, json);
        tWrite = performance.now() - t1;
      } catch (e) {
        tWrite = -1;
        note = "(配额超限)";
      }

      t0 = performance.now();
      Store.load(); // = getItem + JSON.parse + normalize
      var tLoad = performance.now() - t0;

      t0 = performance.now();
      Store.dayStats(U.dayKey(Date.now()));
      var tStats = performance.now() - t0;

      var tHome = renderMs("#/home");
      var tCal = renderMs("#/calendar");
      var tDiaper = renderMs("#/diaper");
      renderMs("#/home");

      rows.push(
        n +
          "\t" +
          mb(bytes) +
          "\t" +
          ms(tStringify) +
          "\t" +
          (tWrite < 0 ? "失败" + note : ms(tWrite)) +
          "\t" +
          ms(tLoad) +
          "\t" +
          ms(tHome) +
          "\t" +
          ms(tCal) +
          "\t" +
          ms(tDiaper) +
          "\t" +
          ms(tStats)
      );
      log(rows[rows.length - 1]);
    }
    log("DONE");
    document.title = "bench-done";
  });
})();


