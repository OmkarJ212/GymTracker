/**
 * Iron Log - State Management, Storage & Helpers
 */

function applyTheme(themeId) {
  if (typeof THEMES === "undefined" || !THEMES[themeId]) {
    themeId = typeof DEFAULT_THEME !== "undefined" ? DEFAULT_THEME : "nike-volt";
  }
  try {
    localStorage.setItem("ironlog.theme", themeId);
  } catch (e) {}
  document.documentElement.setAttribute("data-theme", themeId);
  var metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme && typeof THEMES !== "undefined" && THEMES[themeId]) {
    metaTheme.setAttribute("content", THEMES[themeId].metaColor);
  }
  var quickBtn = document.getElementById("themeQuickBtn");
  if (quickBtn && typeof THEMES !== "undefined" && THEMES[themeId]) {
    var isLight = THEMES[themeId].type === "light";
    var sunSvg = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>';
    var moonSvg = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
    quickBtn.innerHTML = isLight ? moonSvg : sunSvg;
    quickBtn.setAttribute("title", isLight ? "Switch to Dark Mode" : "Switch to Light Mode");
  }
}

function isPlainObject(v) {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

var UNSAFE_KEYS = { __proto__: true, constructor: true, prototype: true };

function sanitizeState(raw) {
  var defaultTheme = typeof DEFAULT_THEME !== "undefined" ? DEFAULT_THEME : "nike-volt";
  var src = isPlainObject(raw) ? raw : {};

  var profileSrc = isPlainObject(src.profile) ? src.profile : {};
  var profile = {
    name: typeof profileSrc.name === "string" ? profileSrc.name : "",
    weight:
      typeof profileSrc.weight === "number" && isFinite(profileSrc.weight) && profileSrc.weight >= 0
        ? profileSrc.weight
        : typeof profileSrc.weight === "string" && profileSrc.weight !== "" && !isNaN(parseFloat(profileSrc.weight))
          ? Math.max(0, parseFloat(profileSrc.weight))
          : ""
  };

  var customExercises = [];
  if (Array.isArray(src.customExercises)) {
    for (var i = 0; i < src.customExercises.length; i++) {
      var ex = src.customExercises[i];
      if (isPlainObject(ex) && typeof ex.id === "string" && ex.id && typeof ex.name === "string" && ex.name) {
        customExercises.push({
          id: ex.id,
          name: ex.name,
          cat: typeof ex.cat === "string" && ex.cat ? ex.cat : "Chest"
        });
      }
    }
  }

  var logs = {};
  if (isPlainObject(src.logs)) {
    var logKeys = Object.keys(src.logs);
    for (var k = 0; k < logKeys.length; k++) {
      var exId = logKeys[k];
      if (UNSAFE_KEYS[exId]) continue;
      var arr = src.logs[exId];
      if (!Array.isArray(arr)) continue;
      var cleanSessions = [];
      for (var sIdx = 0; sIdx < arr.length; sIdx++) {
        var sess = arr[sIdx];
        if (isPlainObject(sess) && typeof sess.date === "string" && Array.isArray(sess.sets)) {
          cleanSessions.push({
            date: sess.date,
            sets: sess.sets.filter(isPlainObject)
          });
        }
      }
      logs[exId] = cleanSessions;
    }
  }

  var weeklyPlan = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
  if (isPlainObject(src.weeklyPlan)) {
    for (var d = 0; d <= 6; d++) {
      if (Array.isArray(src.weeklyPlan[d])) {
        weeklyPlan[d] = src.weeklyPlan[d].filter(function (id) {
          return typeof id === "string" && id.length > 0;
        });
      }
    }
  }

  var dayLabels = { 0: "", 1: "", 2: "", 3: "", 4: "", 5: "", 6: "" };
  if (isPlainObject(src.dayLabels)) {
    for (var dl = 0; dl <= 6; dl++) {
      if (typeof src.dayLabels[dl] === "string") {
        dayLabels[dl] = src.dayLabels[dl];
      }
    }
  }

  var videoOverrides = {};
  if (isPlainObject(src.videoOverrides)) {
    var vKeys = Object.keys(src.videoOverrides);
    for (var v = 0; v < vKeys.length; v++) {
      var vk = vKeys[v];
      if (!UNSAFE_KEYS[vk] && typeof src.videoOverrides[vk] === "string") {
        videoOverrides[vk] = src.videoOverrides[vk];
      }
    }
  }

  var unit = src.unit === "lb" ? "lb" : "kg";
  var theme = src.theme;
  if (theme === "titanium-slate" || !theme || (typeof THEMES !== "undefined" && !THEMES[theme])) {
    theme = defaultTheme;
  }

  return {
    profile: profile,
    customExercises: customExercises,
    unit: unit,
    logs: logs,
    weeklyPlan: weeklyPlan,
    dayLabels: dayLabels,
    videoOverrides: videoOverrides,
    theme: theme
  };
}

function loadState() {
  try {
    var raw = localStorage.getItem(LS_KEY);
    if (raw) return sanitizeState(JSON.parse(raw));
  } catch (e) {}
  return sanitizeState(null);
}

var state = loadState();
try {
  localStorage.setItem("ironlog.theme", state.theme);
} catch (e) {}

applyTheme(state.theme);

var saveTimer = null;
function save() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(function () {
    saveTimer = null;
    forceSave();
  }, 400);
}

