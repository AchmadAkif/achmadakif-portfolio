---
title: "Turning a Live React App Into a Map: Building and Evaluating React Map"
publishedAt: 2026-11-29
summary: The story behind my bachelor's thesis—why I built React Map as a runtime Chrome DevTools visualizer, how it was designed and verified, and what a 63-developer UEQ-S study revealed.
project: react-map
draft: false
---

*Adapted from my 2026 bachelor's thesis in Informatics at UIN Sunan Kalijaga Yogyakarta. The source code is open on [GitHub](https://github.com/AchmadAkif/react-map), and the low-level Fiber crawling and Manifest V3 messaging mechanics are covered in [Note 01](/notes/01-crawling-react-fiber-via-devtools-hook).*

When a React codebase grows from a handful of screens into hundreds of nested components, understanding how everything fits together stops being trivial—especially when you inherit code written by someone else and documentation is sparse or outdated. You can read files one by one, trace imports manually, or scatter `console.log` calls to follow props and state, but none of those give you an immediate picture of the application's live shape.

**React Map** started as my bachelor's thesis to tackle that exact gap: a Manifest V3 Chrome DevTools extension that extracts a running React app's component hierarchy directly from browser memory, renders it as an interactive 2D tree, and lets you inspect live `props`, `state`, and hooks in real time.

## Background: Why static graphs and vertical lists fall short

Before writing any code, I looked closely at how existing visualization tools and developer utilities approached React component hierarchies. Two recurring limitations stood out:

1. **Static source-code analysis breaks down at runtime.** Academic visualizers that parse JSX/JavaScript source files statically struggle with JavaScript's dynamic syntax, require manual reloads or rebuilds after edits, and—most importantly—cannot see live runtime values like `props`, `state`, or hook chains. On larger apps, dumping an entire static component tree onto one canvas without filtering also turns navigation into a chore.
2. **Vertical indented lists hide 2D topology.** The official React Developer Tools excels at inspecting and editing individual components at runtime, but its vertical collapsible list makes it hard to grasp the overall breadth and depth of a medium-to-large app at a glance. It is built for drilling into one component at a time, not for mapping the architecture of a whole screen.

The core thesis bet was straightforward: **combine dynamic runtime analysis with a 2D interactive tree visualization directly inside Chrome DevTools**. By reading the live React Fiber tree straight from browser memory, React Map reflects what is actually mounted right now, updates automatically on every React commit, and brings live `props` and `state` inspection into the same spatial view—without asking developers to configure a CLI parser or leave their normal browser workflow.

## Development: Architecture, tradeoffs, and iterative build

React Map was built iteratively using **Extreme Programming (XP)**—moving through short cycles of planning, design, coding, and testing with TypeScript, Vite, and Chrome's Manifest V3 architecture.

### Translating the problem into concrete constraints

Instead of guessing features up front, the MVP requirements were derived directly from the gaps above and split into functional and non-functional constraints:

- **Functional requirements**: render the live component hierarchy as a tree, filter out noisy component categories (such as Router, DOM, and Redux nodes), adjust horizontal and vertical node spacing plus tree orientation, search and jump to components by name, inspect `props` and `state` on demand, extract live data from `__REACT_DEVTOOLS_GLOBAL_HOOK__`, and auto-update whenever the app re-renders or source code changes.
- **Non-functional requirements**: zero external network requests or data exfiltration from inspected pages, strict compliance with Manifest V3's Content Security Policy (CSP), and bounded memory usage during repeated Fiber crawls.

### Why a linear node-link tree

Node-link diagrams come in several flavors—circular, hyperbolic, force-directed, and linear trees. React Map uses a **linear node-link tree** built with D3.js (`react-d3-tree`). Unlike circular or force-directed graphs, a linear tree mirrors React Fiber's directional parent-to-child mental model: data flows down from the root to leaf components, and both depth and breadth stay legible. Pair that with pan/zoom, horizontal or vertical orientation toggles, type filters, and live spacing sliders, and a dense component graph becomes something you can actually navigate.

