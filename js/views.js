/**
 * Iron Log - View Renderers (Today, Weekly Plan, Analytics, PRs, Library, Settings)
 */

/* ---------------- Today's Session View ---------------- */
function renderTodayView() {
  var todayIdx = new Date().getDay();
  var planEntries = state.weeklyPlan[todayIdx] || [];
  var planMap = {};
  var planIds = [];
  planEntries.forEach(function (entry) {
    var id = planEntryId(entry);
    if (id && !planMap[id]) {
      planMap[id] = typeof entry === "string" ? { id: id, sets: null, reps: null } : entry;
      planIds.push(id);
    }
  });
  var tStr = todayStr();
  var label = state.dayLabels[todayIdx] ? " — " + state.dayLabels[todayIdx] : "";

  var todayTitleLabel = document.getElementById("todayTitleLabel");
  if (todayTitleLabel) {
    todayTitleLabel.textContent = "Scheduled for " + DAY_NAMES_FULL[todayIdx] + label;
  }

  var extraIds = [];
  Object.keys(state.logs).forEach(function (exId) {
    if (planIds.indexOf(exId) === -1 && extraIds.indexOf(exId) === -1) {
      var arr = state.logs[exId] || [];
      var hasTodayLog = arr.some(function (sess) {
        return sess.date === tStr && sess.sets && sess.sets.length > 0;
      });
      if (hasTodayLog) extraIds.push(exId);
    }
  });

  var allTodayIds = planIds.concat(extraIds);
  // Filter only valid existing exercises to prevent orphaned custom exercises from breaking totalCount
  var validTodayIds = allTodayIds.filter(function (id) {
    return !!exById(id);
  });

  var completedCount = 0;
  var listEl = document.getElementById("todayExerciseList");
  if (!listEl) return;
  listEl.innerHTML = "";

  if (!validTodayIds.length) {
    listEl.innerHTML =
      '<div class="rest-card">' +
      '<div class="rest-icon-wrap">' +
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M18 8h1a4 4 0 0 1 0 8h-1"></path>' +
      '<path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path>' +
      '<line x1="6" y1="1" x2="6" y2="4"></line>' +
      '<line x1="10" y1="1" x2="10" y2="4"></line>' +
      '<line x1="14" y1="1" x2="14" y2="4"></line>' +
      '</svg>' +
      '</div>' +
      '<div class="rest-content">' +
      '<div class="rest-title">Rest &amp; Recovery</div>' +
      '<div class="rest-desc">Nothing scheduled for today. Take time to rest and grow, or start a freestyle exercise below if you are training.</div>' +
      '</div>' +
      '</div>';
  } else {
    validTodayIds.forEach(function (id) {
      var ex = exById(id);
      if (!ex) return;

      var isExtra = planIds.indexOf(id) === -1;
      var planEntry = !isExtra ? planMap[id] : null;
      var targetText = planEntry ? formatPlanTarget(planEntry) : "";
      var arr = state.logs[ex.id] || [];
      var sess = arr.find(function (s) {
        return s.date === tStr;
      });
      var hasLogged = sess && sess.sets && sess.sets.length > 0;
      if (hasLogged) completedCount++;

      var card = document.createElement("div");
      card.className = "today-ex-card";
      card.setAttribute("data-exid", ex.id);

      var categoryBadge =
        escapeHtml(ex.cat) +
        (isExtra
          ? ' · <span style="color:var(--accent);">Freestyle</span>'
          : " · Scheduled" + (targetText ? ' · <span class="today-target-pill">' + escapeHtml(targetText) + "</span>" : ""));

      var doneBadgeText = "";
      if (hasLogged) {
        doneBadgeText =
          planEntry && planEntry.sets
            ? sess.sets.length + " / " + planEntry.sets + " Sets"
            : sess.sets.length + " Sets Done";
      }

      var cardHtml =
        '<div class="today-ex-head">' +
        "<div>" +
        '<div class="today-ex-name">' +
        escapeHtml(ex.name) +
        "</div>" +
        '<div class="today-ex-cat">' +
        categoryBadge +
        "</div>" +
        "</div>" +
        "<div>" +
        (hasLogged
          ? '<span class="badge badge-done"><svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block; vertical-align:-1px; margin-right:4px;"><polyline points="20 6 9 17 4 12"></polyline></svg>' + doneBadgeText + "</span>"
          : '<span class="badge badge-pending">Tap to Log</span>') +
        "</div>" +
        "</div>";

      if (hasLogged) {
        cardHtml += '<table class="inline-table">';
        sess.sets.forEach(function (s, idx) {
          var setDesc = "";
          if (isCardio(ex)) {
            setDesc = s.t + " mins";
            if (s.s > 0) setDesc += " @" + s.s + " km/h";
            if (s.g !== undefined && s.g !== "") setDesc += " (" + s.g + "% grade)";
          } else {
            var wKg = toKg(s.w, s.unit);
            setDesc =
              round1(fromKg(wKg, state.unit)) +
              " " +
              state.unit +
              " × " +
              s.r +
              " reps";
          }
          cardHtml +=
            '<tr><td class="s-idx">Set ' +
            (idx + 1) +
            '</td><td class="s-val">' +
            escapeHtml(setDesc) +
            "</td></tr>";
        });
        cardHtml += "</table>";
      }

      card.innerHTML = cardHtml;
      listEl.appendChild(card);
    });
  }

  var totalCount = validTodayIds.length;
  var fillEl = document.getElementById("todayProgressFill");
  var barEl = fillEl ? fillEl.parentElement : null;

  if (totalCount === 0) {
    document.getElementById("todayProgressText").innerHTML =
      'Rest Day <span style="font-size:14px; font-weight:600; color:var(--text-faint);">· Active Recovery</span>';
    if (barEl) barEl.style.display = "none";
  } else {
    if (barEl) barEl.style.display = "block";
    document.getElementById("todayProgressText").innerHTML =
      completedCount + " <span>/ " + totalCount + " Done</span>";
    var pct = Math.round((completedCount / totalCount) * 100);
    fillEl.style.width = pct + "%";
  }

  var badgeEl = document.getElementById("todayProgressBadge");
  if (badgeEl) {
    if (totalCount === 0) {
      badgeEl.textContent = "Rest Day";
      badgeEl.style.color = "var(--text-dim)";
      badgeEl.style.background = "var(--surface2)";
    } else if (completedCount >= totalCount) {
      badgeEl.textContent = "Complete";
      badgeEl.style.color = "var(--accent)";
      badgeEl.style.background = "var(--accent-subtle)";
    } else {
      var pctDone = Math.round((completedCount / totalCount) * 100);
      badgeEl.textContent = pctDone + "% Done";
      badgeEl.style.color = "var(--accent)";
      badgeEl.style.background = "var(--accent-subtle)";
    }
  }
}