function forceSave() {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(state));
    if (state.theme) localStorage.setItem("ironlog.theme", state.theme);
  } catch (e) {}
}

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", function () {
    if (saveTimer) forceSave();
  });
}
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden" && saveTimer) forceSave();
  });
}

var cachedAllExercises = null;
var cachedExMap = null;

function invalidateExCache() {
  cachedAllExercises = null;
  cachedExMap = null;
  invalidatePrMemo();
}

function allExercises() {
  if (!cachedAllExercises) {
    cachedAllExercises = DEFAULT_EXERCISES.concat(state.customExercises || []);
  }
  return cachedAllExercises;
}

function exById(id) {
  if (!cachedExMap) {
    cachedExMap = {};
    var list = allExercises();
    for (var i = 0; i < list.length; i++) {
      if (list[i]) cachedExMap[list[i].id] = list[i];
    }
  }
  return cachedExMap[id];
}

function isCardio(ex) {
  return ex && ex.cat === "Cardio";
}

function todayStr() {
  var d = new Date();
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}

/**
 * Calculates calendar date YYYY-MM-DD for a given day-of-week index (0=Sun..6=Sat)
 * aligned with the current Monday-first workout week (Mon..Sun).
 */
function getDateForDayIndex(targetDayIdx) {
  var now = new Date();
  var currentDay = now.getDay();
  var currentMondayBased = currentDay === 0 ? 6 : currentDay - 1;
  var targetMondayBased = targetDayIdx === 0 ? 6 : targetDayIdx - 1;
  var diff = targetMondayBased - currentMondayBased;
  var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diff);
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}

function debounce(fn, delay) {
  var timer = null;
  return function () {
    var ctx = this;
    var args = arguments;
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () {
      fn.apply(ctx, args);
    }, delay);
  };
}

var SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function fmtDateShort(str) {
  if (!str) return "";
  var parts = str.split("-");
  if (parts.length === 3) {
    var m = parseInt(parts[1], 10);
    var d = parseInt(parts[2], 10);
    if (m >= 1 && m <= 12 && !isNaN(d)) {
      return SHORT_MONTHS[m - 1] + " " + d;
    }
  }
  var dateObj = new Date(str + "T00:00:00");
  return dateObj.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function getStartOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function toKg(w, unit) {
  return unit === "lb" ? (parseFloat(w) || 0) * 0.453592 : parseFloat(w) || 0;
}

function fromKg(wKg, unit) {
  return unit === "lb" ? (parseFloat(wKg) || 0) / 0.453592 : parseFloat(wKg) || 0;
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

var prMemoCache = {};

function invalidatePrMemo(id) {
  if (id) {
    delete prMemoCache[id];
  } else {
    prMemoCache = {};
  }
}

function bestHistoricalWeightFor(id, targetDate) {
  var arr = state.logs[id];
  if (!arr || !arr.length) return null;
  var target = targetDate || todayStr();
  
  if (prMemoCache[id] && prMemoCache[id][target] !== undefined) {
    return prMemoCache[id][target];
  }

  var best = null;
  for (var i = 0; i < arr.length; i++) {
    var sess = arr[i];
    if (sess && sess.date !== target && sess.sets) {
      for (var j = 0; j < sess.sets.length; j++) {
        var s = sess.sets[j];
        var wKg = toKg(s.w, s.unit);
        if (best === null || wKg > best) best = wKg;
      }
    }
  }

  if (!prMemoCache[id]) prMemoCache[id] = {};
  prMemoCache[id][target] = best;
  return best;
}

/* ---------------- Weekly Timetable JSON Import / Export ---------------- */
var DAY_KEY_ALIASES = {
  "0": 0, sun: 0, sunday: 0,
  "1": 1, mon: 1, monday: 1,
  "2": 2, tue: 2, tues: 2, tuesday: 2,
  "3": 3, wed: 3, wednesday: 3,
  "4": 4, thu: 4, thur: 4, thurs: 4, thursday: 4,
  "5": 5, fri: 5, friday: 5,
  "6": 6, sat: 6, saturday: 6
};

var DAY_EXPORT_KEYS = {
  0: "sunday",
  1: "monday",
  2: "tuesday",
  3: "wednesday",
  4: "thursday",
  5: "friday",
  6: "saturday"
};

function stripJsonCodeFence(text) {
  var s = String(text || "").trim();
  if (s.indexOf("```") === 0) {
    s = s.replace(/^```[a-zA-Z0-9_-]*\s*\r?\n?/, "");
    s = s.replace(/\r?\n?```\s*$/, "");
  }
  return s.trim();
}

function normalizeExerciseCategory(rawCat, exName) {
  var valid = typeof CATS !== "undefined" ? CATS.slice(1) : ["Chest", "Back", "Legs", "Shoulders", "Arms", "Core", "Cardio"];
  if (typeof rawCat === "string" && rawCat.trim()) {
    var lower = rawCat.trim().toLowerCase();
    for (var i = 0; i < valid.length; i++) {
      if (valid[i].toLowerCase() === lower) return valid[i];
    }
    if (/cardio|run|walk|cycl|bik|row|swim|hiit|conditioning/.test(lower)) return "Cardio";
    if (/chest|pec/.test(lower)) return "Chest";
    if (/back|lat|trap|rhomboid/.test(lower)) return "Back";
    if (/leg|quad|hamstring|glute|calf|calves|lower/.test(lower)) return "Legs";
    if (/shoulder|delt/.test(lower)) return "Shoulders";
    if (/arm|bicep|tricep|forearm/.test(lower)) return "Arms";
    if (/core|ab|oblique/.test(lower)) return "Core";
  }
  if (typeof exName === "string" && exName.trim()) {
    var n = exName.toLowerCase();
    if (/treadmill|run|jog|cycl|bike|elliptical|stair|swim|cardio|jump rope|sprint/.test(n)) return "Cardio";
    if (/plank|crunch|sit-up|situp|ab |abs|leg raise|knee raise|russian twist|hollow/.test(n)) return "Core";
    if (/squat|lunge|leg press|leg curl|leg extension|calf|rdl|romanian deadlift|hip thrust|split squat/.test(n)) return "Legs";
    if (/curl|tricep|pushdown|skull crusher|dip|extension/.test(n)) return "Arms";
    if (/lateral raise|shoulder press|ohp|overhead press|face pull|rear delt|arnold/.test(n)) return "Shoulders";
    if (/deadlift|pull-up|pullup|chin-up|pulldown|row|shrug/.test(n)) return "Back";
  }
  return "Chest";
}

function makeCustomExerciseId(name, usedIds) {
  var slug = String(name || "exercise")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || "exercise";
  var base = "custom-" + slug + "-" + Date.now();
  var candidate = base;
  var suffix = 2;
  while (usedIds[candidate]) {
    candidate = base + "-" + suffix;
    suffix++;
  }
  usedIds[candidate] = true;
  return candidate;
}

function parseTimetableJson(rawText) {
  var cleaned = stripJsonCodeFence(rawText);
  if (!cleaned) {
    return { ok: false, error: "Paste JSON or upload a .json file first." };
  }

  var parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    return { ok: false, error: "Invalid JSON syntax: " + err.message };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, error: "Top-level JSON must be an object keyed by day names (e.g. \"monday\", \"tuesday\")." };
  }

  // Build lookup tables for existing exercises without mutating state
  var existingList = allExercises();
  var byId = {};
  var byName = {};
  var usedIds = {};
  for (var i = 0; i < existingList.length; i++) {
    var ex = existingList[i];
    if (!ex) continue;
    byId[ex.id] = ex;
    byName[ex.name.trim().toLowerCase()] = ex;
    usedIds[ex.id] = true;
  }

  var newExercises = [];
  var pendingByName = {};

  function resolveExerciseItem(item) {
    var rawName = "";
    var rawId = "";
    var rawCat = "";

    if (typeof item === "string") {
      rawName = item.trim();
      rawId = rawName;
    } else if (isPlainObject(item)) {
      rawId = typeof item.id === "string" ? item.id.trim() : "";
      rawName = typeof item.name === "string" ? item.name.trim() : (typeof item.exercise === "string" ? item.exercise.trim() : "");
      rawCat = typeof item.category === "string" ? item.category : (typeof item.cat === "string" ? item.cat : "");
    } else {
      return null;
    }

    if (!rawId && !rawName) return null;

    if (rawId && byId[rawId]) return byId[rawId];
    var nameKey = (rawName || rawId).toLowerCase();
    if (byName[nameKey]) return byName[nameKey];
    if (pendingByName[nameKey]) return pendingByName[nameKey];

    var finalName = rawName || rawId;
    var cat = normalizeExerciseCategory(rawCat, finalName);
    var newEx = {
      id: makeCustomExerciseId(finalName, usedIds),
      name: finalName,
      cat: cat
    };
    pendingByName[nameKey] = newEx;
    newExercises.push(newEx);
    return newEx;
  }

  var days = {};
  for (var d = 0; d <= 6; d++) {
    days[d] = { present: false, label: "", ids: [], names: [] };
  }

  var matchedDayCount = 0;

  // Support { weeklyPlan: {...}, dayLabels?: {...} } (Iron Log backup or raw format)
  if (isPlainObject(parsed.weeklyPlan)) {
    var wpKeys = Object.keys(parsed.weeklyPlan);
    for (var wk = 0; wk < wpKeys.length; wk++) {
      var wKey = wpKeys[wk];
      if (UNSAFE_KEYS[wKey]) continue;
      var wIdx = DAY_KEY_ALIASES[String(wKey).trim().toLowerCase()];
      if (wIdx === undefined) continue;
      matchedDayCount++;
      days[wIdx].present = true;
      var lblSrc = isPlainObject(parsed.dayLabels) ? (parsed.dayLabels[wKey] || parsed.dayLabels[wIdx]) : "";
      days[wIdx].label = typeof lblSrc === "string" ? lblSrc.trim() : "";
      var wArr = Array.isArray(parsed.weeklyPlan[wKey]) ? parsed.weeklyPlan[wKey] : [];
      var seenW = {};
      for (var wi = 0; wi < wArr.length; wi++) {
        var resolvedW = resolveExerciseItem(wArr[wi]);
        if (resolvedW && !seenW[resolvedW.id]) {
          seenW[resolvedW.id] = true;
          days[wIdx].ids.push(resolvedW.id);
          days[wIdx].names.push(resolvedW.name);
        }
      }
    }
  } else {
    var rootObj = parsed;
    if (isPlainObject(parsed.days)) rootObj = parsed.days;
    else if (isPlainObject(parsed.timetable)) rootObj = parsed.timetable;
    else if (isPlainObject(parsed.schedule)) rootObj = parsed.schedule;

    var keys = Object.keys(rootObj);
    for (var k = 0; k < keys.length; k++) {
      var rawKey = keys[k];
      if (UNSAFE_KEYS[rawKey]) continue;
      var dayIdx = DAY_KEY_ALIASES[String(rawKey).trim().toLowerCase()];
      if (dayIdx === undefined) continue;

      matchedDayCount++;
      days[dayIdx].present = true;
      var val = rootObj[rawKey];
      var exList = [];

      if (Array.isArray(val)) {
        exList = val;
      } else if (isPlainObject(val)) {
        if (typeof val.label === "string") {
          days[dayIdx].label = val.label.trim();
        } else if (typeof val.focus === "string") {
          days[dayIdx].label = val.focus.trim();
        }
        if (Array.isArray(val.exercises)) {
          exList = val.exercises;
        } else if (Array.isArray(val.workouts)) {
          exList = val.workouts;
        } else if (Array.isArray(val.items)) {
          exList = val.items;
        } else if (val.exercises !== undefined && val.exercises !== null) {
          return { ok: false, error: "Day \"" + rawKey + "\" has an invalid \"exercises\" field (must be an array)." };
        }
      } else if (val !== null) {
        return { ok: false, error: "Day \"" + rawKey + "\" must be an object { label, exercises } or an array." };
      }

      var seen = {};
      for (var ei = 0; ei < exList.length; ei++) {
        var resolved = resolveExerciseItem(exList[ei]);
        if (resolved && !seen[resolved.id]) {
          seen[resolved.id] = true;
          days[dayIdx].ids.push(resolved.id);
          days[dayIdx].names.push(resolved.name);
        }
      }
    }
  }

  if (matchedDayCount === 0) {
    return {
      ok: false,
      error: "No valid days found. Use keys like \"monday\", \"tuesday\", ..., \"sunday\" (or \"0\"–\"6\")."
    };
  }

  var activeDays = 0;
  var totalExercises = 0;
  for (var dd = 0; dd <= 6; dd++) {
    if (days[dd].ids.length > 0) activeDays++;
    totalExercises += days[dd].ids.length;
  }

  return {
    ok: true,
    days: days,
    newExercises: newExercises,
    matchedDayCount: matchedDayCount,
    activeDays: activeDays,
    totalExercises: totalExercises
  };
}

