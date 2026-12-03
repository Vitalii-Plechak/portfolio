"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

import { FormMessage } from "./form-message";
import type { ContactFormState } from "./process-contact-message";
import { sendContactMessage } from "./send-contact-message";

const TOOL_DESCRIPTION =
  "Fills the contact form with a general inquiry for the user. The user reads the form and presses Send to confirm. Do not submit the form.";

const INITIAL_STATE: ContactFormState = { status: "idle" };

const CONTROL_CLASS = `h-auto rounded-none border-0 border-b-2 border-ink bg-ink/5 px-3.5 py-3 leading-snug md:text-body
  focus-visible:border-accent focus-visible:bg-ink/10 focus-visible:ring-0 aria-invalid:border-spark aria-invalid:ring-0
  dark:bg-ink/5 dark:focus-visible:bg-ink/10`;

function ResultMessage({ state }: { state: ContactFormState }) {
  if (state.status === "sent") {
    return <FormMessage tone="success">Thank you. Your message is sent.</FormMessage>;
  }
  if (state.status === "sendFailed") {
    return <FormMessage tone="error">The message did not send. Try again or use the email link.</FormMessage>;
  }
}

export function ContactForm() {
  const [state, formAction, isPending] = useActionState(sendContactMessage, INITIAL_STATE);
  const values = "values" in state ? state.values : { name: "", email: "", message: "" };
  const errors = state.status === "invalid" ? state.errors : {};

  return (
    <form action={formAction} toolname="send_message" tooldescription={TOOL_DESCRIPTION}>
      <FieldGroup className="gap-3.5 pt-2">
        <Field data-invalid={Boolean(errors.name)}>
          <FieldLabel htmlFor="contact-name">
            Name <span className="text-spark">*</span>
          </FieldLabel>
          <Input
            id="contact-name"
            name="name"
            toolparamdescription="The full name of the person who writes the message."
            defaultValue={values.name}
            maxLength={100}
            required
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            className={CONTROL_CLASS}
          />
          <FieldError id="contact-name-error">{errors.name}</FieldError>
        </Field>
        <Field data-invalid={Boolean(errors.email)}>
          <FieldLabel htmlFor="contact-email">
            Email <span className="text-spark">*</span>
          </FieldLabel>
          <Input
            id="contact-email"
            name="email"
            toolparamdescription="The email address where the developer replies."
            type="email"
            defaultValue={values.email}
            maxLength={254}
            required
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            className={CONTROL_CLASS}
          />
          <FieldError id="contact-email-error">{errors.email}</FieldError>
        </Field>
        <Field data-invalid={Boolean(errors.message)}>
          <FieldLabel htmlFor="contact-message">
            Message <span className="text-spark">*</span>
          </FieldLabel>
          <Textarea
            id="contact-message"
            name="message"
            toolparamdescription="The text of the message, up to 5000 characters."
            defaultValue={values.message}
            maxLength={5000}
            required
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "contact-message-error" : undefined}
            className={cn(CONTROL_CLASS, "min-h-30 resize-y")}
          />
          <FieldError id="contact-message-error">{errors.message}</FieldError>
        </Field>
        <input
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          toolparamdescription="Always leave this field empty. A filled value makes the submission fail."
          className="hidden"
        />
        <Button type="submit" variant="pill" disabled={isPending} className="justify-self-start">
          {isPending ? "Sending…" : "Send message"}
        </Button>
        <div role="status" aria-live="polite">
          <ResultMessage state={state} />
        </div>
      </FieldGroup>
    </form>
  );
}
