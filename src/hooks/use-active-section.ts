import { useSyncExternalStore } from "react";

import { INITIAL_SECTION_ID, SECTIONS, type SectionId } from "@/lib/sections";

const listeners = new Set<() => void>();
let activeSectionId: SectionId = INITIAL_SECTION_ID;
let observer: IntersectionObserver | null = null;

function activate(sectionId: SectionId) {
  activeSectionId = sectionId;
  document.documentElement.dataset.section = sectionId;
  listeners.forEach((listener) => listener());
}

function startObserver() {
  observer = new IntersectionObserver(
    (entries) => {
      const crossingEntry = entries.find((entry) => entry.isIntersecting);

      if (crossingEntry) {
        activate(crossingEntry.target.id as SectionId);
      }
    },
    { rootMargin: "-30% 0px -70% 0px" },
  );

  SECTIONS.forEach(({ id }) => {
    const section = document.getElementById(id);

    if (section) {
      observer?.observe(section);
    }
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  if (!observer) {
    startObserver();
  }

  return () => {
    listeners.delete(listener);

    if (listeners.size === 0) {
      observer?.disconnect();
      observer = null;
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
