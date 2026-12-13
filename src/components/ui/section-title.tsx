import type { DefaultTypedEditorState } from "@payloadcms/richtext-lexical";
import { RichText } from "@payloadcms/richtext-lexical/react";

import { cn } from "@/lib/utils";

import { createSectionTitleConverters } from "./section-title-converters";

export function SectionTitle({
  id,
  title,
  className,
  emphasisClassName,
}: {
  id: string;
  title: DefaultTypedEditorState;
  className?: string;
  emphasisClassName?: string;
}) {
  return (
    <h2 id={id} className={cn("text-h1 uppercase [font-variation-settings:'wdth'_80,'opsz'_72]", className)}>
      <RichText data={title} converters={createSectionTitleConverters(emphasisClassName)} disableContainer />
    </h2>
  );
}
