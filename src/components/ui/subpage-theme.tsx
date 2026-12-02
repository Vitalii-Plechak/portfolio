"use client";

import { useEffect } from "react";

import { INITIAL_SECTION_ID, SECTIONS } from "@/lib/sections";

function getTargetSectionId() {
  const hashId = window.location.hash.slice(1);

  return SECTIONS.find(({ id }) => id === hashId)?.id ?? INITIAL_SECTION_ID;
}

function applySubpageTheme(change: (root: HTMLElement) => void) {
  const root = document.documentElement;

  root.dataset.themeSwitching = "";
  change(root);
  requestAnimationFrame(() => requestAnimationFrame(() => delete root.dataset.themeSwitching));
}

export function SubpageTheme() {
  useEffect(() => {
    applySubpageTheme((root) => root.setAttribute("data-subpage", ""));

    return () =>
      applySubpageTheme((root) => {
        root.removeAttribute("data-subpage");
        root.dataset.section = getTargetSectionId();
      });
  }, []);

  return null;
}
