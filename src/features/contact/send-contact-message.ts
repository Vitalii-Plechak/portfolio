"use server";

import { getPayloadClient } from "@/lib/payload-client";
import { getSiteSettings } from "@/lib/get-site-settings";

import { processContactMessage, type ContactFormState } from "./process-contact-message";

export async function sendContactMessage(_previousState: ContactFormState, formData: FormData) {
  const [payload, { email: ownerEmail }] = await Promise.all([getPayloadClient(), getSiteSettings()]);
  return processContactMessage(formData, {
    ownerEmail,
    send: (email) => payload.sendEmail({ ...email, from: process.env.CONTACT_FROM_EMAIL }),
  });
}
