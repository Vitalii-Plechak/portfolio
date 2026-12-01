export const HIGHLIGHT_COLORS = {
  accent: { label: "Section accent", adminColor: "#9ad8bd", className: "bg-accent text-ground" },
  crest: { label: "Crest", adminColor: "#e0f354", className: "bg-crest text-graphite" },
  glacier: { label: "Glacier", adminColor: "#5fd3f3", className: "bg-glacier text-graphite" },
  mandarin: { label: "Mandarin", adminColor: "#fd550a", className: "bg-mandarin text-graphite" },
  sage: { label: "Sage", adminColor: "#b9c7a3", className: "bg-sage-light text-graphite" },
} as const;

export type HighlightColorKey = keyof typeof HIGHLIGHT_COLORS;

export function isHighlightColorKey(value: string): value is HighlightColorKey {
  return value in HIGHLIGHT_COLORS;
}
