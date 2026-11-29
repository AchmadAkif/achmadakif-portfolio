---
title: React Map
summary: Chrome DevTools extension that visualizes a live React application's component hierarchy as an interactive tree with real-time props and state inspection.
status: active
year: 2026
stack:
  - TypeScript
  - React
  - Chrome Extension (MV3)
  - react-d3-tree
  - Tailwind CSS
  - Vite
repoUrl: https://github.com/AchmadAkif/react-map
liveUrl: https://chromewebstore.google.com/detail/react-map/oeainfdgfdepkmpelemllinkpfiohglo
screenshots:
  - src: ../../assets/screenshots/react-map.png
    alt: React Map DevTools panel showing a live interactive React component hierarchy tree alongside the component inspector sidebar
    caption: Interactive React component tree rendered inside Chrome DevTools with live props and state inspection.
---

React DevTools is great for drilling into individual components, but its vertical indented list makes it hard to grasp the overall shape of a growing application. **React Map** turns that hierarchy into an interactive, pannable tree inside Chrome DevTools so you can see how components relate to one another at a glance while inspecting live props, hooks, and state.

The project began as part of my bachelor's degree thesis exploring how visualization tooling can give developers clearer mental models of live React applications, and is now published on the Chrome Web Store.

## How it works

React Map runs as a Manifest V3 Chrome extension alongside the official React Developer Tools extension:

1. **Hook interception**: A content script injects a page-context script that patches `window.__REACT_DEVTOOLS_GLOBAL_HOOK__.onCommitFiberRoot` and hydrates any already-mounted roots via `getFiberRoots(1)`.
2. **Split-mode Fiber crawling**: On each committed render (debounced), the crawler broadcasts a minimal tree snapshot without props or state to keep updates lightweight. Full details—props, hooks, class state, or raw text—are serialized only for the currently selected node.
3. **MV3 messaging bridge**: Snapshots flow from the page script through the content script and background service worker (which caches the latest state per tab and forwards only diffs) to the DevTools panel.

## Key capabilities

- **Interactive component tree**: Powered by `react-d3-tree`, with configurable orientation, node spacing, DOM node filtering (hidden by default so React components stand out), and explicit `+/-` branch collapsing that persists across live re-renders.
- **Click-to-select inspection**: Clicking any node—or jumping to it via `cmdk`-powered search—opens a resizable inspector panel showing tailored details for function components, class components, DOM nodes, and text nodes.
- **Instance-following selection**: Selected nodes are tracked by their React component instance rather than tree position, so selection survives re-renders and sibling reordering while clearly distinguishing hidden and unmounted nodes.
- **Resilient DevTools connection**: Automatically reconnects when the Manifest V3 background service worker stops and keeps the selected node in sync.
