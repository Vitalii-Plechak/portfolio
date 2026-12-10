import { convertLexicalToMarkdown, editorConfigFactory } from "@payloadcms/richtext-lexical";
import type { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical";

import { getPayloadClient } from "@/lib/payload-client";
import { contentEditor } from "@/payload/content-editor";

export async function toContentMarkdown(content: SerializedEditorState | null | undefined) {
  if (!content) {
    return "";
  }

  const { config } = await getPayloadClient();
  const editorConfig = await editorConfigFactory.fromEditor({ config, editor: contentEditor });

  return convertLexicalToMarkdown({ data: content, editorConfig });
}
