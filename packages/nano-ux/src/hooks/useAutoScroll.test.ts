import assert from "node:assert/strict";
import { describe, it, type TestContext } from "node:test";
import { setImmediate } from "node:timers/promises";
import React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { type AutoScrollOptions, useAutoScroll } from "./useAutoScroll.ts";

class ScrollContainer extends EventTarget {
  nodeType = 1;
  nodeName = "DIV";
  clientHeight = 100;
  scrollHeight = 500;
  scrollTop = 0;
  scrolls: ScrollToOptions[] = [];

  scrollTo(options: ScrollToOptions) {
    this.scrolls.push(options);

    this.scrollTop = Math.min(options.top ?? 0, this.scrollHeight - this.clientHeight);
  }

  scrollFromBottom(distance: number) {
    this.scrollTop = this.scrollHeight - this.clientHeight - distance;
    flushSync(() => this.dispatchEvent(new Event("scroll")));
  }
}

type FeedProps = Partial<AutoScrollOptions> & { visible?: boolean };

const createFeed = (context: TestContext) => {
  const element = new ScrollContainer();

  const ownerDocument = Object.assign(new EventTarget(), {
    createElement: () => element,
    createElementNS: () => element,
  });

  const container = Object.assign(new EventTarget(), {
    nodeType: 1,
    tagName: "DIV",
    ownerDocument,
    appendChild() {},
    insertBefore() {},
    removeChild() {},
  });

  const root = createRoot(container as unknown as HTMLElement);

  Object.assign(globalThis, { window: { HTMLIFrameElement: class {} } });

  context.after(async () => {
    root.unmount();
    await setImmediate();
    Reflect.deleteProperty(globalThis, "window");
  });

  let renders = 0;

  const Feed = ({ visible = true, dependencies = [], ...options }: FeedProps) => {
    renders++;

    const props = useAutoScroll({ dependencies, ...options });

    if (!visible) return null;

    const view = React.createElement("div", props);
    return view;
  };

  const render = (props: FeedProps = {}) => {
    flushSync(() => root.render(React.createElement(Feed, props)));
  };

  const feed = { element, render, getRenderCount: () => renders };
  return feed;
};

describe("useAutoScroll", () => {
  it("renders without a browser on the server", () => {
    const Feed = () => {
      const props = useAutoScroll({ dependencies: [] });
      const view = React.createElement("div", props);
      return view;
    };

    assert.equal(renderToString(React.createElement(Feed)), "<div></div>");
  });

  it("scrolls instantly on mount, message append and streaming updates", (context) => {
    const { element, render } = createFeed(context);

    render({ dependencies: [1, ""] });
    element.scrollHeight = 600;
    render({ dependencies: [2, ""] });
    element.scrollHeight = 620;
    render({ dependencies: [2, "text"] });

    assert.deepEqual(element.scrolls, [
      { top: 500, behavior: "instant" },
      { top: 600, behavior: "instant" },
      { top: 620, behavior: "instant" },
    ]);
  });

  it("does not scroll on unrelated renders", (context) => {
    const { element, render } = createFeed(context);

    render({ dependencies: [1] });
    element.scrollFromBottom(20);
    render({ dependencies: [1] });
    assert.equal(element.scrollTop, 380);
  });

  it("pauses at 48 pixels without rendering and resumes within 47 pixels", (context) => {
    const { element, render, getRenderCount } = createFeed(context);

    render({ dependencies: [1] });
    element.scrollFromBottom(48);
    assert.equal(getRenderCount(), 1);
    element.scrollHeight = 600;
    render({ dependencies: [2] });
    assert.equal(element.scrollTop, 352);

    element.scrollFromBottom(47);
    element.scrollHeight = 700;
    render({ dependencies: [3] });
    assert.equal(element.scrollTop, 600);
  });

  it("uses the custom threshold and resumes at the bottom", (context) => {
    const { element, render } = createFeed(context);

    render({ dependencies: [1], threshold: 10 });
    element.scrollFromBottom(10);
    element.scrollHeight = 600;
    render({ dependencies: [2], threshold: 10 });
    assert.equal(element.scrollTop, 390);

    element.scrollFromBottom(0);
    element.scrollHeight = 700;
    render({ dependencies: [3], threshold: 10 });
    assert.equal(element.scrollTop, 600);
  });

  it("resumes immediately when only the reset key changes", (context) => {
    const { element, render } = createFeed(context);

    render({ resetKey: "first" });
    element.scrollFromBottom(100);
    render({ resetKey: "second" });
    assert.equal(element.scrollTop, 400);
  });

  it("follows a late mount and preserves a pause across remounts until reset", (context) => {
    const { element, render } = createFeed(context);

    render({ visible: false });
    render();
    assert.equal(element.scrollTop, 400);

    element.scrollFromBottom(100);
    render({ visible: false });
    element.scrollTop = 0;
    render();
    assert.equal(element.scrollTop, 0);

    render({ visible: false });
    render({ visible: false, resetKey: 1 });
    assert.equal(element.scrollTop, 0);
    render({ resetKey: 1 });
    assert.equal(element.scrollTop, 400);
  });
});
