import { useLayoutEffect, useSyncExternalStore } from "react";

import { INITIAL_SECTION_ID, SECTIONS, type SectionId } from "@/lib/sections";

const listeners = new Set<() => void>();
let activeSectionId: SectionId = INITIAL_SECTION_ID;
let observer: IntersectionObserver | null = null;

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

function findSectionIdAtHash() {
  const hashTarget = document.getElementById(location.hash.slice(1));

  return SECTIONS.find(({ id }) => document.getElementById(id)?.contains(hashTarget))?.id;
}

function activateHashSectionBeforePaint() {
  if (observer) {
    return;
  }

  const hashSectionId = findSectionIdAtHash();

  if (hashSectionId) {
    activate(hashSectionId);
  }
}

function startObserver() {
  observer = new IntersectionObserver(() => activate(findSectionIdAtBand()), {
    rootMargin: `-${BAND_TOP_RATIO * 100}% 0px -${100 - BAND_TOP_RATIO * 100}% 0px`,
  });
  SECTIONS.forEach(({ id }) => {
    const section = document.getElementById(id);

    if (section) {
      observer?.observe(section);
    }
  });
}

function stopObserver() {
  observer?.disconnect();
  observer = null;
  activeSectionId = INITIAL_SECTION_ID;
  delete document.documentElement.dataset.section;
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  if (!observer) {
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
  useLayoutEffect(activateHashSectionBeforePaint, []);

  return useSyncExternalStore(
    subscribe,
    () => activeSectionId,
    () => INITIAL_SECTION_ID,
  );
}
