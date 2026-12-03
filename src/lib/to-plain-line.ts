import { convertLexicalToPlaintext } from "@payloadcms/richtext-lexical/plaintext";

export function toPlainLine(data: Parameters<typeof convertLexicalToPlaintext>[0]["data"]) {
  return convertLexicalToPlaintext({ data }).replace(/\s+/g, " ").trim();
}