var todayListWrap = document.getElementById("todayExerciseList");
todayListWrap.addEventListener("click", function (e) {
  var card = e.target.closest(".today-ex-card");
  if (!card) return;
  var exId = card.getAttribute("data-exid");
  var ex = exById(exId);
  if (ex) {
    openDetail(ex, todayStr());
  }
});

var freestyleBtn = document.getElementById("freestyleBtn");
if (freestyleBtn) {
  freestyleBtn.onclick = function (e) {
    e.preventDefault();
    e.stopPropagation();
    openPicker(new Date().getDay(), true);
  };
}

function exportTimetableJson() {
  var payload = JSON.stringify(buildTimetableExportObject(), null, 2);
  var blob = new Blob([payload], { type: "application/json" });
  var blobUrl = URL.createObjectURL(blob);
  var dlNode = document.createElement("a");
  dlNode.setAttribute("href", blobUrl);
  dlNode.setAttribute("download", "ironlog_timetable_" + todayStr() + ".json");
  document.body.appendChild(dlNode);
  dlNode.click();
  dlNode.remove();
  setTimeout(function () {
    URL.revokeObjectURL(blobUrl);
  }, 1000);
}

/* ---------------- Weekly Plan View ---------------- */
function renderPlanView() {
  var planView = document.getElementById("viewPlan");
  var todayIdx = new Date().getDay();
  var animateImport = !!window.planJustImported;
  window.planJustImported = false;
  planView.innerHTML = "";

  var toolbar = document.createElement("div");
  toolbar.className = "plan-toolbar";
  toolbar.innerHTML =
    '<button type="button" class="plan-tool-btn plan-tool-btn-accent" id="planImportJsonBtn">' +
    '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>' +
    '<span>Import JSON Timetable</span>' +
    "</button>" +
    '<button type="button" class="plan-tool-btn" id="planExportJsonBtn">' +
    '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>' +
    '<span>Export JSON</span>' +
    "</button>";
  planView.appendChild(toolbar);

  var importBtn = toolbar.querySelector("#planImportJsonBtn");
  var exportBtn = toolbar.querySelector("#planExportJsonBtn");
  if (importBtn) {
    importBtn.addEventListener("click", openImportTimetableSheet);
  }
  if (exportBtn) {
    exportBtn.addEventListener("click", exportTimetableJson);
  }

  PLAN_DAY_ORDER.forEach(function (dayIdx, orderIdx) {
    var card = document.createElement("div");
    card.className = "day-card" + (dayIdx === todayIdx ? " is-today" : "") + (animateImport ? " is-imported" : "");
    if (animateImport) {
      card.style.animationDelay = (orderIdx * 24) + "ms";
    }

    var dateStr = getDateForDayIndex(dayIdx);
    var head = document.createElement("div");
    head.className = "day-card-head";
    head.innerHTML =
      '<div class="day-name">' +
      DAY_NAMES_FULL[dayIdx] +
      ' <span style="font-size:12px; font-weight:600; color:var(--text-dim);">(' +
      fmtDateShort(dateStr) +
      ")</span>" +
      (dayIdx === todayIdx ? '<span class="today-dot"></span>' : "") +
      "</div>";

    var labelInput = document.createElement("input");
    labelInput.className = "day-label-input";
    labelInput.placeholder = "Add label";
    labelInput.title = "Set focus (e.g. Push, Pull, Legs)";
    labelInput.value = state.dayLabels[dayIdx] || "";
    labelInput.addEventListener("input", function () {
      state.dayLabels[dayIdx] = labelInput.value;
      save();
    });
    head.appendChild(labelInput);
    card.appendChild(head);

    var rawEntries = state.weeklyPlan[dayIdx] || [];
    // Clean up any deleted exercise IDs and normalize legacy string entries
    var validEntries = [];
    rawEntries.forEach(function (rawItem, rawIdx) {
      var entry = typeof rawItem === "string" ? normalizePlanEntry(rawItem) : rawItem;
      if (!entry) return;
      var ex = exById(entry.id);
      if (!ex) return;
      if (typeof rawItem === "string") {
        state.weeklyPlan[dayIdx][rawIdx] = entry;
      }
      validEntries.push({ entry: entry, ex: ex });
    });

    if (validEntries.length) {
      var listWrap = document.createElement("div");
      listWrap.className = "day-plan-list";
      var tableRows = [];

      validEntries.forEach(function (pair) {
        var entry = pair.entry;
        var ex = pair.ex;
        var id = ex.id;

        var row = document.createElement("div");
        row.className = "day-plan-row";

        var nameBtn = document.createElement("button");
        nameBtn.type = "button";
        nameBtn.className = "day-plan-ex-btn";
        nameBtn.textContent = ex.name;
        nameBtn.title = "Tap to log " + ex.name;
        nameBtn.addEventListener("click", function () {
          openDetail(ex, dateStr);
        });
        row.appendChild(nameBtn);

        var targetsWrap = document.createElement("div");
        targetsWrap.className = "day-plan-targets";

        var setsInput = document.createElement("input");
        setsInput.type = "number";
        setsInput.min = "1";
        setsInput.max = "99";
        setsInput.inputMode = "numeric";
        setsInput.className = "plan-target-input plan-sets-input";
        setsInput.placeholder = "Sets";
        setsInput.title = "Planned sets";
        setsInput.setAttribute("aria-label", "Planned sets for " + ex.name);
        setsInput.value = entry.sets !== null && entry.sets !== undefined ? String(entry.sets) : "";

        var xSep = document.createElement("span");
        xSep.className = "plan-target-sep";
        xSep.textContent = "×";

        var repsInput = document.createElement("input");
        repsInput.type = "text";
        repsInput.maxLength = 24;
        repsInput.className = "plan-target-input plan-reps-input";
        repsInput.placeholder = isCardio(ex) ? "Duration" : "Reps";
        repsInput.title = isCardio(ex) ? "Planned duration or target" : "Planned reps (e.g. 8-12 or 10)";
        repsInput.setAttribute("aria-label", "Planned reps for " + ex.name);
        repsInput.value = entry.reps !== null && entry.reps !== undefined ? String(entry.reps) : "";

        [setsInput, repsInput].forEach(function (inp) {
          inp.addEventListener("click", function (e) { e.stopPropagation(); });
          inp.addEventListener("mousedown", function (e) { e.stopPropagation(); });
          inp.addEventListener("touchstart", function (e) { e.stopPropagation(); }, { passive: true });
        });

        setsInput.addEventListener("input", function () {
          entry.sets = normalizePlanSets(setsInput.value);
          save();
        });
        setsInput.addEventListener("blur", function () {
          entry.sets = normalizePlanSets(setsInput.value);
          setsInput.value = entry.sets !== null ? String(entry.sets) : "";
          forceSave();
        });

        repsInput.addEventListener("input", function () {
          entry.reps = normalizePlanReps(repsInput.value);
          save();
        });
        repsInput.addEventListener("blur", function () {
          entry.reps = normalizePlanReps(repsInput.value);
          repsInput.value = entry.reps !== null ? entry.reps : "";
          forceSave();
        });

        targetsWrap.appendChild(setsInput);
        targetsWrap.appendChild(xSep);
        targetsWrap.appendChild(repsInput);
        row.appendChild(targetsWrap);

        var rm = document.createElement("button");
        rm.type = "button";
        rm.className = "day-chip-del";
        rm.setAttribute("aria-label", "Remove exercise");
        rm.innerHTML = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
        rm.addEventListener("click", function (e) {
          e.stopPropagation();
          state.weeklyPlan[dayIdx] = (state.weeklyPlan[dayIdx] || []).filter(function (x) {
            return planEntryId(x) !== id;
          });
          forceSave();
          refreshViews();
        });
        row.appendChild(rm);

        listWrap.appendChild(row);

        var arr = state.logs[ex.id] || [];
        var daySession = arr.find(function (s) {
          return s.date === dateStr;
        });
        if (daySession && daySession.sets && daySession.sets.length > 0) {
          var setsSummary = [];
          var topSetKg = 0;
          var topSetDisp = "";

          if (isCardio(ex)) {
            var maxT = 0;
            daySession.sets.forEach(function (s) {
              var desc = s.t + "m";
              if (s.s > 0) desc += " @" + s.s + "km/h";
              if (s.g > 0) desc += " " + s.g + "%";
              setsSummary.push(desc);
              if (s.t >= maxT) {
                maxT = s.t;
                topSetDisp = desc;
              }
            });
          } else {
            daySession.sets.forEach(function (s) {
              var wKg = toKg(s.w, s.unit);
              var curDisp = round1(fromKg(wKg, state.unit));
              setsSummary.push(curDisp + "×" + s.r);
              if (wKg >= topSetKg) {
                topSetKg = wKg;
                topSetDisp = curDisp + " " + state.unit + " × " + s.r;
              }
            });
          }

          tableRows.push({
            name: ex.name,
            setsCount: daySession.sets.length,
            setsSummary: setsSummary.join(", "),
            top: topSetDisp
          });
        }
      });
      card.appendChild(listWrap);

      if (tableRows.length > 0) {
        var tableWrap = document.createElement("div");
        tableWrap.className = "day-table-wrap";
        var tHtml =
          '<table class="log-table">' +
          "<thead><tr><th>Exercise</th><th>Sets</th><th>Logged Data</th><th>Top Set</th></tr></thead>" +
          "<tbody>";
        tableRows.forEach(function (r) {
          tHtml +=
            '<tr><td class="col-ex">' +
            escapeHtml(r.name) +
            "</td><td>" +
            r.setsCount +
            '</td><td class="col-sets">' +
            escapeHtml(r.setsSummary) +
            '</td><td class="col-top">' +
            escapeHtml(r.top) +
            "</td></tr>";
        });
        tHtml += "</tbody></table>";
        tableWrap.innerHTML = tHtml;
        card.appendChild(tableWrap);
      }
    } else {
      var empty = document.createElement("div");
      empty.className = "day-empty";
      empty.textContent = "Rest day — nothing scheduled yet.";
      card.appendChild(empty);
    }

    var addBtn = document.createElement("button");
    addBtn.className = "day-add-btn";
    addBtn.textContent = "+ Add exercise";
    addBtn.addEventListener("click", function () {
      openPicker(dayIdx);
    });
    card.appendChild(addBtn);

    planView.appendChild(card);
  });
}

