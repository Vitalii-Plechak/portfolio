import { revalidateTag } from "next/cache";
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from "payload";

import type { Config } from "@/payload-types";

type CacheSlug = keyof Config["collections"] | keyof Config["globals"];

function createRevalidateHook(slug: CacheSlug) {
  return ({ doc, req }: { doc: unknown; req: { context: Record<string, unknown> } }) => {
    if (!req.context.disableRevalidate) {
      revalidateTag(slug, { expire: 0 });
    }
    return doc;
  };
}

export function createCollectionRevalidateHooks(slug: CacheSlug) {
  const revalidate = createRevalidateHook(slug);
  return {
    afterChange: [revalidate as CollectionAfterChangeHook],
    afterDelete: [revalidate as CollectionAfterDeleteHook],
  };
}

export function createGlobalRevalidateHooks(slug: CacheSlug) {
  return {
    afterChange: [createRevalidateHook(slug) as GlobalAfterChangeHook],
  };
}
