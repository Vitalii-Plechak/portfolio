import { useSyncExternalStore } from "react";

import { INITIAL_SECTION_ID, SECTIONS, type SectionId } from "@/lib/sections";

const listeners = new Set<() => void>();
let activeSectionId: SectionId = INITIAL_SECTION_ID;
let observer: IntersectionObserver | null = null;
let observedSections: HTMLElement[] = [];

function activate(sectionId: SectionId) {
  activeSectionId = sectionId;
  document.documentElement.dataset.section = sectionId;
  listeners.forEach((listener) => listener());
}

const BAND_TOP_RATIO = 0.3;

function findSectionIdAtBand(): SectionId {
  const bandTop = window.innerHeight * BAND_TOP_RATIO;
  const passedSection = SECTIONS.findLast(({ id }) => {
    const section = document.getElementById(id);

    return section !== null && section.getBoundingClientRect().top <= bandTop;
  });

  return passedSection?.id ?? INITIAL_SECTION_ID;
}

function isObservingCurrentPage() {
  return observedSections.length > 0 && observedSections.every((section) => section.isConnected);
}

function stopObserver() {
  observer?.disconnect();
  observer = null;
  observedSections = [];
}

function startObserver() {
  stopObserver();
  observer = new IntersectionObserver(() => activate(findSectionIdAtBand()), {
    rootMargin: `-${BAND_TOP_RATIO * 100}% 0px -${100 - BAND_TOP_RATIO * 100}% 0px`,
  });
  observedSections = SECTIONS.map(({ id }) => document.getElementById(id)).filter((section) => section !== null);
  observedSections.forEach((section) => observer?.observe(section));
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  if (!isObservingCurrentPage()) {
    startObserver();
  }

  return () => {
    listeners.delete(listener);

    if (listeners.size === 0) {
      stopObserver();
    }
  };
}

export function useActiveSection() {
  return useSyncExternalStore(
    subscribe,
    () => activeSectionId,
    () => INITIAL_SECTION_ID,
  );
}
