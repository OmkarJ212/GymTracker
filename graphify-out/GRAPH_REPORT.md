# Graph Report - GYMTRACKER  (2026-12-03)

## Corpus Check
- 11 files · ~34,473 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 4, .cff 1)

## Summary
- 127 nodes · 181 edges · 14 communities (11 shown, 3 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 12 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f1f7634c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- story.mjs
- storage.js
- sheets.js
- manifest.json
- snapshot.mjs
- setupSheetDrag
- views.js
- interface
- sw.js
- resolveExerciseItem
- applyTimetableImport
- allExercises

## God Nodes (most connected - your core abstractions)
1. `setupSheetDrag()` - 8 edges
2. `resolveExerciseItem()` - 7 edges
3. `refreshViews()` - 7 edges
4. `openDetail()` - 6 edges
5. `renderSetsUI()` - 6 edges
6. `normalizePlanEntry()` - 6 edges
7. `parseTimetableJson()` - 6 edges
8. `openSheet()` - 5 edges
9. `renderPickerList()` - 5 edges
10. `end()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `renderPlanView()` --indirect_call--> `openImportTimetableSheet()`  [INFERRED]
  js/views.js → js/sheets.js

## Import Cycles
- None detected.

## Communities (14 total, 3 thin omitted)

### Community 0 - "story.mjs"
Cohesion: 0.08
Nodes (17): args, chrome, file, frames, [frameX = 0, frameY = 0, frameWidth = 960], html, [input, out], padLeft (+9 more)

### Community 1 - "storage.js"
Cohesion: 0.14
Nodes (5): bestHistoricalWeightFor(), findPlanEntry(), planEntryId(), todayStr(), toKg()

### Community 2 - "sheets.js"
Cohesion: 0.24
Nodes (15): copyTextWithFeedback(), fallbackCopy(), getYouTubeEmbedUrl(), openDetail(), openImportTimetableSheet(), openPicker(), openSheet(), openVideoSheet() (+7 more)

### Community 3 - "manifest.json"
Cohesion: 0.20
Nodes (9): background_color, display, icons, name, orientation, scope, short_name, start_url (+1 more)

### Community 4 - "snapshot.mjs"
Cohesion: 0.22
Nodes (3): args, chrome, [url, out, label]

### Community 5 - "setupSheetDrag"
Cohesion: 0.31
Nodes (10): closeSheets(), closeVideoSheet(), handleSaveNewExercise(), setupSheetDrag(), end(), move(), onMouseMove(), onMouseUp() (+2 more)

### Community 6 - "views.js"
Cohesion: 0.42
Nodes (8): exportTimetableJson(), refreshViews(), renderAnalyticsView(), renderLibraryView(), renderPlanView(), renderPRView(), renderSettingsView(), renderTodayView()

### Community 7 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 11 - "resolveExerciseItem"
Cohesion: 0.24
Nodes (12): isPlainObject(), loadState(), makeCustomExerciseId(), normalizeExerciseCategory(), normalizePlanEntry(), normalizePlanReps(), normalizePlanSets(), parseTimetableJson() (+4 more)

### Community 12 - "applyTimetableImport"
Cohesion: 0.40
Nodes (5): applyTimetableImport(), forceSave(), invalidateExCache(), invalidatePrMemo(), save()

### Community 13 - "allExercises"
Cohesion: 0.67
Nodes (3): allExercises(), buildTimetableExportObject(), exById()

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `openImportTimetableSheet()` connect `sheets.js` to `views.js`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `setupSheetDrag()` (e.g. with `onMouseMove()` and `onMouseUp()`) actually correct?**
  _`setupSheetDrag()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `story.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.08333333333333333 - nodes in this community are weakly interconnected._
- **Why does `renderPlanView()` connect `views.js` to `sheets.js`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `storage.js` be split into smaller, more focused modules?**
  _Cohesion score 0.13970588235294118 - nodes in this community are weakly interconnected._
- **Why does `setupSheetDrag()` connect `setupSheetDrag` to `sheets.js`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._