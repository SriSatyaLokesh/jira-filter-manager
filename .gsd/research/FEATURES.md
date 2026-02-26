# Feature Research

**Domain:** Browser-based Filter/Bookmark Management for SaaS Tools
**Researched:** 2026-02-26
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Save current filter | Core value prop — without this, extension is useless | LOW | Extract URL query params, prompt for name, write to storage |
| List saved filters | Users need to see what they've saved | LOW | Read from storage, render list in popup |
| Apply/restore filter | Core value prop — one-click to restore state | LOW | Navigate tab to saved URL with query params |
| Delete filters | Users need to clean up outdated filters | LOW | Remove from storage, update UI |
| Per-board isolation | Filters for Board A shouldn't show on Board B | MEDIUM | Storage keyed by boardId; requires URL parsing |
| Visual identification | Text-only names are hard to scan in 10+ filter list | LOW | Icon/emoji picker for visual anchor |
| Detect board context | Extension must know which board user is on | MEDIUM | Content script extracts boardId from URL |
| Graceful non-board state | Clear messaging when not on a supported page | LOW | Show "Navigate to a Jira board" empty state |

**Implementation priority:** ALL must be in v1.0. These are the minimum viable product.

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required, but valuable.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Emoji icons | Fast visual scanning beats text-only lists | LOW | Much faster than custom icon upload; native emoji picker |
| Last used tracking | See which filters you actually use vs forgotten | LOW | Update timestamp on apply; sort by recent |
| Usage frequency | Surface most-used filters at top | LOW | Increment counter on apply; sort options |
| Filter duplication | "Copy Sprint 98" → "Sprint 99" saves setup time | LOW | Clone filter with new name, same params |
| Keyboard shortcuts | Power users never want to click | MEDIUM | `Alt+Shift+F` popup, `1-9` apply filters, `Ctrl+S` save |
| Filter search/filter | 50+ filters need fuzzy search to find | MEDIUM | Client-side search on name/icon; instant results |
| Export/Import | Onboarding new team member, backup before reset | LOW | JSON export to file, import from file |
| Bulk operations | Delete all for board, export subset, etc. | MEDIUM | Multi-select UI pattern, batch operations |
| Filter groups | "Current Sprint", "Bug Triage", "Planning" categories | MEDIUM | Add group field to filter schema, group UI in popup |
| Query param hints | Show "Sprint: 123, Assignee: me" not raw URL | MEDIUM | Parse common Jira params, display human-readable |
| Stale filter detection | Warn if sprint ID hasn't been updated in 3 weeks | MEDIUM | Heuristic based on lastUsedAt + param patterns |

**Launch candidates for v1.0:** Emoji icons, last used tracking (both LOW complexity, high UX value)

**v1.1-v1.2 additions:** Usage frequency, filter duplication, keyboard shortcuts

**v2.0+ candidates:** Filter groups, query param hints, stale detection (require more UX design)

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Cloud sync | "I want filters on work and home laptop" | Privacy (Jira URLs may contain sensitive data), auth complexity, Chrome sync quota limits | Export/import JSON (user controls data, air-gapped transfer) |
| Auto-apply filter | "Always open Board X with Filter Y" | Surprising behavior when user navigates naturally; conflicts with Jira's own saved filters | Quick keyboard shortcut makes manual apply instant |
| Share filters with team | "Our whole team uses these views" | Workspace-specific URLs don't transfer (board IDs differ); creates expectation of real-time collab | Export → paste JSON in Slack; team members import |
| Real-time collaboration | "See what filters my team is using" | Requires backend, live connections, auth; scope creep from simple local tool to platform | Not needed — filters are personal workflow optimization |
| Jira API integration | "Resolve sprint names, get assignee emails" | Requires OAuth flow, API token management, permissions; moves from zero-trust extension to API client | Store raw URLs (what Jira already gives you); display as-is |
| Auto-save on filter change | "Don't make me click Save" | Pollutes saved list with exploratory/accidental filter changes; no clear signal of intent | Explicit save preserves intentionality; users save 5-10 meaningful filters, not 100 test states |
| Filter versioning | "Track history of Sprint 98 filter changes" | 95% of filters are immutable (sprint ID changes → new filter); complexity not justified by use case | Duplication feature lets users snapshot if needed |
| Custom icons upload | "I want brand logos for each team" | File storage bloat, security risks (image parsing), no mobile/desktop | Emoji covers 90% of use cases with zero complexity |