/* ---------------- Analytics View ---------------- */
function renderAnalyticsView() {
  var now = new Date();
  var todayStart = getStartOfDay(now);
  var todayTime = todayStart.getTime();

  var weeklyTonnage = 0;
  var max1RM = 0;
  var weeklyVols = [0, 0, 0, 0];

  Object.keys(state.logs).forEach(function (exId) {
    var ex = exById(exId);
    if (!ex || isCardio(ex)) return;

    var arr = state.logs[exId];
    if (!arr || !Array.isArray(arr)) return;

    arr.forEach(function (sess) {
      if (!sess || !sess.date || typeof sess.date !== "string" || !Array.isArray(sess.sets)) return;
      var parts = sess.date.split("-");
      if (parts.length !== 3) return;
      var sessTime = new Date(parts[0], parts[1] - 1, parts[2]).getTime();
      var daysDiff = Math.round((todayTime - sessTime) / 86400000);
      var isCurrentWeek = daysDiff >= 0 && daysDiff < 7;
      var bucket = daysDiff >= 0 && daysDiff < 28 ? 3 - Math.floor(daysDiff / 7) : -1;

      sess.sets.forEach(function (set) {
        var wKg = toKg(set.w, set.unit);
        var r = parseInt(set.r, 10) || 0;
        var vol = wKg * r;

        if (bucket >= 0 && bucket <= 3) {
          weeklyVols[bucket] += vol;
        }

        if (isCurrentWeek) {
          weeklyTonnage += vol;
        }

        // Est 1RM using exact Epley formula (for r=1, 1RM=w) across all history
        if (wKg > 0 && r > 0) {
          var e1RM = r === 1 ? wKg : wKg * (1 + r / 30);
          if (e1RM > max1RM) max1RM = e1RM;
        }
      });
    });
  });

  document.getElementById("analyticsTonnage").textContent =
    round1(fromKg(weeklyTonnage, state.unit)) + " " + state.unit;
  document.getElementById("analytics1RM").textContent =
    round1(fromKg(max1RM, state.unit)) + " " + state.unit;

  var chartEl = document.getElementById("volumeTrendChart");
  var maxVol = Math.max.apply(null, weeklyVols.concat([1]));
  var barsHtml = weeklyVols
    .map(function (vol, idx) {
      var h = Math.max(10, Math.round((vol / maxVol) * 65));
      var isCurrent = idx === 3;
      var lbl = isCurrent ? "This Wk" : "Wk -" + (3 - idx);
      return (
        '<div class="trend-bar-wrap"><div class="trend-bar ' +
        (isCurrent ? "current" : "") +
        '" style="height:' +
        h +
        'px"></div><div class="trend-lbl">' +
        lbl +
        "</div></div>"
      );
    })
    .join("");
  chartEl.innerHTML = barsHtml;
}

