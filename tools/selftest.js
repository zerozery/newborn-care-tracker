/* 自测脚本：在 selftest.html 里跑完整交互流程，结果写入 #test-out */
(function () {
  var lines = [];
  var out = document.getElementById("test-out");
  function log(s) {
    lines.push(s);
    out.textContent = lines.join("\n");
  }
  function ok(name, cond, extra) {
    log((cond ? "PASS " : "FAIL ") + name + (extra ? " :: " + extra : ""));
  }
  var sleep = function (ms) {
    return new Promise(function (r) {
      setTimeout(r, ms);
    });
  };
  var $ = function (s) {
    return document.querySelector(s);
  };
  var $$ = function (s) {
    return Array.prototype.slice.call(document.querySelectorAll(s));
  };
  function store() {
    return JSON.parse(localStorage.getItem("newborn-log.v1") || "null") || { feeds: [], sleeps: [], diapers: [], supps: [], temps: [], settings: {} };
  }
  function click(el) {
    if (el) el.click();
  }

  window.addEventListener("load", function () {
    setTimeout(flow, 700);
  });

  async function flow() {
    try {
      var skip = document.querySelector("[data-skip]");
      if (skip) {
        skip.click();
        await sleep(450);
      }
      var S = store();
      ok("数据已初始化", !!S);
      ok("首页渲染", !!$(".page"));
      ok("喂奶卡存在", !!$('[data-start="feed"]'));
      ok("睡眠卡存在", !!$('[data-start="sleep"]'));
      ok("体温胶囊存在", !!$("[data-temp]"));
      ok("空状态", S.feeds.length === 0 && S.sleeps.length === 0);

      click($('[data-start="feed"]'));
      await sleep(200);
      ok("开始后进入进行中", !!$(".status.live"), $(".status.live") ? $(".status.live").textContent.trim() : "");
      ok("写入 feeds", store().feeds.length === 1 && !store().feeds[0].end);
      ok("开始按钮变为暂停", !!$('[data-pause="feed"]') && !$('[data-start="feed"]'));
      ok("结束按钮可用", $('[data-end="feed"]').disabled === false);

      click($('[data-end="feed"]'));
      await sleep(250);
      ok("结束写入 end", !!store().feeds[0].end);
      ok("Toast 出现", !!$("#toast"));
      ok("Toast 含本次时长", $("#toast") && $("#toast").textContent.indexOf("本次") >= 0);
      ok("撤销按钮存在", !!$("#toast-undo"));

      location.hash = "#/diaper";
      await sleep(350);
      ok("尿布页渲染", !!$("[data-new-diaper]"));
      click($("[data-new-diaper]"));
      await sleep(250);
      ok("尿布弹层打开", !!$("#d-body"));
      click($("[data-stool]"));
      await sleep(150);
      ok("大便区块展开", !!$(".stool-block"));
      click($("[data-save]"));
      await sleep(250);
      ok("缺颜色阻止保存", store().diapers.length === 0);
      ok("缺颜色有提示", $("#toast") && $("#toast").textContent.indexOf("颜色") >= 0);

      click($('[data-color="golden"]'));
      await sleep(120);
      click($('[data-texture="paste"]'));
      await sleep(120);
      click($("[data-save]"));
      await sleep(500);
      ok("尿布保存成功", store().diapers.length === 1);
      var dd = store().diapers[0] || {};
      ok("尿布字段完整", dd.stool === true && dd.color === "golden" && dd.texture === "paste" && !!dd.amount);
      ok("弹层已关闭", !$("#d-body"));

      location.hash = "#/supp";
      await sleep(320);
      ok("补充页渲染", !!$("[data-new-supp]"));
      click($("[data-preset]"));
      await sleep(320);
      ok("预设预填名称", $("#s-name") && $("#s-name").value.length > 0, $("#s-name") ? $("#s-name").value : "");
      click($("[data-save]"));
      await sleep(500);
      ok("补充保存成功", store().supps.length === 1);
      ok("补充有剂量", !!(store().supps[0] || {}).dose);

      location.hash = "#/home";
      await sleep(320);
      click($("[data-temp]"));
      await sleep(300);
      ok("体温弹层打开", !!$(".temp-editor"));
      click($(".temp-step"));
      await sleep(120);
      click($("[data-save]"));
      await sleep(500);
      ok("体温保存成功", store().temps.length === 1);
      var tv = store().temps[0].value;
      ok("体温在合理范围", tv > 34 && tv < 42, String(tv));

      location.hash = "#/calendar";
      await sleep(400);
      ok("日历统计条", $$(".stat-pill").length === 4);
      ok("日历日卡片", $$(".day-card").length > 0);
      var cnt = $(".count-cell b");
      ok("当日计数非零", cnt && parseInt(cnt.textContent, 10) >= 1, cnt ? cnt.textContent : "");

      location.hash = "#/settings";
      await sleep(320);
      var themeRow = $$("[data-set]").filter(function (x) {
        return x.getAttribute("data-set") === "theme";
      })[0];
      click(themeRow);
      await sleep(320);
      var darkBtn = $$("[data-theme-opt]").filter(function (x) {
        return x.getAttribute("data-theme-opt") === "dark";
      })[0];
      click(darkBtn);
      await sleep(600);
      ok("深色生效", document.documentElement.getAttribute("data-theme") === "dark");
      ok("深色持久化", store().settings.theme === "dark");

      location.hash = "#/home";
      await sleep(320);
      var n = $(".tile-num");
      ok("首页汇总更新", n && parseInt(n.textContent, 10) >= 1);

      /* 按需渲染：造 60 条尿布，检查首批 20 条、加载更多到 40 条 */
      for (var i = 0; i < 60; i++) {
        Store.addDiaper({ t: Date.now() - i * 3600000, urine: true, stool: false, note: "" });
      }
      location.hash = "#/diaper";
      await sleep(450);
      var n1 = document.querySelectorAll("#diaper-feed .rec").length;
      var more = document.querySelector("[data-more]");
      if (more) more.click();
      await sleep(300);
      var n2 = document.querySelectorAll("#diaper-feed .rec").length;
      ok("首批只渲染 20 条", n1 === 20, "实际 " + n1);
      ok("加载更多追加到 40 条", n2 === 40, "实际 " + n2);
      ok("已渲染节点数远小于总数", n2 < 61);

      /* 手动补记喂奶 */
      location.hash = "#/home";
      await sleep(350);
      var before = store().feeds.length;
      var mb = document.querySelector('[data-manual="feed"]');
      ok("补记按钮存在", !!mb);
      click(mb);
      await sleep(350);
      ok("补记弹层打开", !!document.getElementById("m-body"));
      click(document.querySelector("[data-save]"));
      await sleep(450);
      ok("补记写入成功", store().feeds.length === before + 1, "before " + before + " now " + store().feeds.length);
      var lf = store().feeds[store().feeds.length - 1];
      ok("补记含开始和结束", lf.start < lf.end);

      /* 时间轮盘：滚动小时列后确定，值应回填到补记弹层 */
      location.hash = "#/home";
      await sleep(320);
      click(document.querySelector('[data-manual="feed"]'));
      await sleep(320);
      click(document.querySelector('[data-pick="start"]'));
      await sleep(350);
      ok("轮盘弹层打开", !!document.querySelector(".wheel-wrap"));
      var hWheel = document.querySelector('[data-wheel="h"]');
      hWheel.scrollTop = 8 * 44;
      hWheel.dispatchEvent(new Event("scroll"));
      await sleep(220);
      click(document.querySelector("[data-ok]"));
      await sleep(400);
      var started = document.querySelector("#m-body .time-main b");
      ok("轮盘选择回填到开始时间", !!started && started.textContent.indexOf("08:") === 0, started ? started.textContent : "");
      click(document.querySelector("[data-x]"));
      await sleep(300);

      /* 出生日期：也应是自绘轮盘，而不是原生 date input */
      location.hash = "#/settings";
      await sleep(320);
      var babyRow = document.querySelector('[data-set="baby"]');
      click(babyRow);
      await sleep(320);
      var birthBtn = document.querySelector("[data-pick-birth]");
      ok("出生日期改成自绘控件", !!birthBtn && !document.querySelector("#b-birth"));
      click(birthBtn);
      await sleep(360);
      ok("日期轮盘打开", !!document.querySelector(".wheel-date-mode"));
      var yWheel = document.querySelector('[data-wheel="y"]');
      yWheel.scrollTop = 0;
      yWheel.dispatchEvent(new Event("scroll"));
      await sleep(240);
      click(document.querySelector(".wheel-sheet [data-ok]"));
      await sleep(400);
      var birthLabel = document.querySelector("#b-birth-label");
      ok("日期轮盘回填", !!birthLabel && birthLabel.textContent.indexOf("2020") === 0, birthLabel ? birthLabel.textContent : "");
      click(document.querySelector("[data-x]"));
      await sleep(280);

      /* 暂停 / 继续 / 结束 */
      location.hash = "#/home";
      await sleep(340);
      click(document.querySelector('[data-start="sleep"]'));
      await sleep(260);
      ok("睡眠进行中有暂停按钮", !!document.querySelector('[data-pause="sleep"]'));
      click(document.querySelector('[data-pause="sleep"]'));
      await sleep(320);
      var openSleep = store().sleeps.filter(function (x) { return !x.end; }).pop();
      ok("暂停写入 pauses", !!openSleep && openSleep.pauses.length === 1 && openSleep.pauses[0].e === null);
      ok("暂停后状态为已暂停", !!document.querySelector(".status.paused"));
      ok("暂停后出现继续按钮", !!document.querySelector('[data-resume="sleep"]'));
      click(document.querySelector('[data-resume="sleep"]'));
      await sleep(320);
      openSleep = store().sleeps.filter(function (x) { return !x.end; }).pop();
      ok("继续后闭合暂停区间", !!openSleep && openSleep.pauses[0].e !== null);
      ok("继续后回到记录中", !!document.querySelector(".status.live"));
      click(document.querySelector('[data-end="sleep"]'));
      await sleep(320);
      var doneSleep = store().sleeps.filter(function (x) { return x.end; }).pop();
      ok("结束后保留暂停记录", !!doneSleep && doneSleep.pauses.length === 1);

      /* 删除：时间线里的睡眠记录 */
      var sleepBefore = store().sleeps.length;
      var evItem = document.querySelector('[data-ev^="sleep:"]');
      ok("时间线记录可点开", !!evItem);
      click(evItem);
      await sleep(340);
      ok("记录编辑弹层打开", !!document.getElementById("m-body"));
      var mDel = document.querySelector(".sheet-close[data-del]");
      ok("弹层顶部有删除入口", !!mDel);
      click(mDel);
      await sleep(260);
      ok("删除有二次确认", !!document.querySelector(".dialog"));
      var dlgBtns = Array.prototype.slice.call(document.querySelectorAll(".dialog-actions .btn"));
      var yesBtn = dlgBtns.filter(function (b) { return b.textContent.trim() === "删除"; })[0];
      click(yesBtn);
      await sleep(420);
      ok("删除后睡眠记录减少", store().sleeps.length === sleepBefore - 1, "before " + sleepBefore + " now " + store().sleeps.length);

      /* 删除：补充记录 */
      location.hash = "#/supp";
      await sleep(340);
      var suppBefore = store().supps.length;
      var suppItem = document.querySelector("[data-supp]");
      ok("补充记录可点开", !!suppItem);
      click(suppItem);
      await sleep(340);
      var sDel = document.querySelector(".sheet-close[data-del]");
      ok("补充弹层有删除入口", !!sDel);
      click(sDel);
      await sleep(260);
      var sBtns = Array.prototype.slice.call(document.querySelectorAll(".dialog-actions .btn"));
      var sYes = sBtns.filter(function (b) { return b.textContent.trim() === "删除"; })[0];
      click(sYes);
      await sleep(420);
      ok("补充删除成功", store().supps.length === suppBefore - 1, "before " + suppBefore + " now " + store().supps.length);

      log("DONE");
      document.title = "selftest:" + lines.filter(function (l) { return l.indexOf("FAIL") === 0; }).length + "f";
    } catch (e) {
      log("ERROR " + (e && e.stack ? e.stack : e));
      document.title = "selftest:error";
    }
  }
})();