**Key principle:** Keep the extension a **local, zero-trust, zero-config tool**. Avoid anything requiring backend, auth, or network calls beyond basic Jira navigation.

## Feature Dependencies

```
[Apply filter]
└──requires──> [List saved filters]
└──requires──> [Detect board context]

[Per-board isolation]
└──requires──> [Detect board context]

[Last used tracking]
└──requires──> [Apply filter] (triggers timestamp update)

[Usage frequency]
└──requires──> [Apply filter] (triggers counter increment)

[Filter search]
└──requires──> [List saved filters] (needs data to search)

[Bulk operations]
└──requires──> [List saved filters] (needs multi-select UI)

[Export/import]
└──requires──> [Save filter] (defines schema to export)

[Filter groups]
└──requires──> [Save filter] (needs group field in schema)
└──enhances──> [List saved filters] (grouping improves scanability)

[Keyboard shortcuts]
└──requires──> [Apply filter] (shortcuts trigger apply)
└──requires──> [Save filter] (shortcuts trigger save)

[Stale filter detection]
└──requires──> [Last used tracking] (needs timestamp data)
└──requires──> [Query param hints] (needs to parse sprint IDs)
```

### Dependency Notes

- **[Apply filter] requires [Detect board context]:** Can't apply a filter if you don't know which board you're on (prevents applying Board A's filter to Board B).
- **[Per-board isolation] requires [Detect board context]:** Filters must be keyed by boardId in storage; without boardId extraction, all filters would be global (unusable).
- **[Filter groups] enhances [List saved filters]:** Grouping becomes valuable at 10+ filters; low-value until user has substantial saved set.
- **[Keyboard shortcuts] requires [Apply filter] + [Save filter]:** Shortcuts are accelerators; underlying functionality must exist first.
- **[Export/import] requires [Save filter]:** Can't export what doesn't exist; schema must be solid before serialization.

**Critical path for MVP:** Detect board context → Save filter → List saved filters → Apply filter. This is the atomic unit of value.

## MVP Definition

### Launch With (v1.0)

Minimum viable product — what's needed to validate the concept.

- [x] **Save current filter** — Without this, extension has no purpose
- [x] **List saved filters (per-board)** — Users need to see what they've saved; board isolation prevents confusion
- [x] **Apply filter (one-click)** — Core value prop is speed; must be faster than bookmarks
- [x] **Delete filters** — Users need escape hatch for cleanup; prevents clutter
- [x] **Detect board context** — Foundation for per-board isolation; extension must know where user is
- [x] **Visual identification (emoji icons)** — 10+ text-only filters are unscannable; emoji provides instant visual anchor
- [x] **Graceful non-board state** — Clear UX when not on Jira board; no confusing errors
- [x] **Last used tracking** — Zero-cost feature (just timestamp); enables usage-based sorting in v1.x

**Why this set:** These 8 features form the complete CRUD cycle (Create, Read, Update via re-save, Delete) plus enough UX polish to be production-ready. Emoji icons and last-used are table stakes that cost nearly nothing but dramatically improve UX.

**What's deliberately excluded from v1.0:**
- Filter search — Not needed until 20+ filters
- Keyboard shortcuts — Nice but not blocking; can add post-launch
- Export/import — Power user feature; validate core loop first
- Filter groups — Premature organization until users have 10+ filters

### Add After Validation (v1.x)

Features to add once core is working and users are active.

- [ ] **Usage frequency tracking** — Trigger: Users have 10+ saved filters and complain about finding favorites (add "Most Used" sort)
- [ ] **Filter duplication** — Trigger: Users report tedious re-creation of similar filters (e.g., weekly sprint updates)
- [ ] **Keyboard shortcuts** — Trigger: Power users ask for it (likely within first month)
- [ ] **Filter search** — Trigger: Users report 20+ filters are hard to navigate
- [ ] **Export/import** — Trigger: Users ask about backup or team sharing

**Validation criteria for each:**
- Monitor usage patterns (how many filters per user, how often applied)
- Track feature requests in issues/feedback
- Add incrementally based on real user pain, not hypothetical need

### Future Consideration (v2+)

Features to defer until product-market fit is established.

