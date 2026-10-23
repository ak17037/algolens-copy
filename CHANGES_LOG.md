# AlgoLens — Project Change Log & Reversal Guide

This document maintains an exact, comprehensive log of all changes made to the codebase. It includes detailed descriptions of newly created files, modifications to existing files with exact diffs, and step-by-step instructions to completely undo/revert any or all changes at any time.

---

## Change Batch #1: Restoration & Integration of 5 Missing Pages & Components

**Date/Time:** 2026-10-21  
**Target:** Add missing pages present in the project architectural specification (`p2` through `p6`), restore cross-platform data mapping, and wire all views into dashboard navigation.

---

### 1. Newly Created Files

The following 9 files were created:

| # | File Path | Purpose |
|---|---|---|
| 1 | `src/data/conversionMap.js` | Cross-platform rating formulas (`convertScore`) and difficulty tiers (`DIFFICULTY_TIERS`). |
| 2 | `src/pages/ProblemPage.jsx` | Page `p2` — Platform disparity breakdown, interactive rating translator (LC ↔ CF ↔ CC ↔ GFG), and benchmark matrix. |
| 3 | `src/pages/AnalyticsPage.jsx` | Page `p3` — Analytics engine with 4 key metrics cards and an interactive 14-day consistency calendar. |
| 4 | `src/pages/GoalsReadinessPage.jsx` | Page `p4` — Dynamic goal tracker with target slider and role-readiness benchmarks (FAANG, FinTech, Startups). |
| 5 | `src/pages/DashboardPage.jsx` | Page `p5` — Unified 4-KPI dashboard, live user profile switcher, topic gap filter chips, and AI coach diagnostic notes. |
| 6 | `src/pages/TechStackPage.jsx` | Page `p6` — Frontend/React syllabus layer inspector and architecture blueprint viewer. |
| 7 | `src/components/Navbar.jsx` | Reusable header navigation with profile dropdown, quick page navigation, and mobile menu. |
| 8 | `src/components/PageDots.jsx` | Floating vertical section indicator dots and active page readout. |
| 9 | `src/components/PagePagination.jsx` | Bottom-of-page previous/next page navigation controls with progress indicator. |

---

### 2. Modified Files & Diffs

#### File: `src/components/Sidebar.jsx`
- **Location:** Lines 11–20
- **Rationale:** Expanded sidebar navigation list `SIDEBAR_ITEMS` from 3 items (`p1`, `p2`, `p6`) to all 6 pages (`p1` to `p6`) with correct labels and icons (`BarChart3`, `Target`, `LayoutDashboard`).

```diff
 export const SIDEBAR_ITEMS = [
   { id: 'p1', num: '01', label: 'Overview', icon: Compass },
   { id: 'p2', num: '02', label: 'Current Progress', icon: ArrowLeftRight },
-  { id: 'p6', num: '03', label: 'Tech Stack', icon: Layers }
+  { id: 'p3', num: '03', label: 'Analytics Engine', icon: BarChart3 },
+  { id: 'p4', num: '04', label: 'Goals & Readiness', icon: Target },
+  { id: 'p5', num: '05', label: 'Live Dashboard', icon: LayoutDashboard },
+  { id: 'p6', num: '06', label: 'Tech Stack', icon: Layers }
 ];
```

---

#### File: `src/App.jsx`
- **Location:** Imports (Lines 6–15) & `renderCurrentPage` (Lines 64–96)
- **Rationale:** Imported the 5 newly added pages and routed `activePageId` dynamically to render each page component instead of the `ComingSoonPage` fallback.

```diff
 import OverviewPage from './pages/OverviewPage';
+import ProblemPage from './pages/ProblemPage';
+import AnalyticsPage from './pages/AnalyticsPage';
+import GoalsReadinessPage from './pages/GoalsReadinessPage';
+import DashboardPage from './pages/DashboardPage';
+import TechStackPage from './pages/TechStackPage';
 import ComingSoonPage from './pages/ComingSoonPage';
 import LandingPage from './pages/LandingPage';
 import LoginPage from './pages/LoginPage';
```

