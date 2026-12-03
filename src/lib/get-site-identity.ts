import { convertLexicalToPlaintext } from "@payloadcms/richtext-lexical/plaintext";

import { getHomePage } from "./get-home-page";

export async function getSiteIdentity() {
  const { hero } = await getHomePage();

  return {
    fullName: `${hero.firstName} ${hero.lastName}`,
    role: convertLexicalToPlaintext({ data: hero.role }),
  };
}
