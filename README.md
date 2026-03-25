# Trackflow — Multi-View Project Management Tool

A production-grade project tracker built with **React 18 + TypeScript + Tailwind CSS + Zustand**.

---

## Setup Instructions

```bash
# 1. Clone / unzip the project
cd trackflow

# 2. Install dependencies
npm install

# 3. Start dev server
npm run dev

# 4. Open http://localhost:5173
```

Build for production:
```bash
npm run build
npm run preview
```

Deploy to Vercel:
```bash
npx vercel --prod
```

---

## Tech Stack

| Concern        | Choice                          | Why                                                     |
|----------------|---------------------------------|---------------------------------------------------------|
| Framework      | React 18 + TypeScript           | Required by spec                                        |
| Styling        | Tailwind CSS v3                 | Utility-first, zero runtime, easy dark theme            |
| State          | Zustand                         | See below                                               |
| Build tool     | Vite 5                          | Fast HMR, optimal chunking                              |
| Fonts          | DM Sans + DM Mono               | Geometric sans + monospace for a technical aesthetic    |

---

## State Management — Why Zustand

Zustand was chosen over Context + useReducer for three reasons:

1. **Selector-level subscriptions** — Components subscribe only to slices they need
   (`useTaskStore(s => s.tasks)` vs `useTaskStore(s => s.filters)`). This prevents
   the Kanban view from re-rendering when filters change in the list view, which matters
   greatly with 500+ tasks in memory.

2. **No provider boilerplate** — The store is a plain hook. No wrapping `<Provider>`,
   no prop-drilling of `dispatch`. Actions and state live in the same file.

3. **Middleware-ready** — If we wanted to add `immer` for immutable updates or
   `persist` for localStorage, Zustand's middleware system handles it in one line.

The entire single source of truth lives in `src/store/useTaskStore.ts`. All three
views (Kanban, List, Timeline) read from the same `tasks` array — status mutations
in Kanban propagate immediately to List and Timeline.

---

## Virtual Scrolling — How It Works

`ListView` implements virtual scrolling from scratch, **no libraries**:

```
Container height:   viewH (measured via ResizeObserver)
Total content height: sorted.length × ROW_H  (= spacer div height)
Scroll position:    scrollTop (tracked via onScroll)

startIdx = floor(scrollTop / ROW_H) - BUFFER (6 rows)
endIdx   = ceil((scrollTop + viewH) / ROW_H)  + BUFFER

Only rows [startIdx, endIdx] are rendered, positioned at:
  top: startIdx × ROW_H   (inside the full-height spacer div)
```

This gives:
- Correct total scroll height at all times (no height jumps)
- Zero blank gaps (buffer rows above and below)
- Smooth scrolling even with 520 tasks (only ~20 DOM nodes at any time)
- Proper sort/filter — sorted array is the source, window just slices it

---

## Drag-and-Drop — How It Works

Custom implementation using native browser Mouse Events, **no libraries**:

1. **Ghost element** — On `mousedown`, the card DOM node is cloned and appended to
   `document.body` with `position: fixed`. It follows the cursor via `mousemove`.

2. **Placeholder** — The original card drops to 30% opacity but stays in the layout
   flow (it is NOT removed from the DOM). This maintains its height slot in the column,
   preventing layout shift. A separate dashed `<div>` placeholder is shown in the
   target column.

3. **Drop detection** — On each `mousemove`, `document.elementFromPoint(x, y)` finds
   the element under the cursor. `.closest('[data-col]')` walks up to the nearest
   column. The column's `data-col` attribute holds the status string.

4. **Commit / snap-back** — On `mouseup`, if the cursor is over a valid column that
   differs from the source, `updateTaskStatus(id, newStatus)` is called and Zustand
   updates the task in-place. If dropped outside, nothing happens — the ghost is
   removed and the original card returns to full opacity automatically.

5. **Touch** — Touch events use the same `clientX/Y` coordinates, so the same logic
   works. Touch-specific handlers can be wired to the same callbacks.

---

## Hardest UI Challenge

The trickiest part was **preventing layout shift during drag** without a library that
handles this automatically. The naive approach (removing the card from the DOM and
inserting a same-height placeholder) requires measuring the card height first, then
inserting a `<div>` with that exact height. Any mismatch causes columns to reflow.

The solution: **never remove the card from the DOM during drag**. The card stays in
place at `opacity: 0.3`, preserving its height in the column. The ghost (a cloned node)
handles the visual "following cursor" behaviour. The drop placeholder is purely additive
— it appears at the bottom of the target column, not replacing anything. This means
zero height calculations, zero reflow.

---

## One Improvement with More Time

Add **optimistic column reordering within a column** (task ordering, not just status
change). Currently dragging a card into a column appends it at the bottom. With more
time I'd track the `insertBefore` target by comparing the cursor's Y against each card's
midpoint during `mousemove`, giving proper reorder-within-column behaviour that mirrors
tools like Linear or Jira.
