import { NodeFormat, type DefaultTypedEditorState } from "@payloadcms/richtext-lexical";
import type { Payload } from "payload";

import type { HighlightColorKey } from "@/lib/highlight-colors";
import { getPayloadClient } from "@/lib/payload-client";

const SEED_CONTEXT = { disableRevalidate: true };

function richTextLine(
  ...segments: [text: string, format: number, highlight?: HighlightColorKey][]
): DefaultTypedEditorState {
  return {
    root: {
      type: "root",
      format: "",
      indent: 0,
      version: 1,
      direction: "ltr",
      children: [
        {
          type: "paragraph",
          format: "",
          indent: 0,
          version: 1,
          direction: "ltr",
          textFormat: 0,
          textStyle: "",
          children: segments.map(([text, format, highlight]) => ({
            type: "text" as const,
            text,
            format,
            detail: 0,
            mode: "normal" as const,
            style: "",
            version: 1,
            ...(highlight && { $: { highlight } }),
          })),
        },
      ],
    },
  };
}

export async function seed(payload: Payload) {
  await payload.updateGlobal({
    slug: "home-page",
    context: SEED_CONTEXT,
    data: {
      hero: {
        firstName: "Lorem",
        lastName: "Ipsum",
        role: richTextLine(["Dolor ", 0], ["sit", NodeFormat.IS_BOLD], [" amet", 0]),
        statement: richTextLine(
          ["Consectetur ", 0],
          ["adipiscing", NodeFormat.IS_BOLD, "mandarin"],
          [" ", 0],
          ["elit", NodeFormat.IS_STRIKETHROUGH],
          [", ", 0],
          ["sed do eiusmod tempor", NodeFormat.IS_UNDERLINE],
          [" ", 0],
          ["incididunt", 0, "glacier"],
          [" ", 0],
          ["ut", NodeFormat.IS_ITALIC],
          [" ", 0],
          ["labore", NodeFormat.IS_UNDERLINE],
          [".", 0],
        ),
      },
    },
  });
}

if (process.env.npm_lifecycle_event === "seed") {
  const payload = await getPayloadClient();
  await seed(payload);
  await payload.destroy();
}
