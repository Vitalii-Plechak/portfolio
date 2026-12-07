import { NodeFormat } from "@payloadcms/richtext-lexical";
import type { JSXConvertersFunction } from "@payloadcms/richtext-lexical/react";

import { cn } from "@/lib/utils";

export function createSectionTitleConverters(emphasisClassName?: string): JSXConvertersFunction {
  return ({ defaultConverters }) => ({
    ...defaultConverters,
    paragraph: ({ node, nodesToJSX }) => <>{nodesToJSX({ nodes: node.children })}</>,
    text: ({ node }) =>
      node.format & NodeFormat.IS_BOLD ? (
        <span
          className={cn(
            `block text-[1.12em] leading-[0.86] font-extrabold tracking-tight
              [font-variation-settings:'wdth'_75,'opsz'_96]`,
            emphasisClassName,
          )}
        >
          {node.text}
        </span>
      ) : (
        <span
          className="mb-[0.12em] block text-[0.56em] leading-[1.08] font-[250] tracking-normal
            [font-variation-settings:'wdth'_100,'opsz'_48]"
        >
          {node.text}
        </span>
      ),
  });
}
