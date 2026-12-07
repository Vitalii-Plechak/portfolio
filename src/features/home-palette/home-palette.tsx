"use client";

import { useLayoutEffect, useRef } from "react";

import { FooterState } from "./footer-state";

import "./home-palette.css";

export function HomePalette() {
  const markerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const marker = markerRef.current;

    if (!marker) {
      return;
    }

    marker.dataset.homePalette = "";

    return () => {
      delete marker.dataset.homePalette;
    };
  }, []);

  return (
    <>
      <div ref={markerRef} hidden data-home-palette />
      <FooterState />
    </>
  );
}