/* ---------------- Personal Records View ---------------- */
var prSearchTerm = "";
var prSearchEl = document.getElementById("prSearch");
if (prSearchEl) {
  prSearchEl.addEventListener(
    "input",
    debounce(function () {
      prSearchTerm = prSearchEl.value.trim().toLowerCase();
      renderPRView();
    }, 150)
  );
}

function renderPRView() {
  var prs = [];
  var bwKg = toKg(state.profile.weight || 0, state.unit);

  Object.keys(state.logs).forEach(function (exId) {
    var ex = exById(exId);
    if (!ex) return;
    var arr = state.logs[exId];
    if (!arr || arr.length === 0) return;

    if (isCardio(ex)) {
      var maxT = 0;
      var maxSpeed = 0;
      arr.forEach(function (sess) {
        if (!sess || !Array.isArray(sess.sets)) return;
        sess.sets.forEach(function (s) {
          if ((s.t || 0) > maxT) {
            maxT = s.t;
            maxSpeed = s.s || 0;
          }
        });
      });
      if (maxT > 0) {
        var cardioDisp = maxT + " mins" + (maxSpeed > 0 ? " @" + maxSpeed + " km/h" : "");
        prs.push({ ex: ex, val: maxT, disp: cardioDisp, bwDisp: "" });
      }
    } else {
      var maxWKg = 0;
      var topRepsAtMaxW = 0;
      var maxRepsBodyweight = 0;

      arr.forEach(function (sess) {
        if (!sess || !Array.isArray(sess.sets)) return;
        sess.sets.forEach(function (s) {
          var wKg = toKg(s.w, s.unit);
          var r = parseInt(s.r, 10) || 0;
          if (wKg > maxWKg) {
            maxWKg = wKg;
            topRepsAtMaxW = r;
          } else if (wKg === maxWKg && r > topRepsAtMaxW) {
            topRepsAtMaxW = r;
          }
          if (wKg === 0 && r > maxRepsBodyweight) {
            maxRepsBodyweight = r;
          }
        });
      });

      if (maxWKg > 0) {
        var bwRatio = bwKg > 0 ? (maxWKg / bwKg).toFixed(2) + "x BW" : "";
        var weightStr = round1(fromKg(maxWKg, state.unit)) + " " + state.unit;
        if (topRepsAtMaxW > 0) weightStr += " × " + topRepsAtMaxW + " reps";

        prs.push({
          ex: ex,
          val: maxWKg,
          disp: weightStr,
          bwDisp: bwRatio
        });
      } else if (maxRepsBodyweight > 0) {
        prs.push({
          ex: ex,
          val: maxRepsBodyweight,
          disp: maxRepsBodyweight + " reps",
          bwDisp: "Bodyweight"
        });
      }
    }
  });

  var filtered = prs.filter(function (pr) {
    return !prSearchTerm || pr.ex.name.toLowerCase().indexOf(prSearchTerm) > -1;
  });
  var listEl = document.getElementById("prListWrap");
  listEl.innerHTML = "";

  if (!filtered.length) {
    var isSearching = prSearchTerm.length > 0;
    listEl.innerHTML =
      '<div class="empty-state">' +
      '<div class="empty-icon">' +
      '<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>' +
      '</svg>' +
      '</div>' +
      '<div style="font-weight:700; color:var(--text); font-size:15px; margin-bottom:6px;">' +
      (isSearching ? "No Matching Records" : "No Personal Records Yet") +
      '</div>' +
      '<div style="font-size:13px; color:var(--text-dim); max-width:280px; margin:0 auto; line-height:1.45;">' +
      (isSearching
        ? "Try a different search term or clear the filter."
        : "Log your sets in Today's Session to automatically track your all-time PRs here.") +
      '</div>' +
      '</div>';
    return;
  }

  filtered.forEach(function (pr) {
    var div = document.createElement("div");
    div.className = "pr-card";
    var bwHtml = pr.bwDisp ? '<div class="pr-bw">' + escapeHtml(pr.bwDisp) + "</div>" : "";
    div.innerHTML =
      '<div class="pr-details"><h4>' +
      escapeHtml(pr.ex.name) +
      "</h4><p>" +
      escapeHtml(pr.ex.cat) +
      '</p></div><div><div class="pr-value">' +
      escapeHtml(pr.disp) +
      "</div>" +
      bwHtml +
      "</div>";

    div.addEventListener("click", function () {
      openDetail(pr.ex, todayStr());
    });
    listEl.appendChild(div);
  });
}

