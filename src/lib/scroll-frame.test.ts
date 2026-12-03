import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { readScrollFrame, subscribeToScrollFrame } from "./scroll-frame";

type Listener = () => void;

function stubBrowser({ scrollY = 0, scrollHeight = 2000, innerHeight = 1000 } = {}) {
  const listeners = new Map<string, Set<Listener>>();
  const frames: FrameRequestCallback[] = [];
  const browser = {
    scrollY,
    innerHeight,
    addEventListener: vi.fn((type: string, listener: Listener) => {
      listeners.set(type, (listeners.get(type) ?? new Set()).add(listener));
    }),
    removeEventListener: vi.fn((type: string, listener: Listener) => {
      listeners.get(type)?.delete(listener);
    }),
    requestAnimationFrame: vi.fn((callback: FrameRequestCallback) => frames.push(callback)),
    cancelAnimationFrame: vi.fn(),
  };

  vi.stubGlobal("window", browser);
  vi.stubGlobal("document", { documentElement: { scrollHeight } });
  vi.stubGlobal("requestAnimationFrame", browser.requestAnimationFrame);
  vi.stubGlobal("cancelAnimationFrame", browser.cancelAnimationFrame);

  return {
    browser,
    emit: (type: string) => listeners.get(type)?.forEach((listener) => listener()),
    runFrames: () => frames.splice(0).forEach((callback) => callback(0)),
    listenerCount: (type: string) => listeners.get(type)?.size ?? 0,
  };
}

describe("readScrollFrame", () => {
  beforeEach(() => stubBrowser({ scrollY: 250 }));
  afterEach(() => vi.unstubAllGlobals());

  it("gives the scroll position and the progress", () => {
    expect(readScrollFrame()).toEqual({ scrollY: 250, scrollableHeight: 1000, progress: 0.25 });
  });

  it("clamps the progress during an overscroll", () => {
    stubBrowser({ scrollY: -40 });

    expect(readScrollFrame().progress).toBe(0);
  });
});

describe("subscribeToScrollFrame", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("calls a new subscriber at once with the current frame", () => {
    stubBrowser({ scrollY: 500 });
    const subscriber = vi.fn();

    subscribeToScrollFrame(subscriber)();

    expect(subscriber).toHaveBeenCalledWith({ scrollY: 500, scrollableHeight: 1000, progress: 0.5 });
  });

  it("adds one listener for any number of subscribers", () => {
    const { listenerCount } = stubBrowser();
    const unsubscribers = [subscribeToScrollFrame(vi.fn()), subscribeToScrollFrame(vi.fn())];

    expect(listenerCount("scroll")).toBe(1);
    expect(listenerCount("resize")).toBe(1);

    unsubscribers.forEach((unsubscribe) => unsubscribe());
  });

  it("calls every subscriber once per frame for many scroll events", () => {
    const { emit, runFrames } = stubBrowser();
    const first = vi.fn();
    const second = vi.fn();
    const unsubscribers = [subscribeToScrollFrame(first), subscribeToScrollFrame(second)];
    first.mockClear();
    second.mockClear();

    emit("scroll");
    emit("scroll");
    emit("resize");
    runFrames();

    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);

    unsubscribers.forEach((unsubscribe) => unsubscribe());
  });

  it("stops calling an unsubscribed subscriber", () => {
    const { emit, runFrames } = stubBrowser();
    const stayer = vi.fn();
    const leaver = vi.fn();
    const stayerUnsubscribe = subscribeToScrollFrame(stayer);
    subscribeToScrollFrame(leaver)();
    leaver.mockClear();

    emit("scroll");
    runFrames();

    expect(leaver).not.toHaveBeenCalled();
    expect(stayer).toHaveBeenCalled();

    stayerUnsubscribe();
  });

  it("removes the listeners after the last unsubscribe", () => {
    const { listenerCount } = stubBrowser();

    subscribeToScrollFrame(vi.fn())();

    expect(listenerCount("scroll")).toBe(0);
    expect(listenerCount("resize")).toBe(0);
  });
});
