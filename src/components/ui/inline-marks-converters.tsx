import { NodeFormat } from "@payloadcms/richtext-lexical";
import type { JSXConvertersFunction } from "@payloadcms/richtext-lexical/react";
import type { ReactNode } from "react";

import { HIGHLIGHT_COLORS, isHighlightColorKey } from "@/lib/highlight-colors";
import { cn } from "@/lib/utils";

type TextNodeWithState = { $?: { highlight?: string } };

export const INLINE_MARKS_CONVERTERS: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  paragraph: ({ node, nodesToJSX, childIndex }) => (
    <>
      {childIndex > 0 && <br />}
      {nodesToJSX({ nodes: node.children })}
    </>
  ),
  text: ({ node }) => {
    let content: ReactNode = node.text;

    if (node.format & NodeFormat.IS_BOLD) {
      content = <span className="font-bold text-accent">{content}</span>;
    }
    if (node.format & NodeFormat.IS_ITALIC) {
      content = <em className="font-serif text-[1.2em] leading-none italic">{content}</em>;
    }
    if (node.format & NodeFormat.IS_UNDERLINE) {
      content = (
        <span className="relative whitespace-nowrap">
          {content}
          <svg
            viewBox="0 0 200 20"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute bottom-[-0.32em] left-[-2%] h-[0.5em] w-[104%] overflow-visible"
          >
            <path d="M2 12 C40 4 80 18 120 9 S180 6 198 12" className="scribble-stroke" />
          </svg>
        </span>
      );
    }
    if (node.format & NodeFormat.IS_STRIKETHROUGH) {
      content = <s className="decoration-accent decoration-2">{content}</s>;
    }
    const highlightColor = (node as TextNodeWithState).$?.highlight;
    if (highlightColor && isHighlightColorKey(highlightColor)) {
      content = (
        <mark
          className={cn(
            "rounded-xs px-1 **:stroke-current **:text-inherit **:decoration-current",
            HIGHLIGHT_COLORS[highlightColor].className,
          )}
        >
          {content}
        </mark>
      );
    }

    return content;
  },
});

export const PARAGRAPH_CONVERTERS: JSXConvertersFunction = (args) => ({
  ...INLINE_MARKS_CONVERTERS(args),
  paragraph: ({ node, nodesToJSX }) => <p>{nodesToJSX({ nodes: node.children })}</p>,
});