function applyTimetableImport(parsedResult, mode) {
  if (!parsedResult || !parsedResult.ok) return false;
  var replaceAll = mode !== "merge";

  if (parsedResult.newExercises && parsedResult.newExercises.length > 0) {
    for (var i = 0; i < parsedResult.newExercises.length; i++) {
      state.customExercises.push(parsedResult.newExercises[i]);
    }
  }

  for (var d = 0; d <= 6; d++) {
    var dayInfo = parsedResult.days[d];
    if (replaceAll || dayInfo.present) {
      state.weeklyPlan[d] = dayInfo.present ? dayInfo.ids.slice() : [];
      state.dayLabels[d] = dayInfo.present ? dayInfo.label : "";
    }
  }

  invalidateExCache();
  forceSave();
  return true;
}

function buildTimetableExportObject() {
  var out = {};
  var order = typeof PLAN_DAY_ORDER !== "undefined" ? PLAN_DAY_ORDER : [1, 2, 3, 4, 5, 6, 0];
  var defaultIds = {};
  if (typeof DEFAULT_EXERCISES !== "undefined") {
    for (var i = 0; i < DEFAULT_EXERCISES.length; i++) {
      defaultIds[DEFAULT_EXERCISES[i].id] = true;
    }
  }

  for (var dIdx = 0; dIdx < order.length; dIdx++) {
    var d = order[dIdx];
    var key = DAY_EXPORT_KEYS[d];
    var ids = state.weeklyPlan[d] || [];
    var exOut = [];
    for (var j = 0; j < ids.length; j++) {
      var ex = exById(ids[j]);
      if (!ex) continue;
      if (defaultIds[ex.id]) {
        exOut.push(ex.name);
      } else {
        exOut.push({ name: ex.name, category: ex.cat });
      }
    }
    out[key] = {
      label: state.dayLabels[d] || "",
      exercises: exOut
    };
  }
  return out;
}