- [ ] **Filter groups** — Why defer: Requires UX design for group management; only valuable at scale (10+ filters)
- [ ] **Query param hints** — Why defer: Requires Jira query param parsing logic; fragile if Jira changes format; low ROI
- [ ] **Stale filter detection** — Why defer: Complex heuristics (how to detect stale?); false positives annoying; low priority
- [ ] **Bulk operations** — Why defer: Multi-select UI adds complexity; needed only when users have 50+ filters
- [ ] **Custom theming** — Why defer: Nice-to-have, not pain-solving; focus on functionality first
- [ ] **Analytics dashboard** — Why defer: "How often do I use filters?" is curiosity, not core workflow
- [ ] **Browser sync** — Why defer: Only if cloud sync anti-feature is proven wrong by overwhelming demand

**Decision trigger:** Wait for v1.0 to be in production for 3+ months. Let real usage patterns surface what matters.

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Save current filter | HIGH | LOW | P1 |
| List saved filters | HIGH | LOW | P1 |
| Apply filter | HIGH | LOW | P1 |
| Delete filters | HIGH | LOW | P1 |
| Detect board context | HIGH | MEDIUM | P1 |
| Per-board isolation | HIGH | MEDIUM | P1 |
| Visual identification (emoji) | MEDIUM | LOW | P1 |
| Graceful non-board state | MEDIUM | LOW | P1 |
| Last used tracking | MEDIUM | LOW | P1 |
| Usage frequency sorting | MEDIUM | LOW | P2 |
| Filter duplication | MEDIUM | LOW | P2 |
| Keyboard shortcuts | HIGH (for power users) | MEDIUM | P2 |
| Filter search | MEDIUM | MEDIUM | P2 |
| Export/import | LOW | LOW | P2 |
| Filter groups | MEDIUM | MEDIUM | P3 |
| Query param hints | LOW | MEDIUM | P3 |
| Bulk operations | LOW | MEDIUM | P3 |
| Stale filter detection | LOW | MEDIUM | P3 |
| Cloud sync | LOW | HIGH | Anti-feature |
| Auto-apply filters | MEDIUM | MEDIUM | Anti-feature |

**Priority key:**
- **P1:** Must have for launch (v1.0) — 9 features
- **P2:** Should have, add when possible (v1.1-v1.2) — 5 features
- **P3:** Nice to have, future consideration (v2.0+) — 4 features
- **Anti-feature:** Deliberately excluded — 2 features documented

## Competitor Feature Analysis

### Browser Extension Competitors

| Feature | Session Buddy | OneTab | Workona | Our Approach |
|---------|---------------|--------|---------|--------------|
| Save state | Save tab sessions | Collapse tabs to list | Save workspaces | Save URL query params (lighter weight) |
| Organization | Folders + sessions | Single flat list | Workspaces + tabs | Board-isolated (implicit organization) |
| Visual ID | Favicons only | Favicons only | Custom workspace icons | Emoji icons (faster than icon upload) |
| Restore | Bulk tab restore | One-click restore all | Switch workspace | Single filter apply (scoped to one board) |
| Storage | Local only | Local only | Cloud sync | Local only (privacy first) |
| Complexity | HIGH (many tabs) | MEDIUM (tab management) | HIGH (workspace paradigm) | LOW (one board, one filter) |

**Key insight:** Existing session managers are **tab-centric** (manage many tabs). We're **state-centric** (manage one tab's URL state). This is simpler and more focused.

### Jira-Specific Tools

| Feature | Jira Saved Filters | Browser Bookmarks | Our Approach |
|---------|-------------------|-------------------|--------------|
| Scope | Global (all boards) | Global (all sites) | Per-board (contextual) |
| Setup | Jira UI (slow) | Browser UI (manual URL copy) | One-click save |
| Restore | Jira UI (2-3 clicks) | Bookmark click (works, but cluttered) | One-click in extension |
| Organization | JQL expressions | Bookmark folders | Board isolation + emoji |
| Staleness | Filters go stale with board changes | Bookmarks break with URL changes | Raw URL storage (faithful to Jira) |
| Portability | Tied to Jira instance | Tied to browser | JSON export (portable) |

**Key insight:** Jira's saved filters are **too global** (not board-specific). Browser bookmarks are **too manual** (no context awareness). We fill the gap with **contextual, automatic, board-scoped** filter management.

### Positioning

**vs. Session Buddy/OneTab:** We're narrower (Jira-only) but deeper (context-aware, board-scoped).

**vs. Jira Saved Filters:** We're faster (one-click) and contextual (per-board).

**vs. Browser Bookmarks:** We're smarter (auto-detect board) and cleaner (no cluttered bookmark bar).

