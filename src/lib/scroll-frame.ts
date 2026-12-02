import { measureScrollableHeight } from "./scroll";

export type ScrollFrame = { scrollY: number; scrollableHeight: number; progress: number };

type ScrollFrameSubscriber = (frame: ScrollFrame) => void;

const subscribers = new Set<ScrollFrameSubscriber>();
let scheduledFrame = 0;

export function readScrollFrame(): ScrollFrame {
  const scrollableHeight = measureScrollableHeight();
  const { scrollY } = window;

  return { scrollY, scrollableHeight, progress: Math.min(Math.max(scrollY / scrollableHeight, 0), 1) };
}

function runFrame() {
  scheduledFrame = 0;
  const frame = readScrollFrame();

  subscribers.forEach((subscriber) => subscriber(frame));
}

function scheduleFrame() {
  scheduledFrame ||= requestAnimationFrame(runFrame);
}

export function subscribeToScrollFrame(subscriber: ScrollFrameSubscriber) {
  if (subscribers.size === 0) {
    window.addEventListener("scroll", scheduleFrame, { passive: true });
    window.addEventListener("resize", scheduleFrame);
  }

  subscribers.add(subscriber);
  subscriber(readScrollFrame());

  return () => {
    subscribers.delete(subscriber);

    if (subscribers.size === 0) {
      window.removeEventListener("scroll", scheduleFrame);
      window.removeEventListener("resize", scheduleFrame);
      cancelAnimationFrame(scheduledFrame);
      scheduledFrame = 0;
    }
  };
}