/* ---------------- Exercise Library View ---------------- */
var libActiveCat = "All";
var libSearchTerm = "";
var libChipsWrap = document.getElementById("libChips");

CATS.forEach(function (c) {
  var el = document.createElement("div");
  el.className = "chip" + (c === libActiveCat ? " active" : "");
  el.textContent = c;
  el.addEventListener("click", function () {
    libActiveCat = c;
    Array.from(libChipsWrap.children).forEach(function (ch) {
      ch.classList.remove("active");
    });
    el.classList.add("active");
    renderLibraryView();
  });
  libChipsWrap.appendChild(el);
});

var libSearchEl = document.getElementById("libSearch");
if (libSearchEl) {
  libSearchEl.addEventListener(
    "input",
    debounce(function () {
      libSearchTerm = libSearchEl.value.trim().toLowerCase();
      renderLibraryView();
    }, 150)
  );
}

function renderLibraryView() {
  var items = allExercises().filter(function (ex) {
    var catOk = libActiveCat === "All" || ex.cat === libActiveCat;
    var searchOk = !libSearchTerm || ex.name.toLowerCase().indexOf(libSearchTerm) > -1;
    return catOk && searchOk;
  });
  var libListWrap = document.getElementById("libListWrap");
  libListWrap.innerHTML = "";
  if (!items.length) {
    libListWrap.innerHTML =
      '<div class="empty-state"><div class="empty-icon"><svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg></div>No exercises found.<br>Try adding a custom one.</div>';
    return;
  }
  var byCat = {};
  items.forEach(function (ex) {
    (byCat[ex.cat] = byCat[ex.cat] || []).push(ex);
  });
  var order = libActiveCat === "All" ? CATS.slice(1) : [libActiveCat];

  order.forEach(function (cat) {
    var arr = byCat[cat];
    if (!arr || !arr.length) return;
    var label = document.createElement("div");
    label.className = "group-label";
    label.textContent = cat;
    libListWrap.appendChild(label);

    arr.forEach(function (ex) {
      var card = document.createElement("div");
      card.className = "ex-card";
      var actionHtml = '<div class="ex-actions">';
      actionHtml +=
        '<button class="btn-watch-lib" title="Watch Form Tutorial" aria-label="Watch Form Tutorial"><svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg></button>';
      if (ex.id.indexOf("custom-") === 0) {
        actionHtml +=
          '<button class="del-custom" data-id="' + escapeHtml(ex.id) + '" title="Delete" aria-label="Delete"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></button>';
      }
      actionHtml += "</div>";

      card.innerHTML =
        '<div class="ex-info"><div class="ex-name">' +
        escapeHtml(ex.name) +
        '</div><div class="ex-meta"><span>' +
        escapeHtml(ex.cat) +
        "</span></div></div>" +
        actionHtml;

      card.addEventListener("click", function (e) {
        if (e.target.closest(".del-custom")) {
          e.stopPropagation();
          if (confirm("Delete custom exercise '" + ex.name + "'?")) {
            state.customExercises = state.customExercises.filter(function (c) {
              return c.id !== ex.id;
            });
            // Clean up from weeklyPlan
            Object.keys(state.weeklyPlan).forEach(function (day) {
              state.weeklyPlan[day] = (state.weeklyPlan[day] || []).filter(function (x) {
                return planEntryId(x) !== ex.id;
              });
            });
            invalidateExCache();
            forceSave();
            refreshViews();
          }
          return;
        }

        if (e.target.closest(".btn-watch-lib")) {
          e.stopPropagation();
          openVideoSheet(ex);
          return;
        }

        // Tapping card opens exercise detail/history
        openDetail(ex, todayStr());
      });

      libListWrap.appendChild(card);
    });
  });
}