### Runtime extraction and Manifest V3 isolation

Because Manifest V3 isolates the inspected page, content scripts, background service worker, and DevTools panel into separate JavaScript worlds, React Map uses a four-layer message-passing pipeline:

1. An injected page script (`installHook.ts`) monkey-patches `window.__REACT_DEVTOOLS_GLOBAL_HOOK__.onCommitFiberRoot` while preserving and forwarding calls to the original React DevTools handler.
2. `content-script.ts` bridges `window.postMessage` events from the page world into `chrome.runtime.sendMessage`.
3. `background.ts` acts as a per-tab coordinator and cache, preventing cross-tab leakage and allowing newly opened DevTools panels to render immediately without waiting for the next commit.
4. The DevTools panel holds a long-lived `chrome.runtime.Port` connection to receive updates and send control commands back.

To keep rendering responsive on large apps, payloads are split into two tiers: a **Minimal Tree Snapshot** (component names, hierarchy links, and node identifiers sent on every commit to update the D3 tree) and a **Detailed Node Snapshot** (full `props`, `state`, and hook chains computed only for the single node the developer is actively inspecting). For the code-level walkthrough of the hook patch, debouncing, and MV3 bridge, see [Note 01](/notes/01-crawling-react-fiber-via-devtools-hook).

### Taming messy runtime data

Reading `memoizedProps` and walking the linked `memoizedState` hook list (`useState`, `useEffect`, `useRef`, `useMemo`) on live Fiber nodes immediately exposes an engineering headache: real React apps store things JSON cannot serialize. Props and state routinely contain circular references, functions, `Symbol` values, live DOM element instances, and deeply nested objects.

Passing raw runtime objects across `window.postMessage` or `chrome.runtime` would either throw serialization errors or freeze the tab. In `fiberCrawler.ts`, a recursive sanitizer detects circular references and converts non-serializable values into safe diagnostic representations before anything crosses the bridge—leaving the inspected app untouched.

For reactive inspection, the thesis MVP used **node pinning**: hovering a node showed its path, and pinning it instructed the backend to track that `nodePath` across subsequent React commits and push fresh `props` and `state` updates to the sidebar (or flag the node as unavailable if conditional rendering unmounted it).

> **Post-thesis update (`v1.0.0`)**: Tracking pinned nodes by structural `nodePath` broke whenever a sibling was inserted or reordered above the selected component. In `v1.0.0`, I replaced path-based tracking with `WeakMap`-backed Fiber instance IDs and an explicit selection state machine so selection follows the actual React component instance instead of its tree index.

### Black-box verification before user testing