var TIMETABLE_EXAMPLE_JSON = JSON.stringify(
  {
    monday: {
      label: "Push",
      exercises: [
        "Barbell Bench Press",
        "Shoulder Press Machine",
        { name: "Cable Lateral Raise", category: "Shoulders" },
        "Tricep Pushdown"
      ]
    },
    tuesday: {
      label: "Pull",
      exercises: ["Lat Pulldown / Alternative", "Seated Row Machine", "Barbell Curl"]
    },
    wednesday: {
      label: "Rest",
      exercises: []
    },
    thursday: {
      label: "Legs",
      exercises: ["Barbell Back Squat", "Romanian Deadlift", "Seated Leg Curl", "Calf Raise Machine"]
    },
    friday: {
      label: "Upper",
      exercises: ["Incline Chest Press Machine", "Assisted Pull-up Machine", "Face Pull"]
    },
    saturday: {
      label: "Cardio & Core",
      exercises: ["Incline Treadmill Walk", "Plank", "Cable Crunch"]
    },
    sunday: {
      label: "Rest",
      exercises: []
    }
  },
  null,
  2
);

function buildTimetableLlmPrompt() {
  var names = (typeof DEFAULT_EXERCISES !== "undefined" ? DEFAULT_EXERCISES : []).map(function (e) {
    return e.name;
  });
  var cats = typeof CATS !== "undefined" ? CATS.slice(1).join(", ") : "Chest, Back, Legs, Shoulders, Arms, Core, Cardio";
  return [
    "Create my weekly gym timetable as raw JSON only (no extra explanation) using this exact structure:",
    "",
    "{",
    "  \"monday\": {",
    "    \"label\": \"Push\",",
    "    \"exercises\": [",
    "      \"Barbell Bench Press\",",
    "      { \"name\": \"Custom Exercise Name\", \"category\": \"Chest\" }",
    "    ]",
    "  },",
    "  \"tuesday\": { \"label\": \"Pull\", \"exercises\": [\"Lat Pulldown / Alternative\"] },",
    "  \"wednesday\": { \"label\": \"Rest\", \"exercises\": [] },",
    "  \"thursday\": { \"label\": \"Legs\", \"exercises\": [\"Barbell Back Squat\"] },",
    "  \"friday\": { \"label\": \"Upper\", \"exercises\": [] },",
    "  \"saturday\": { \"label\": \"Rest\", \"exercises\": [] },",
    "  \"sunday\": { \"label\": \"Rest\", \"exercises\": [] }",
    "}",
    "",
    "Rules:",
    "- Day keys must be lowercase English weekday names: monday, tuesday, wednesday, thursday, friday, saturday, sunday.",
    "- Each day has \"label\" (short split name like Push, Pull, Legs, Rest) and \"exercises\" (array).",
    "- Prefer these built-in exercise names as plain strings when they fit: " + names.join("; ") + ".",
    "- For any exercise not in that list, use an object {\"name\": \"...\", \"category\": \"...\"} where category is one of: " + cats + ".",
    "",
    "My split / goals: [DESCRIBE YOUR DAYS, SPLIT, AND GOALS HERE]"
  ].join("\n");
}
