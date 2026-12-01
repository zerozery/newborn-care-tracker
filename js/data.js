/* =====================================================================
   数据层：全部数据存在本机 localStorage，无网络、无账号、无服务端
   ===================================================================== */
(function (global) {
  "use strict";

  var KEY = "newborn-log.v1";
  var VERSION = 1;

  /* ---------------- 字典 ---------------- */
  var COLORS = [
    { key: "meconium", label: "胎便", hex: "#2F3A2F", hint: "出生头几天" },
    { key: "darkgreen", label: "深绿", hex: "#3E5A3A" },
    { key: "yellowgreen", label: "黄绿", hex: "#9AA84A", hint: "过渡便常见" },
    { key: "golden", label: "金黄", hex: "#E0A32E", hint: "母乳便常见" },
    { key: "tan", label: "棕黄", hex: "#A9743F", hint: "配方奶便常见" },
    { key: "graywhite", label: "灰白", hex: "#D9D4C8" },
    { key: "black", label: "黑色", hex: "#1C1C1C" },
    { key: "red", label: "红/带血", hex: "#B33A3A" }
  ];
  var TEXTURES = [
    { key: "watery", label: "稀水样" },
    { key: "paste", label: "糊状" },
    { key: "soft", label: "软便" },
    { key: "formed", label: "成形" },
    { key: "hard", label: "干硬" },
    { key: "curd", label: "含奶瓣" },
    { key: "foam", label: "泡沫" },
    { key: "mucus", label: "黏液" }
  ];
  var AMOUNTS = [
    { key: "little", label: "少", hint: "沾到一点" },
    { key: "medium", label: "中", hint: "约一片" },
    { key: "much", label: "多", hint: "溢出尿布" }
  ];
  var WARN_COLORS = { graywhite: 1, black: 1, red: 1 };

  function dict(list) {
    var m = {};
    list.forEach(function (x) {
      m[x.key] = x;
    });
    return m;
  }
  var COLOR_MAP = dict(COLORS);
  var TEXTURE_MAP = dict(TEXTURES);
  var AMOUNT_MAP = dict(AMOUNTS);

  /* ---------------- 时间工具 ---------------- */
  function pad(n) {
    return n < 10 ? "0" + n : "" + n;
  }
  function dayKey(ts) {
    var d = new Date(ts);
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function fromDayKey(key) {
    var p = String(key).split("-");
    return new Date(+p[0], +p[1] - 1, +p[2], 0, 0, 0, 0);
  }
  function startOfDay(ts) {
    var d = new Date(ts);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }
  function addDays(ts, n) {
    var d = new Date(ts);
    d.setDate(d.getDate() + n);
    return d.getTime();
  }
  function fmtHM(ts) {
    var d = new Date(ts);
    return pad(d.getHours()) + ":" + pad(d.getMinutes());
  }
  function fmtDur(ms) {
    if (!ms || ms < 0) return "—";
    var m = Math.round(ms / 60000);
    if (m < 1) return "不到 1 分钟";
    if (m < 60) return m + " 分钟";
    var h = Math.floor(m / 60),
      mm = m % 60;
    return mm ? h + " 小时 " + pad(mm) + " 分" : h + " 小时";
  }
  function fmtGap(ms) {
    if (ms == null || ms < 0) return null;
    return fmtDur(ms);
  }
  function weekday(ts) {
    return "周" + "日一二三四五六".charAt(new Date(ts).getDay());
  }
  function fmtMonthDay(ts) {
    var d = new Date(ts);
    return d.getMonth() + 1 + "月" + d.getDate() + "日";
  }
  function dayLabel(key) {
    if (typeof key === "number") key = dayKey(key);
    var today = dayKey(Date.now());
    if (key === today) return "今天";
    if (key === dayKey(addDays(Date.now(), -1))) return "昨天";
    if (key === dayKey(addDays(Date.now(), -2))) return "前天";
    return fmtMonthDay(fromDayKey(key));
  }
  function periodLabel(ts) {
    var h = new Date(ts).getHours();
    if (h < 5) return "夜间";
    if (h < 7) return "清晨";
    if (h < 9) return "晨起";
    if (h < 11) return "上午";
    if (h < 13) return "中午";
    if (h < 17) return "下午";
    if (h < 20) return "傍晚";
    if (h < 23) return "睡前";
    return "深夜";
  }
  function uid() {
    if (global.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }

  /* ---------------- 默认状态 ---------------- */
  var DEFAULT_PRESETS = [
    { id: "preset-ad", name: "维生素 AD", dose: "1 粒", icon: "pill", tag: "每日例行" },
    { id: "preset-eye", name: "眼药水", dose: "1 滴", icon: "drop", tag: "医嘱" },
    { id: "preset-cord", name: "脐带消毒", dose: "适量", icon: "spray", tag: "护理" }
  ];

  function defaultState() {
    return {
      v: VERSION,
      onboarded: false,
      baby: { name: "宝宝", birth: dayKey(Date.now()), gender: "" },
      settings: { theme: "system" },
      feeds: [],
      sleeps: [],
      diapers: [],
      supps: [],
      temps: [],
      presets: DEFAULT_PRESETS.slice()
    };
  }

  /* ---------------- 读写 ---------------- */
  var state = null;
  var memoryOnly = false;
  var lastError = null;
  var errorHandler = null;

  function load() {
    try {
      var raw = global.localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        state = normalize(parsed);
        return state;
      }
    } catch (e) {
      console.warn("[store] 读取失败，改用内存模式", e);
      memoryOnly = true;
      lastError = e;
    }
    state = defaultState();
    return state;
  }

  function normalize(raw) {
    var s = defaultState();
    if (!raw || typeof raw !== "object") return s;
    s.onboarded = !!raw.onboarded;
    s.baby = Object.assign(s.baby, raw.baby || {});
    s.settings = Object.assign(s.settings, raw.settings || {});
    ["feeds", "sleeps", "diapers", "supps", "temps", "presets"].forEach(function (k) {
      if (Array.isArray(raw[k])) s[k] = raw[k];
    });
    if (!s.presets.length) s.presets = DEFAULT_PRESETS.slice();
    return s;
  }

  function isQuotaError(e) {
    if (!e) return false;
    return (
      e.name === "QuotaExceededError" ||
      e.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
      e.code === 22 ||
      e.code === 1014
    );
  }

  function save() {
    if (memoryOnly) return false;
    try {
      global.localStorage.setItem(KEY, JSON.stringify(state));
      lastError = null;
      return true;
    } catch (e) {
      memoryOnly = true;
      lastError = e;
      console.warn("[store] 写入失败", e);
      if (errorHandler) {
        try {
          errorHandler(e);
        } catch (_) {}
      }
      return false;
    }
  }

  function storageInfo() {
    return {
      memoryOnly: memoryOnly,
      quota: lastError ? isQuotaError(lastError) : false,
      error: lastError ? lastError.name || "Error" : null
    };
  }

  function retryStorage() {
    memoryOnly = false;
    lastError = null;
    return save();
  }

  /* ---------------- 会话：喂奶 / 睡眠 ---------------- */
  function list(kind) {
    return kind === "feed" ? state.feeds : state.sleeps;
  }
  function open(kind) {
    var arr = list(kind);
    for (var i = arr.length - 1; i >= 0; i--) {
      if (!arr[i].end) return arr[i];
    }
    return null;
  }
  function lastCompleted(kind) {
    var arr = list(kind).filter(function (x) {
      return x.end;
    });
    arr.sort(function (a, b) {
      return b.end - a.end;
    });
    return arr[0] || null;
  }
  function start(kind, at) {
    var rec = { id: uid(), start: at || Date.now(), end: null, pauses: [], note: "" };
    list(kind).push(rec);
    save();
    return rec;
  }

  /* ---------- 暂停 / 继续 ---------- */
  function isPaused(rec) {
    if (!rec || !rec.pauses || !rec.pauses.length) return false;
    return rec.pauses[rec.pauses.length - 1].e == null;
  }
  function pauseSession(kind, at, id) {
    var rec = id
      ? list(kind).filter(function (x) {
          return x.id === id;
        })[0]
      : open(kind);
    if (!rec || rec.end) return null;
    rec.pauses = rec.pauses || [];
    if (!isPaused(rec)) rec.pauses.push({ s: at || Date.now(), e: null });
    save();
    return rec;
  }
  function resumeSession(kind, at, id) {
    var rec = id
      ? list(kind).filter(function (x) {
          return x.id === id;
        })[0]
      : open(kind);
    if (!rec) return null;
    var ps = rec.pauses || [];
    if (ps.length && ps[ps.length - 1].e == null) ps[ps.length - 1].e = at || Date.now();
    save();
    return rec;
  }
  function unpauseSession(kind, id) {
    var rec = list(kind).filter(function (x) {
      return x.id === id;
    })[0];
    if (!rec || !rec.pauses || !rec.pauses.length) return null;
    if (isPaused(rec)) rec.pauses.pop();
    save();
    return rec;
  }
  function pausedMs(rec, now) {
    now = now || Date.now();
    var total = 0;
    (rec.pauses || []).forEach(function (p) {
      var pe = p.e == null ? now : p.e;
      if (pe > p.s) total += pe - p.s;
    });
    return total;
  }
  function effectiveMs(rec, now) {
    if (!rec) return 0;
    now = now || Date.now();
    var end = rec.end || now;
    return Math.max(0, end - rec.start - pausedMs(rec, now));
  }
  function end(kind, at, id) {
    var arr = list(kind);
    var rec = id
      ? arr.filter(function (x) {
          return x.id === id;
        })[0]
      : open(kind);
    if (!rec) return null;
    rec.end = at || Date.now();
    // 结束的那一刻，未闭合的暂停也一并闭合
    (rec.pauses || []).forEach(function (p) {
      if (p.e == null || p.e > rec.end) p.e = rec.end;
      if (p.e < p.s) p.e = p.s;
    });
    save();
    return rec;
  }
  function removeSession(kind, id) {
    var arr = list(kind);
    for (var i = 0; i < arr.length; i++) {
      if (arr[i].id === id) {
        arr.splice(i, 1);
        save();
        return;
      }
    }
  }
  function normalizePauses(rec) {
    if (!rec || !rec.pauses) return;
    var end = rec.end == null ? null : rec.end;
    rec.pauses = rec.pauses
      .filter(function (p) {
        return p.s >= rec.start && (end == null || p.s <= end);
      })
      .map(function (p) {
        var e = p.e == null ? null : Math.min(p.e, end == null ? p.e : end);
        return { s: Math.max(p.s, rec.start), e: e };
      });
  }
  function updateSession(kind, id, patch) {
    var arr = list(kind);
    for (var i = 0; i < arr.length; i++) {
      if (arr[i].id === id) {
        Object.assign(arr[i], patch);
        normalizePauses(arr[i]);
        save();
        return arr[i];
      }
    }
    return null;
  }
  function addSession(kind, start, end, note, pauses) {
    var rec = { id: uid(), start: start, end: end, pauses: pauses || [], note: note || "" };
    list(kind).push(rec);
    save();
    return rec;
  }

  /* ---------------- 尿布 ---------------- */
  function addDiaper(rec) {
    var item = Object.assign(
      { id: uid(), t: Date.now(), urine: true, stool: false, color: null, texture: null, amount: "medium", note: "" },
      rec
    );
    state.diapers.push(item);
    save();
    return item;
  }
  function updateDiaper(id, patch) {
    var it = state.diapers.filter(function (x) {
      return x.id === id;
    })[0];
    if (it) {
      Object.assign(it, patch);
      save();
    }
    return it;
  }
  function removeDiaper(id) {
    state.diapers = state.diapers.filter(function (x) {
      return x.id !== id;
    });
    save();
  }

  /* ---------------- 补充 ---------------- */
  function addSupp(rec) {
    var item = Object.assign({ id: uid(), t: Date.now(), name: "", dose: "", note: "" }, rec);
    state.supps.push(item);
    save();
    return item;
  }
  function updateSupp(id, patch) {
    var it = state.supps.filter(function (x) {
      return x.id === id;
    })[0];
    if (it) {
      Object.assign(it, patch);
      save();
    }
    return it;
  }
  function removeSupp(id) {
    state.supps = state.supps.filter(function (x) {
      return x.id !== id;
    });
    save();
  }
  function addPreset(p) {
    var item = Object.assign({ id: uid(), name: "", dose: "", icon: "pill" }, p);
    state.presets.push(item);
    save();
    return item;
  }
  function updatePreset(id, patch) {
    var it = state.presets.filter(function (x) {
      return x.id === id;
    })[0];
    if (it) {
      Object.assign(it, patch);
      save();
    }
    return it;
  }
  function removePreset(id) {
    state.presets = state.presets.filter(function (x) {
      return x.id !== id;
    });
    save();
  }

  /* ---------------- 体温 ---------------- */
  function tempStatus(v) {
    if (v == null) return { key: "none", label: "未记录" };
    if (v >= 38) return { key: "high", label: "较高" };
    if (v >= 37.5) return { key: "warm", label: "偏高" };
    if (v < 35.5) return { key: "low", label: "偏低" };
    return { key: "ok", label: "正常" };
  }
  function addTemp(rec) {
    var item = Object.assign(
      { id: uid(), t: Date.now(), value: 36.6, site: "腋温", note: "" },
      rec
    );
    state.temps.push(item);
    save();
    return item;
  }
  function updateTemp(id, patch) {
    var it = state.temps.filter(function (x) {
      return x.id === id;
    })[0];
    if (it) {
      Object.assign(it, patch);
      save();
    }
    return it;
  }
  function removeTemp(id) {
    state.temps = state.temps.filter(function (x) {
      return x.id !== id;
    });
    save();
  }
  function lastTemp() {
    if (!state.temps.length) return null;
    return state.temps.slice().sort(function (a, b) {
      return b.t - a.t;
    })[0];
  }

  /* ---------------- 统计 ---------------- */
  function sessionsOfDay(kind, key) {
    return list(kind)
      .filter(function (x) {
        return dayKey(x.start) === key;
      })
      .sort(function (a, b) {
        return a.start - b.start;
      });
  }
  function dayStats(key) {
    var feeds = sessionsOfDay("feed", key);
    var sleeps = sessionsOfDay("sleep", key);
    var diapers = state.diapers.filter(function (x) {
      return dayKey(x.t) === key;
    });
    var supps = state.supps.filter(function (x) {
      return dayKey(x.t) === key;
    });
    var temps = state.temps.filter(function (x) {
      return dayKey(x.t) === key;
    });
    var feedMs = feeds.reduce(function (n, x) {
      return n + effectiveMs(x);
    }, 0);
    var sleepMs = sleeps.reduce(function (n, x) {
      return n + effectiveMs(x);
    }, 0);
    return {
      feedCount: feeds.length,
      feedMs: feedMs,
      sleepCount: sleeps.length,
      sleepMs: sleepMs,
      diaperCount: diapers.length,
      peeCount: diapers.filter(function (x) {
        return x.urine;
      }).length,
      pooCount: diapers.filter(function (x) {
        return x.stool;
      }).length,
      suppCount: supps.length,
      suppLast: supps.length ? supps[supps.length - 1] : null,
      tempCount: temps.length,
      tempLast: temps.length
        ? temps.slice().sort(function (a, b) {
            return b.t - a.t;
          })[0]
        : null,
      diapers: diapers,
      supps: supps,
      temps: temps,
      feeds: feeds,
      sleeps: sleeps
    };
  }

  function dayEvents(key) {
    var out = [];
    ["feed", "sleep"].forEach(function (kind) {
      var name = kind === "feed" ? "喂奶" : "睡眠";
      list(kind).forEach(function (s) {
        var net = effectiveMs(s);
        var pauseCount = (s.pauses || []).length;
        if (s.end && dayKey(s.end) === key) {
          out.push({
            tone: kind,
            t: s.end,
            title: name + "结束" + (kind === "feed" ? " · " + fmtDur(net) : ""),
            sub:
              s.note ||
              (kind === "feed" ? "已完成" : fmtDur(net)) +
                (pauseCount ? " · 含暂停 " + pauseCount + " 次" : ""),
            tag: "完成",
            tagKind: "done",
            ref: s.id,
            kind: kind
          });
        } else if (!s.end && dayKey(s.start) === key) {
          var paused = isPaused(s);
          out.push({
            tone: kind,
            t: s.start,
            title: name + "开始",
            sub: s.note || (paused ? "已暂停 · 累计 " + fmtDur(net) : "进行中"),
            tag: paused ? "已暂停" : "进行中",
            tagKind: paused ? "paused" : "live",
            live: !paused,
            paused: paused,
            ref: s.id,
            kind: kind
          });
        }
      });
    });
    state.diapers.forEach(function (d) {
      if (dayKey(d.t) !== key) return;
      var parts = [];
      if (d.urine) parts.push("小便");
      if (d.stool) parts.push("大便");
      var sub;
      if (d.stool) sub = diaperDetail(d);
      else sub = d.note || "仅小便";
      if (d.note && d.stool) sub = sub + " · " + d.note;
      out.push({
        tone: "diaper",
        t: d.t,
        title: "尿布 · " + (parts.join(" + ") || "更换"),
        sub: sub,
        tag: d.stool ? "已更换" : "常规更换",
        tagKind: "plain",
        ref: d.id,
        kind: "diaper"
      });
    });
    state.temps.forEach(function (tm) {
      if (dayKey(tm.t) !== key) return;
      var st = tempStatus(tm.value);
      out.push({
        tone: "temp",
        t: tm.t,
        title: "体温测量 · " + Number(tm.value).toFixed(1) + "℃",
        sub: (tm.site || "腋温") + (tm.note ? " · " + tm.note : ""),
        tag: st.label,
        tagKind: st.key === "ok" ? "ok" : "warn",
        ref: tm.id,
        kind: "temp"
      });
    });
    state.supps.forEach(function (s) {
      if (dayKey(s.t) !== key) return;
      var pre = state.presets.filter(function (p) {
        return p.name === s.name;
      })[0];
      out.push({
        tone: "supp",
        t: s.t,
        title: "补充 · " + s.name,
        sub: s.dose ? "剂量：" + s.dose + (s.note ? " · " + s.note : "") : s.note || "",
        tag: (pre && pre.tag) || "",
        tagKind: "plain",
        ref: s.id,
        kind: "supp"
      });
    });
    out.sort(function (a, b) {
      return b.t - a.t;
    });
    return out;
  }

  function diaperDetail(d) {
    var c = COLOR_MAP[d.color],
      t = TEXTURE_MAP[d.texture],
      a = AMOUNT_MAP[d.amount];
    return [c && c.label, t && t.label, a && a.label + "量"].filter(Boolean).join(" · ");
  }

  function monthActivity(year, month) {
    // month: 0-11 -> { '2026-05-02': {feed:次数, sleep:毫秒, diaper:次数, supp:次数} }
    var map = {};
    function touch(ts, tone, amount) {
      var d = new Date(ts);
      if (d.getFullYear() !== year || d.getMonth() !== month) return;
      var k = dayKey(ts);
      map[k] = map[k] || {};
      map[k][tone] = (map[k][tone] || 0) + amount;
    }
    state.feeds.forEach(function (s) {
      touch(s.start, "feed", 1);
    });
    state.sleeps.forEach(function (s) {
      touch(s.start, "sleep", (s.end || Date.now()) - s.start);
    });
    state.diapers.forEach(function (s) {
      touch(s.t, "diaper", 1);
    });
    state.supps.forEach(function (s) {
      touch(s.t, "supp", 1);
    });
    return map;
  }

  /* ---------------- 备份 ---------------- */
  function exportJSON() {
    return JSON.stringify(
      { app: "newborn-care-tracker", version: VERSION, exportedAt: new Date().toISOString(), data: state },
      null,
      2
    );
  }
  function importJSON(text) {
    var parsed = JSON.parse(text);
    var data = parsed && parsed.data ? parsed.data : parsed;
    if (!data || typeof data !== "object" || !Array.isArray(data.feeds)) {
      throw new Error("文件格式不正确");
    }
    state = normalize(data);
    memoryOnly = false;
    save();
    return state;
  }
  function clearAll() {
    state = defaultState();
    state.onboarded = true;
    memoryOnly = false;
    lastError = null;
    save();
  }

  /* ---------------- 演示数据 ---------------- */
  function seedDemo() {
    var base = startOfDay(Date.now());
    function at(h, m) {
      return base + h * 3600000 + (m || 0) * 60000;
    }
    var now = Date.now();
    function ok(h, m) {
      return at(h, m) <= now;
    }
    function mk(start, end, note) {
      return { id: uid(), start: start, end: end, note: note || "" };
    }
    var feeds = [];
    [
      [1, 20, 1, 35, "夜奶 · 亲喂左侧"],
      [4, 10, 4, 26, "夜奶 · 亲喂右侧"],
      [7, 0, 7, 18, "亲喂双侧，吸吮有力"],
      [8, 15, 8, 33, "亲喂双侧，吸吮有力"],
      [10, 40, 10, 55, "奶瓶 90ml"],
      [13, 5, 13, 20, "亲喂双侧"]
    ].forEach(function (r) {
      if (ok(r[0], r[1]))
        feeds.push(mk(at(r[0], r[1]), ok(r[2], r[3]) ? at(r[2], r[3]) : null, r[4]));
    });
    var sleeps = [];
    [
      [0, 10, 1, 15, "小床自主入睡"],
      [1, 35, 3, 50, "夜觉 · 白噪音"],
      [4, 30, 6, 40, "夜觉"],
      [7, 20, 8, 5, "奶后小睡"],
      [8, 40, 9, 5, "婴儿床"],
      [11, 0, 12, 30, "婴儿床 · 呼吸平稳"],
      [13, 30, 14, 10, "推车小睡"],
      [15, 10, 16, 20, "小床自主入睡"]
    ].forEach(function (r) {
      if (ok(r[0], r[1]))
        sleeps.push(mk(at(r[0], r[1]), ok(r[2], r[3]) ? at(r[2], r[3]) : null, r[4]));
    });
    var diapers = [];
    [
      [3, 30, true, false, null, null, "little", "夜奶后更换"],
      [6, 15, true, true, "yellowgreen", "paste", "little", "尿液微黄"],
      [7, 10, true, true, "golden", "paste", "medium", "颜色金黄，性状均匀"],
      [8, 40, true, false, null, null, "medium", ""],
      [9, 20, true, true, "golden", "paste", "medium", ""],
      [11, 55, true, false, null, null, "little", ""],
      [14, 30, true, true, "golden", "curd", "medium", ""]
    ].forEach(function (r) {
      if (!ok(r[0], r[1])) return;
      diapers.push({
        id: uid(),
        t: at(r[0], r[1]),
        urine: r[2],
        stool: r[3],
        color: r[4],
        texture: r[5],
        amount: r[6],
        note: r[7]
      });
    });
    var supps = [];
    [
      [7, 50, "眼药水", "1 滴", "左眼"],
      [8, 30, "脐带消毒", "适量", "碘伏棉签"],
      [9, 0, "维生素 AD", "1 粒", "奶后服用"]
    ].forEach(function (r) {
      if (!ok(r[0], r[1])) return;
      supps.push({ id: uid(), t: at(r[0], r[1]), name: r[2], dose: r[3], note: r[4] });
    });

    var temps = [];
    [
      [6, 50, 36.5, "腋温", "晨起测量"],
      [8, 50, 36.6, "腋温", "状态平稳，体温适宜"]
    ].forEach(function (r) {
      if (!ok(r[0], r[1])) return;
      temps.push({ id: uid(), t: at(r[0], r[1]), value: r[2], site: r[3], note: r[4] });
    });

    /* 昨天的一组记录，用于展示「昨天」分组与日历打点 */
    var yBase = base - 86400000;
    function yat(h, m) {
      return yBase + h * 3600000 + (m || 0) * 60000;
    }
    feeds.push({ id: uid(), start: yat(20, 30), end: yat(20, 48), note: "睡前亲喂" });
    sleeps.push({ id: uid(), start: yat(21, 10), end: yat(23, 40), note: "夜觉" });
    diapers.push({ id: uid(), t: yat(21, 40), urine: true, stool: true, color: "tan", texture: "formed", amount: "medium", note: "成形" });
    diapers.push({ id: uid(), t: yat(23, 30), urine: true, stool: false, color: null, texture: null, amount: "little", note: "" });
    supps.push({ id: uid(), t: yat(8, 0), name: "维生素 AD", dose: "1 粒", note: "" });
    supps.push({ id: uid(), t: yat(19, 40), name: "脐带消毒", dose: "适量", note: "" });

    state.feeds = feeds;
    state.sleeps = sleeps;
    state.diapers = diapers;
    state.supps = supps;
    state.temps = temps;
    if (state.baby.name === "宝宝") state.baby.name = "小满";
    state.baby.birth = dayKey(addDays(Date.now(), -22));
    state.onboarded = true;
    save();
  }

  /* ---------------- 导出 ---------------- */
  global.Store = {
    COLORS: COLORS,
    TEXTURES: TEXTURES,
    AMOUNTS: AMOUNTS,
    COLOR_MAP: COLOR_MAP,
    TEXTURE_MAP: TEXTURE_MAP,
    AMOUNT_MAP: AMOUNT_MAP,
    WARN_COLORS: WARN_COLORS,
    get state() {
      return state;
    },
    load: load,
    save: save,
    storageInfo: storageInfo,
    retryStorage: retryStorage,
    set onError(fn) {
      errorHandler = fn;
    },
    list: list,
    open: open,
    lastCompleted: lastCompleted,
    start: start,
    end: end,
    isPaused: isPaused,
    pauseSession: pauseSession,
    resumeSession: resumeSession,
    unpauseSession: unpauseSession,
    effectiveMs: effectiveMs,
    pausedMs: pausedMs,
    removeSession: removeSession,
    updateSession: updateSession,
    addSession: addSession,
    addDiaper: addDiaper,
    updateDiaper: updateDiaper,
    removeDiaper: removeDiaper,
    addSupp: addSupp,
    updateSupp: updateSupp,
    removeSupp: removeSupp,
    addTemp: addTemp,
    updateTemp: updateTemp,
    removeTemp: removeTemp,
    lastTemp: lastTemp,
    tempStatus: tempStatus,
    addPreset: addPreset,
    updatePreset: updatePreset,
    removePreset: removePreset,
    dayStats: dayStats,
    dayEvents: dayEvents,
    monthActivity: monthActivity,
    diaperDetail: diaperDetail,
    exportJSON: exportJSON,
    importJSON: importJSON,
    clearAll: clearAll,
    seedDemo: seedDemo
  };

  global.U = {
    pad: pad,
    dayKey: dayKey,
    fromDayKey: fromDayKey,
    startOfDay: startOfDay,
    addDays: addDays,
    fmtHM: fmtHM,
    fmtDur: fmtDur,
    fmtGap: fmtGap,
    weekday: weekday,
    fmtMonthDay: fmtMonthDay,
    dayLabel: dayLabel,
    periodLabel: periodLabel,
    uid: uid
  };
})(window);
