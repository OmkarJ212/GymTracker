# Graph Report - GYMTRACKER  (2026-11-03)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 64 nodes · 89 edges · 11 communities (5 shown, 6 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7f9d6575`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 7
- Community 8
- Community 9

## God Nodes (most connected - your core abstractions)
1. `refreshViews()` - 7 edges
2. `openDetail()` - 6 edges
3. `renderSetsUI()` - 6 edges
4. `setupSheetDrag()` - 6 edges
5. `renderPickerList()` - 5 edges
6. `openSheet()` - 4 edges
7. `openVideoSheet()` - 4 edges
8. `renderPRBanner()` - 4 edges
9. `closeSheets()` - 4 edges
10. `end()` - 4 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (11 total, 6 thin omitted)

### Community 1 - "Community 1"
Cohesion: 0.36
Nodes (11): getYouTubeEmbedUrl(), openDetail(), openPicker(), openSheet(), openVideoSheet(), renderPickerList(), renderPRBanner(), renderSetsUI() (+3 more)

### Community 2 - "Community 2"
Cohesion: 0.20
Nodes (9): background_color, display, icons, name, orientation, scope, short_name, start_url (+1 more)

### Community 3 - "Community 3"
Cohesion: 0.33
Nodes (8): closeSheets(), closeVideoSheet(), handleSaveNewExercise(), setupSheetDrag(), end(), move(), onMouseMove(), onMouseUp()

### Community 4 - "Community 4"
Cohesion: 0.46
Nodes (7): refreshViews(), renderAnalyticsView(), renderLibraryView(), renderPlanView(), renderPRView(), renderSettingsView(), renderTodayView()

### Community 5 - "Community 5"
Cohesion: 0.67
Nodes (3): bestHistoricalWeightFor(), todayStr(), toKg()

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `setupSheetDrag()` connect `Community 3` to `Community 1`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `setupSheetDrag()` (e.g. with `end()` and `onMouseMove()`) actually correct?**
  _`setupSheetDrag()` has 3 INFERRED edges - model-reasoned connections that need verification._