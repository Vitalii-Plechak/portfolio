"use server";

import { updateTag } from "next/cache";

import { getPayloadClient } from "@/lib/payload-client";

import { addMark } from "./visitor-count-add-mark";

export async function markVisitor() {
  try {
    const total = await addMark(await getPayloadClient());
    updateTag("visitor-count");
    return total;
  } catch (error) {
    console.error("The visitor mark failed.", error);
  }
}
