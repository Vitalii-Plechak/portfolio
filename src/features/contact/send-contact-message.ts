"use server";

import { checkBotId } from "botid/server";

import { getPayloadClient } from "@/lib/payload-client";
import { getSiteSettings } from "@/lib/get-site-settings";

import { processContactMessage, readContactValues, type ContactFormState } from "./process-contact-message";

export async function sendContactMessage(_previousState: ContactFormState, formData: FormData) {
  const { isBot } = await checkBotId({
    developmentOptions: { bypass: process.env.NODE_ENV === "development" ? "HUMAN" : undefined },
  });
  if (isBot) {
    return { status: "sendFailed", values: readContactValues(formData) } satisfies ContactFormState;
  }

  const [payload, { email: ownerEmail }] = await Promise.all([getPayloadClient(), getSiteSettings()]);
  return processContactMessage(formData, {
    ownerEmail,
    send: (email) => payload.sendEmail({ ...email, from: process.env.CONTACT_FROM_EMAIL }),
  });
}