```diff
   // Render current active page
   const renderCurrentPage = () => {
-    // Only Overview is live; all other pages show "Coming Soon"
-    if (activePageId === 'p1') {
-      return <OverviewPage profile={activeProfile} onNavigate={handleNavigate} />;
-    }
-
-    // Find the sidebar item to get its label & number for the placeholder
-    const item = SIDEBAR_ITEMS.find((p) => p.id === activePageId);
-    return (
-      <ComingSoonPage
-        pageLabel={item?.label || 'Page'}
-        pageNum={item?.num || '00'}
-        onNavigate={handleNavigate}
-      />
-    );
+    switch (activePageId) {
+      case 'p1':
+        return <OverviewPage profile={activeProfile} onNavigate={handleNavigate} />;
+      case 'p2':
+        return <ProblemPage profile={activeProfile} onNavigate={handleNavigate} />;
+      case 'p3':
+        return <AnalyticsPage profile={activeProfile} onNavigate={handleNavigate} />;
+      case 'p4':
+        return <GoalsReadinessPage profile={activeProfile} onNavigate={handleNavigate} />;
+      case 'p5':
+        return (
+          <DashboardPage
+            profile={activeProfile}
+            onSelectProfile={setActiveProfile}
+            onNavigate={handleNavigate}
+          />
+        );
+      case 'p6':
+        return <TechStackPage onScrollTop={handleScrollTop} onNavigate={handleNavigate} />;
+      default: {
+        const item = SIDEBAR_ITEMS.find((p) => p.id === activePageId);
+        return (
+          <ComingSoonPage
+            pageLabel={item?.label || 'Page'}
+            pageNum={item?.num || '00'}
+            onNavigate={handleNavigate}
+          />
+        );
+      }
+    }
   };
```

---

## How to Undo / Revert Change Batch #1

If you wish to completely undo these changes, you can use either the automated Git method or the manual file-by-file method below.

### Option A: Using Git Terminal Commands (Fastest)

Run these commands in PowerShell from the project root:

```powershell
# 1. Restore modified files to their previous state
git restore src/App.jsx src/components/Sidebar.jsx

# 2. Remove the 9 newly created files
Remove-Item src/data/conversionMap.js
Remove-Item src/pages/ProblemPage.jsx
Remove-Item src/pages/AnalyticsPage.jsx
Remove-Item src/pages/GoalsReadinessPage.jsx
Remove-Item src/pages/DashboardPage.jsx
Remove-Item src/pages/TechStackPage.jsx
Remove-Item src/components/Navbar.jsx
Remove-Item src/components/PageDots.jsx
Remove-Item src/components/PagePagination.jsx
```

---

### Option B: Manual Reversal

#### 1. In `src/components/Sidebar.jsx`:
Replace `SIDEBAR_ITEMS` with:
```javascript
export const SIDEBAR_ITEMS = [
  { id: 'p1', num: '01', label: 'Overview', icon: Compass },
  { id: 'p2', num: '02', label: 'Current Progress', icon: ArrowLeftRight },
  { id: 'p6', num: '03', label: 'Tech Stack', icon: Layers }
];
```

#### 2. In `src/App.jsx`:
Replace imports and `renderCurrentPage` with:
```javascript
import OverviewPage from './pages/OverviewPage';
import ComingSoonPage from './pages/ComingSoonPage';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
```
And:
```javascript
  const renderCurrentPage = () => {
    if (activePageId === 'p1') {
      return <OverviewPage profile={activeProfile} onNavigate={handleNavigate} />;
    }

    const item = SIDEBAR_ITEMS.find((p) => p.id === activePageId);
    return (
      <ComingSoonPage
        pageLabel={item?.label || 'Page'}
        pageNum={item?.num || '00'}
        onNavigate={handleNavigate}
      />
    );
  };
```

#### 3. Delete the 9 created files:
Delete `src/data/conversionMap.js`, `src/pages/ProblemPage.jsx`, `src/pages/AnalyticsPage.jsx`, `src/pages/GoalsReadinessPage.jsx`, `src/pages/DashboardPage.jsx`, `src/pages/TechStackPage.jsx`, `src/components/Navbar.jsx`, `src/components/PageDots.jsx`, and `src/components/PagePagination.jsx`.

---

*(This document will be updated automatically following every future change.)*