/* ---------------- Profile & Settings View ---------------- */
var profileNameInput = document.getElementById("profileName");
var profileWeightInput = document.getElementById("profileWeight");
var settingsUnitToggle = document.getElementById("settingsUnitToggle");

function renderSettingsView() {
  document.getElementById("profileUnitLbl").textContent = state.unit;
  profileNameInput.value = state.profile.name || "";
  profileWeightInput.value = state.profile.weight || "";

  if (settingsUnitToggle) {
    Array.from(settingsUnitToggle.children).forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-unit") === state.unit);
    });
  }

  // Update active state in theme buttons
  var themeBtns = document.querySelectorAll(".theme-opt");
  themeBtns.forEach(function (btn) {
    btn.classList.toggle("active", btn.getAttribute("data-theme-id") === state.theme);
  });
}

profileNameInput.addEventListener("input", function (e) {
  state.profile.name = e.target.value.trim();
  save();
});

profileWeightInput.addEventListener("input", function (e) {
  state.profile.weight = parseFloat(e.target.value) || 0;
  save();
});

if (settingsUnitToggle) {
  Array.from(settingsUnitToggle.children).forEach(function (btn) {
    btn.addEventListener("click", function () {
      var oldUnit = state.unit;
      var newUnit = btn.getAttribute("data-unit");
      if (oldUnit === newUnit) return;

      state.unit = newUnit;
      if (state.profile.weight) {
        state.profile.weight = round1(fromKg(toKg(state.profile.weight, oldUnit), newUnit));
      }
      save();
      renderUnitToggle();
      renderSettingsView();
      refreshViews();
    });
  });
}

