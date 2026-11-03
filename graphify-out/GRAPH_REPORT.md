# Graph Report - GYMTRACKER  (2026-11-03)

## Corpus Check
- 7 files · ~9,208 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 2, .css 1)

## Summary
- 66 nodes · 94 edges · 11 communities (5 shown, 6 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 8 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cdc2fd37`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- sheets.js
- manifest.json
- setupSheetDrag
- views.js
- bestHistoricalWeightFor
- allExercises
- invalidateExCache
- sw.js

## God Nodes (most connected - your core abstractions)
1. `setupSheetDrag()` - 8 edges
2. `refreshViews()` - 7 edges
3. `openDetail()` - 6 edges
4. `renderSetsUI()` - 6 edges
5. `renderPickerList()` - 5 edges
6. `end()` - 5 edges
7. `openSheet()` - 4 edges
8. `closeSheets()` - 4 edges
9. `renderPRBanner()` - 4 edges
10. `openVideoSheet()` - 4 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (11 total, 6 thin omitted)

### Community 1 - "sheets.js"
Cohesion: 0.36
Nodes (11): getYouTubeEmbedUrl(), openDetail(), openPicker(), openSheet(), openVideoSheet(), renderPickerList(), renderPRBanner(), renderSetsUI() (+3 more)

### Community 2 - "manifest.json"
Cohesion: 0.20
Nodes (9): background_color, display, icons, name, orientation, scope, short_name, start_url (+1 more)

### Community 3 - "setupSheetDrag"
Cohesion: 0.31
Nodes (10): closeSheets(), closeVideoSheet(), handleSaveNewExercise(), setupSheetDrag(), end(), move(), onMouseMove(), onMouseUp() (+2 more)

### Community 4 - "views.js"
Cohesion: 0.46
Nodes (7): refreshViews(), renderAnalyticsView(), renderLibraryView(), renderPlanView(), renderPRView(), renderSettingsView(), renderTodayView()

### Community 5 - "bestHistoricalWeightFor"
Cohesion: 0.67
Nodes (3): bestHistoricalWeightFor(), todayStr(), toKg()

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `setupSheetDrag()` connect `setupSheetDrag` to `sheets.js`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `setupSheetDrag()` (e.g. with `onMouseMove()` and `onMouseUp()`) actually correct?**
  _`setupSheetDrag()` has 4 INFERRED edges - model-reasoned connections that need verification._