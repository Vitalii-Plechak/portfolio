import {
  BoldFeature,
  InlineToolbarFeature,
  ItalicFeature,
  lexicalEditor,
  StrikethroughFeature,
  TextStateFeature,
  UnderlineFeature,
} from "@payloadcms/richtext-lexical";

import { HIGHLIGHT_COLORS } from "@/lib/highlight-colors";

export const inlineMarksEditor = lexicalEditor({
  features: () => [
    BoldFeature(),
    ItalicFeature(),
    UnderlineFeature(),
    StrikethroughFeature(),
    TextStateFeature({
      state: {
        highlight: Object.fromEntries(
          Object.entries(HIGHLIGHT_COLORS).map(([key, { label, adminColor }]) => [
            key,
            { label, css: { "background-color": adminColor, color: "#1c2321" } },
          ]),
        ),
      },
    }),
    InlineToolbarFeature(),
  ],
});