/* ---------------- Theme Switching Listeners ---------------- */
var themeOpts = document.querySelectorAll(".theme-opt");
themeOpts.forEach(function (btn) {
  btn.addEventListener("click", function () {
    var themeId = btn.getAttribute("data-theme-id");
    if (!THEMES[themeId] || state.theme === themeId) return;
    state.theme = themeId;
    save();
    applyTheme(state.theme);
    renderSettingsView();
  });
});

var quickThemeToggleBtn = document.getElementById("themeQuickBtn");
if (quickThemeToggleBtn) {
  quickThemeToggleBtn.addEventListener("click", function () {
    var current = THEMES[state.theme] || THEMES[DEFAULT_THEME];
    var nextTheme = current.type === "light" ? "onyx-volt" : "nike-volt";
    state.theme = nextTheme;
    save();
    applyTheme(state.theme);
    renderSettingsView();
  });
}

document.getElementById("exportDataBtn").addEventListener("click", function () {
  var dataBlob = new Blob([JSON.stringify(state, null, 2)], {
    type: "application/json"
  });
  var blobUrl = URL.createObjectURL(dataBlob);
  var dlNode = document.createElement("a");
  dlNode.setAttribute("href", blobUrl);
  dlNode.setAttribute("download", "ironlog_backup_" + todayStr() + ".json");
  document.body.appendChild(dlNode);
  dlNode.click();
  dlNode.remove();
  setTimeout(function () {
    URL.revokeObjectURL(blobUrl);
  }, 1000);
});

document.getElementById("importDataInput").addEventListener("change", function (e) {
  var file = e.target.files[0];
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function (evt) {
    try {
      var importedState = JSON.parse(evt.target.result);
      if (isPlainObject(importedState) && isPlainObject(importedState.logs)) {
        state = sanitizeState(importedState);

        invalidateExCache();
        forceSave();
        alert("Data successfully imported!");
        location.reload();
      } else {
        alert("Invalid backup file format.");
      }
    } catch (err) {
      alert("Error parsing backup file.");
    } finally {
      e.target.value = "";
    }
  };
  reader.readAsText(file);
});

/* ---------------- Refresh All Active Views ---------------- */
function refreshViews() {
  var active = document.querySelector(".view.active");
  if (!active) return;
  switch (active.id) {
    case "viewToday":
      renderTodayView();
      break;
    case "viewPlan":
      renderPlanView();
      break;
    case "viewAnalytics":
      renderAnalyticsView();
      break;
    case "viewPR":
      renderPRView();
      break;
    case "viewLibrary":
      renderLibraryView();
      break;
    case "viewSettings":
      renderSettingsView();
      break;
  }
}
