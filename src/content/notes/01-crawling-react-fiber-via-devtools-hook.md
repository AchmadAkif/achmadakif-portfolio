---
title: Crawling the React Fiber tree via __REACT_DEVTOOLS_GLOBAL_HOOK__
publishedAt: 2026-05-16
summary: How React Map intercepts live React commits, flattens transparent fibers, and splits full-tree broadcasts from on-demand node inspection across a Manifest V3 bridge.
project: react-map
draft: false
---

To draw a live component tree of an arbitrary React app, a DevTools extension cannot rely on reading the DOM. By the time React commits to the DOM, function components, context providers, memos, and hook state have already disappeared—only host elements remain. The real component hierarchy lives inside React's internal **Fiber tree**.

Rather than asking developers to import a custom library into their app, **React Map** taps into the same entry point the official React Developer Tools uses: `window.__REACT_DEVTOOLS_GLOBAL_HOOK__`.

## Why injection has to cross the isolated world boundary

In Chrome Manifest V3, a content script shares the page's DOM but runs in an **isolated JavaScript world**. Reading `window.__REACT_DEVTOOLS_GLOBAL_HOOK__` directly from `content-script.ts` returns `undefined`, because React and React DevTools attach that global to the page's main world.

To reach it, the content script injects a `<script>` tag pointing to `installHook.js` into `document.body`. Early prototypes used a `setTimeout` delay to wait for `<body>` to exist, which raced with fast-loading pages. Replacing that with a `MutationObserver` on `document.documentElement` made injection deterministic—if `<body>` is already present it injects immediately, otherwise it observes until the element appears and disconnects right away.

## Patching `onCommitFiberRoot` without missing the initial render

Once `installHook.js` runs in the page context, it looks up `window.__REACT_DEVTOOLS_GLOBAL_HOOK__` and wraps `onCommitFiberRoot`, which React calls every time a render commits:

```ts
const __original_onCommitFiberRootFn = devtoolsGlobalHook.onCommitFiberRoot;

const debouncedFiberTraversal = debounce((root: FiberRoot) => {
  latestCommittedRoot = root;
  sendTreeSnapshot(root);

  if (selectedInstanceId !== null) {
    sendSelectedNodeSnapshot(root, selectedInstanceId);
  }
}, 500);

// Hydrate already-mounted roots in case the first commit happened before injection
if (devtoolsGlobalHook.getFiberRoots) {
  const roots = devtoolsGlobalHook.getFiberRoots(1);
  roots.forEach((root: FiberRoot) => debouncedFiberTraversal(root));
}

devtoolsGlobalHook.onCommitFiberRoot = function onCommitFiberRoot(
  rendererID: number,
  root: FiberRoot,
  ...rest: unknown[]
) {
  latestCommittedRoot = root;
  debouncedFiberTraversal(root);
  return __original_onCommitFiberRootFn(rendererID, root, ...rest);
};
```

Two small details here prevented real bugs:

- **Hydrating already-mounted roots**: Because `installHook.js` is injected into `<body>`, the app's first commit often finishes before our patch is in place. Querying `devtoolsGlobalHook.getFiberRoots(1)` immediately on startup ensures the tree renders even if the user never triggers another state update.
- **Debouncing at 500ms**: Rapid typing, animations, or drag interactions can fire dozens of commits per second. Always capturing `latestCommittedRoot` synchronously while debouncing the traversal keeps the inspected app responsive and guarantees we crawl the freshest root.

Always forwarding the call to `__original_onCommitFiberRootFn` is equally critical—without it, React DevTools itself stops receiving updates.

## Splitting minimal tree broadcasts from detailed node inspection

Early versions serialized props and hook state for **every** node in the tree on every commit. On a medium-sized app, serializing large prop objects, nested React elements, circular references, and `Symbol()` values for hundreds of fibers made payloads huge and noticeably slowed down the bridge.

The fix was splitting `fiberCrawler.ts` into two modes:

1. **Minimal tree broadcast (`traverseFiberMinimal`)**: Walks `root.current` with `includeDetails: false`. Each serialized node carries only its display name, `nodeType` label, `isDOM` flag, `instanceId`, and `children`.
2. **On-demand detail snapshot (`serializeNodeDetail`)**: Runs only for the single currently selected fiber, extracting details tailored to its `WorkTag`—`memoizedProps` as raw text for `HostText`, `classState` and `props` for class components, `props` only for DOM nodes, and hook state plus `props` for function components.

While crawling, we also flatten **transparent fibers** (`HostRoot` and `Mode` / `StrictMode`) by promoting their children directly into the parent, and skip raw `HostText` nodes nested directly inside DOM elements so the visual tree stays readable instead of filling with boilerplate wrappers.

## Moving snapshots across the MV3 bridge

Because the DevTools panel cannot talk directly to the page script, every snapshot travels through four hops:

1. **`installHook.ts` → `content-script.ts`** via `window.postMessage` scoped to `window.location.origin`.
2. **`content-script.ts` → `background.ts`** via `chrome.runtime.sendMessage`.
3. **`background.ts`** caches the latest `{ tree, selectedNode, selectedInstanceId }` per `sender.tab.id` and forwards **only the changed slice** (`tree-minimal` or `node-detail`) over a long-lived `chrome.runtime.Port` keyed by tab ID.
4. **DevTools panel** receives the port message and updates either the `react-d3-tree` visualization or the inspector sidebar without re-rendering the other.

Forwarding only what changed matters more than it sounds: resending the full tree whenever a user clicks a node would reset the drawn tree layout, and resending cached details alongside a new tree could briefly flash stale props before the fresh detail snapshot arrives. Separating the two streams keeps both the graph and the inspector fast and predictable.