Before putting React Map in front of developers, the MVP was verified through black-box testing across **7 functional scenarios** (initial tree rendering, type-filter checkboxes, spacing sliders, source-code edits triggering updates, clicking a node to inspect props/state, safe hook extraction on `localhost`, and live re-renders on user interaction) and **3 non-functional scenarios** (confirming debounced traversal prevents unbounded growth in Chrome's Memory Profiler, zero CSP errors in DevTools Console across the 4-layer bridge, and zero outbound requests in the Network tab). Every scenario passed.

## Evaluation Results: Testing React Map with 63 developers

To evaluate how developers actually experienced using React Map, I ran a quantitative user experience study with **63 React developers** using the **User Experience Questionnaire Short (UEQ-S)**. UEQ-S uses 8 bipolar semantic-differential items rated on a 7-point scale and transformed to `-3` (very negative) through `+3` (very positive). Because participants had to install the extension and run a local React project on `localhost` before answering, the short 8-item instrument kept survey fatigue low while still capturing both core UX dimensions—**Pragmatic Quality** (task-oriented usefulness) and **Hedonic Quality** (visual appeal and novelty)—benchmarked against a reference dataset of 400+ interactive software products.

| Item / Dimension | Scale (Negative / Positive) | Mean | SD | Benchmark |
| --- | --- | ---: | ---: | --- |
| P1 (Pragmatic) | Obstructive / Supportive | 2.4 | 0.7 | — |
| P2 (Pragmatic) | Complicated / Easy | 1.4 | 1.3 | — |
| P3 (Pragmatic) | Inefficient / Efficient | 1.2 | 1.0 | — |
| P4 (Pragmatic) | Confusing / Clear | 1.0 | 1.1 | — |
| **Pragmatic Quality** | **Aggregate (P1–P4)** | **1.516** | — | **Above Average** |
| P5 (Hedonic) | Boring / Exciting | 1.0 | 1.2 | — |
| P6 (Hedonic) | Not interesting / Interesting | 1.2 | 1.5 | — |
| P7 (Hedonic) | Conventional / Inventive | 1.0 | 1.1 | — |
| P8 (Hedonic) | Usual / Leading edge | 0.8 | 1.0 | — |
| **Hedonic Quality** | **Aggregate (P5–P8)** | **1.000** | — | **Above Average** |
| **Overall** | **Aggregate (P1–P8)** | **1.258** | — | **Above Average** |

### Reading the numbers

All three aggregate scores—**Pragmatic Quality (`1.516`)**, **Hedonic Quality (`1.000`)**, and **Overall (`1.258`)**—landed in the **Above Average** tier of the UEQ-S benchmark (outperforming at least 50% of benchmarked software products).

Looking past the averages to the individual items tells a much more useful engineering story:

- **Utility was the clearest win.** `P1` (*Obstructive / Supportive*) scored **`2.4 ± 0.7`**—the highest mean and tightest agreement across all eight items. Developers strongly agreed that seeing the live component tree alongside props and state supported their workflow.
- **Visual clarity had clear room to improve.** Within Pragmatic Quality, `P4` (*Confusing / Clear*) was the lowest item at **`1.0 ± 1.1`**. In the thesis MVP, raw DOM elements were rendered on the tree by default alongside React components, which made initial views dense and forced users to zoom in or manually toggle the DOM filter before the component architecture stood out.
- **Practical tool first, flashy UI second.** Hedonic scores were consistently positive but more modest (`0.8` to `1.2`, with `P6` *Interesting* showing the widest spread at `SD = 1.5`). That tracks with a DevTools utility: developers appreciated the graph visualization, but judged it primarily on whether it stayed out of their way and helped them debug.

## Limitations, what the numbers don't prove, and what changed in `v1.0.0`

It is easy to overclaim from a positive UX score, so it is worth being explicit about what this study **does not** prove:

- **Perceived UX is not measured comprehension.** UEQ-S measures how developers *felt* about using React Map—not whether it objectively reduced the time or error rate of understanding an unfamiliar React codebase. Measuring actual comprehension gain would require a controlled pre-test/post-test or task-based experiment comparing React Map against React DevTools on the same debugging tasks.
- **Non-probability sampling.** Participants were recruited voluntarily through purposive sampling (university peers, the `r/indotech` community, and industry practitioners). Self-selection bias applies, and the results represent this 63-developer cohort rather than all React developers globally.
- **Runtime scope boundaries.** Because React Map relies on dynamic Fiber inspection, it only works on Chromium-based browsers, React 16.8+ apps running in development mode (`localhost`), and currently mounted components—unmounted conditional branches do not exist in the live Fiber tree. Inspection is also read-only.

Even with those caveats, the thesis evaluation pointed straight at the highest-leverage fixes for the public `v1.0.0` release on the Chrome Web Store:

- **DOM nodes hidden by default** (directly addressing the visual clutter behind the `1.0` *Clear* score) alongside persistent `+/-` branch collapsing.
- **Instance-following selection** replacing `nodePath` pinning, plus automatic reconnection when Chrome suspends the Manifest V3 background service worker.

What remains open for future iterations is equally clear: inline editing of `props` and `state`, live DOM element highlighting on node hover, color-coding nodes by category (Custom Components, Providers, Router, DOM), support for non-Chromium browsers and React Server Components, and a proper task-based study to measure comprehension impact directly.
