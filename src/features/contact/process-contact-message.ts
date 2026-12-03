import { z } from "zod";

export type ContactField = "name" | "email" | "message";

export type ContactValues = Record<ContactField, string>;

export type ContactFormState =
  | { status: "idle" }
  | { status: "sent" }
  | { status: "invalid"; errors: Partial<Record<ContactField, string>>; values: ContactValues }
  | { status: "sendFailed"; values: ContactValues };

export type ContactEmail = {
  to: string;
  replyTo: string;
  subject: string;
  text: string;
};

type ContactMessageDependencies = {
  send: (email: ContactEmail) => Promise<unknown>;
  ownerEmail: string;
};

const HONEYPOT_FIELD = "website";
const REQUIRED_MESSAGE = "This field is required.";

function createTextSchema(limit: number) {
  return z.string().trim().min(1, REQUIRED_MESSAGE).max(limit, `Use up to ${limit} characters.`);
}

const contactSchema = z.object({
  name: createTextSchema(100),
  email: createTextSchema(254).pipe(z.email("Enter a valid email address.")),
  message: createTextSchema(5000),
});

export function readContactValues(formData: FormData): ContactValues {
  const read = (field: ContactField) =>
    String(formData.get(field) ?? "")
      .replace(/\r\n/g, "\n")
      .trim();
  return { name: read("name"), email: read("email"), message: read("message") };
}

function validate(values: ContactValues) {
  const errors: Partial<Record<ContactField, string>> = {};
  const result = contactSchema.safeParse(values);
  for (const issue of result.error?.issues ?? []) {
    const field = issue.path[0] as ContactField;
    errors[field] ??= issue.message;
  }
  return errors;
}

export async function processContactMessage(
  formData: FormData,
  { send, ownerEmail }: ContactMessageDependencies,
): Promise<ContactFormState> {
  if (formData.get(HONEYPOT_FIELD)) {
    return { status: "sent" };
  }

  const values = readContactValues(formData);
  const errors = validate(values);
  if (Object.keys(errors).length > 0) {
    return { status: "invalid", errors, values };
  }

  try {
    await send({
      to: ownerEmail,
      replyTo: values.email,
      subject: `Portfolio message from ${values.name.replace(/\s+/g, " ")}`,
      text: `Name: ${values.name}\nEmail: ${values.email}\n\n${values.message}`,
    });
  } catch (error) {
    console.error("Contact message send failed", error);
    return { status: "sendFailed", values };
  }
  return { status: "sent" };
}
