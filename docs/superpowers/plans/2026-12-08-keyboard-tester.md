# Keyboard Tester Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Build a dedicated responsive page where users can check keys across 60%, 65%, 75%, TKL, and Fullsize keyboard layouts.

**Architecture:** Store each layout as data and render it through a shared semantic key grid. Keep keyboard event filtering and tested-key state transitions in a small pure helper so they can be exercised with Node's built-in test runner without adding dependencies.

**Tech Stack:** Next.js App Router, React, CSS, Node `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-08-keyboard-tester-design.md`

## Global Constraints

- Use the existing Next.js App Router, React client components, and CSS.
- Support exactly 60%, 65%, 75%, TKL, and Fullsize in this feature.
- Use `KeyboardEvent.code`; do not intercept input/select/editable controls or count key repeat.
- Do not claim that the site can diagnose hardware failure; it reports keys with no observed event.
- Do not request device permission or transmit/persist test results.
- Follow the current Kcapz theme and responsive design system.
- Add no third-party test dependency; use Node's built-in test runner.

## Review Focus

- A repeated `keydown` must not inflate counts — cover in helper unit test.
- Typing in an input/select must not mark test keys — cover editable-target classification test.
- Switching layouts must reset state and change the required-key denominator — cover layout data and state reset behavior.
- Unknown keys must not change the tested set — cover helper test.
- Narrow mobile viewport must not create horizontal overflow — cover with production build plus manual responsive inspection if a browser is available.

---

### Task 1: Layout data and key event state helper

**Files:**
- Create: `data/keyboard-layouts.mjs`
- Create: `lib/keyboard-test.mjs`
- Test: `tests/keyboard-test.test.mjs`

**Interfaces:**
- `KEYBOARD_LAYOUTS` is imported from `data/keyboard-layouts.mjs`; each layout has `id`, `label`, `description`, and `rows`, with each key represented by `{code, label, width, groupStart?}`.
- `applyKeyDown({ code, repeat, isEditable }, tested, layoutCodes)` returns the unchanged set for repeated, editable-target, or unknown keys, and a set including the code for a valid first keydown.
- `getTestedCount(tested, layoutCodes)` counts only tested codes present in the active layout.
- `isEditableTarget(target)` recognizes input, textarea, select and contenteditable elements (plus focused buttons to prevent keyboard-triggered virtual clicks from being mistaken for hardware key presses).

- [x] **Step 1: Write failing Node tests** for five layouts with unique key codes, keydown mark/count behavior, repeat/editable/unknown-key filtering, and count limited to active layout.
- [x] **Step 2: Run** `node --test tests/keyboard-test.test.mjs` and confirm expected failures because helper/data do not exist.
- [x] **Step 3: Implement** layout data and the two pure helper functions.
- [x] **Step 4: Run** `node --test tests/keyboard-test.test.mjs` and confirm all tests pass.

### Task 2: Dedicated interactive keyboard test route

**Files:**
- Create: `app/keyboard-test/page.jsx`
- Create: `components/KeyboardTestPage.jsx`
- Create: `components/KeyboardLayout.jsx`
- Modify: `app/globals.css`

**Interfaces:**
- `KeyboardTestPage` owns selected layout, active state, currently pressed codes, and tested-code set.
- `KeyboardLayout({ layout, tested, pressed, onTestKey })` renders semantic buttons from one layout's rows.
- Physical key events are registered only while active, ignore repeats/editable targets, update the pressed state on keyup, and update tested codes via Task 1 helper.

- [x] **Step 1: Implement** the layout chooser, instructions, active/pause controls, clear action, accurate progress, status messaging, and keyboard grid.
- [x] **Step 2: Implement** layout-change reset; prevent default browser scrolling for Space only while active and outside editable controls.
- [x] **Step 3: Style** desktop and mobile layouts with theme tokens, visible focus, readable key states, and no horizontal overflow.
- [x] **Step 4: Verify** by running helper tests and `npm run build`; manually inspect narrow viewport and mouse/physical keyboard flows if browser tooling is available.

### Task 3: Navigation and existing entry points

**Files:**
- Modify: `components/Nav.jsx`
- Modify: `app/page.jsx`

- [x] **Step 1: Add** a navbar link to `/keyboard-test` and route the home-page keyboard test prompts/cards to the dedicated page.
- [x] **Step 2: Verify** links and run `npm run build`.

## Self-Review

- All five layouts and their rendering/state behavior are covered by Tasks 1–2.
- Physical event filtering, key repeat, reset and active-layout counts are covered by Task 1 tests and Task 2 integration checks.
- Route/navigation and responsive layout are covered by Task 3 and the production build/manual check.
- The plan adds no dependencies and keeps the current home-page test component in place, while redirecting its entry points to the new dedicated tool.
