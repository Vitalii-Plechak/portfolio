import { describe, expect, it, vi } from "vitest";

import { processContactMessage, type ContactEmail } from "./process-contact-message";

const OWNER_EMAIL = "owner@example.com";

function createFormData(fields: Record<string, string>) {
  const formData = new FormData();
  for (const [name, value] of Object.entries(fields)) {
    formData.set(name, value);
  }
  return formData;
}

const validFields = { name: "Ada", email: "ada@example.com", message: "Hello there" };

function createSender() {
  const sent: ContactEmail[] = [];
  return { sent, send: async (email: ContactEmail) => void sent.push(email) };
}

describe("processContactMessage", () => {
  it("emails the owner with the visitor's email as reply-to", async () => {
    const { sent, send } = createSender();

    const state = await processContactMessage(createFormData(validFields), { send, ownerEmail: OWNER_EMAIL });

    expect(state).toEqual({ status: "sent" });
    expect(sent).toEqual([
      {
        to: OWNER_EMAIL,
        replyTo: "ada@example.com",
        subject: "Portfolio message from Ada",
        text: "Name: Ada\nEmail: ada@example.com\n\nHello there",
      },
    ]);
  });

  it("returns field errors for invalid input without sending", async () => {
    const { sent, send } = createSender();
    const fields = { name: "x".repeat(101), email: "not-an-email", message: "y".repeat(5001) };

    const state = await processContactMessage(createFormData(fields), { send, ownerEmail: OWNER_EMAIL });

    expect(state).toMatchObject({ status: "invalid", values: fields });
    expect(state.status === "invalid" && Object.keys(state.errors)).toEqual(["name", "email", "message"]);
    expect(sent).toEqual([]);
  });

  it("returns required errors for missing fields without sending", async () => {
    const { sent, send } = createSender();

    const state = await processContactMessage(createFormData({ name: "   ", message: "Hi" }), {
      send,
      ownerEmail: OWNER_EMAIL,
    });

    expect(state).toMatchObject({ status: "invalid", values: { name: "", email: "", message: "Hi" } });
    expect(state.status === "invalid" && Object.keys(state.errors)).toEqual(["name", "email"]);
    expect(sent).toEqual([]);
  });

  it("fakes success for a filled honeypot without sending", async () => {
    const { sent, send } = createSender();

    const state = await processContactMessage(createFormData({ ...validFields, website: "https://spam.test" }), {
      send,
      ownerEmail: OWNER_EMAIL,
    });

    expect(state).toEqual({ status: "sent" });
    expect(sent).toEqual([]);
  });

  it("returns a send failure and keeps the input", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const send = async () => {
      throw new Error("Resend is down");
    };

    const state = await processContactMessage(createFormData(validFields), { send, ownerEmail: OWNER_EMAIL });

    expect(state).toEqual({ status: "sendFailed", values: validFields });
  });
});