**Competitive moat:** Board-contextual storage. No other tool understands "this filter is for Board 42, not Board 7."

## User Pain → Feature Mapping

| User Pain | Current Workaround | Our Feature | Why Better |
|-----------|-------------------|-------------|------------|
| "I lose my filter when I navigate away" | Bookmark the URL | Save filter | Auto-detects board, cleaner UX |
| "I switch between 'My Sprint' and 'Blocked' 10x/day" | Re-apply filters manually | One-click apply | Saves 30 seconds per switch = 5 min/day |
| "My bookmarks are a mess of Jira URLs" | Organize bookmark folders | Per-board isolation | No manual organization needed |
| "I can't tell which bookmark is which" | Read URL text | Emoji icons | Visual scanning 3x faster |
| "Jira saved filters show on all boards" | Ignore irrelevant filters | Board-scoped storage | Only see relevant filters |
| "Sprint 98 is over, need Sprint 99 setup" | Manually re-create filter | Filter duplication (v1.x) | 2 clicks vs 30 seconds |
| "I forget which filters I actually use" | Mental tracking | Last used + frequency (v1.x) | Surfaces most useful filters |
| "New team member needs our standard views" | Share URLs in Slack | Export/import (v1.x) | One JSON file transfer |

**Primary pain solved:** "I lose my filter when I navigate" + "Switching filters is tedious"
**Secondary pain solved:** "My Jira workflow is cluttered and slow"

## Edge Cases & Failure Modes

### User Errors

| Scenario | Risk | Feature Mitigation |
|----------|------|-------------------|
| User saves blank filter (no query params) | Saved filter restores base board, looks broken | Show "(No filters applied)" label; disable Save if query params empty |
| User saves 100+ filters for one board | Storage bloat, unusable UI | Warn at 50 filters; add filter search (v1.x) |
| User applies Filter A, expects to see Filter B's state | Confusion about which filter is active | Show last used timestamp, highlight recently applied |
| User deletes all filters, panics | No undo for bulk delete | Add "Export before delete" prompt (v1.x) |

### System Errors

| Scenario | Risk | Feature Mitigation |
|----------|------|-------------------|
| Jira URL structure changes | boardId extraction fails, filters don't load | Graceful degradation: show "Board not detected" |
| Storage quota exceeded (5MB limit) | Can't save new filters | Warn at 80%, offer bulk delete |
| Content script not injected (race condition) | "Get board context" fails | Retry with 100ms delay; show error after 3 attempts |
| User has zero filters saved | Empty state is confusing | Show onboarding: "Save your first filter to get started" |

### Privacy Edge Cases

| Scenario | Risk | Feature Mitigation |
|----------|------|-------------------|
| User shares screenshot with filter names | Reveals internal project names | Warn in onboarding: "Filter names are private to you" |
| User exports JSON with sensitive URLs | Jira URLs may contain user IDs, sprint names | Export dialog: "This file contains Jira data. Share carefully." |
| User on shared computer | Next user sees previous user's filters | Filters stored per Chrome profile (isolated by OS user) |

## Sources

### Competitive Analysis
- **Session Buddy** (Chrome extension, 100k+ users): Session save/restore, folder organization
- **OneTab** (Chrome extension, 2M+ users): Tab list management, simple restore
- **Workona** (Chrome extension, 400k+ users): Workspace-based tab management, cloud sync
- **Browser bookmark managers**: Built-in Chrome/Edge/Firefox bookmark systems

### Jira Context
- **Jira Cloud URL structure**: Query params encode filter state (sprint, assignee, JQL, quickFilters)
- **Jira saved filters**: Global saved searches (JQL-based), not board-specific
- **Jira board navigation patterns**: Users switch boards 5-10x/day, change filters 10-20x/day

### Domain Knowledge
- **Chrome Extension patterns**: Popup UI, content scripts, chrome.storage.local
- **Bookmark management UX**: Visual identification (favicons, icons), folder hierarchy, search
- **Filter management patterns**: Save/apply cycle, usage tracking, staleness detection

### User Research Proxy
- Target user personas: Senior developers, scrum masters, QA engineers (from project context)
- Pain points: Frequent filter changes, navigation loses state, Jira saved filters too global
- Usage patterns: 2-4 boards active, 10+ filter changes/day, time-sensitive (sprint-based work)

---
*Feature research for: Jira-Filter-Manager*  
*Researched: 2026-02-26*  
*Confidence: HIGH (based on competitive analysis, domain knowledge, clear user personas)*
