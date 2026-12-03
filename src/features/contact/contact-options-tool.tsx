"use client";

import { useMemo } from "react";

import { useWebMcpTool } from "@/hooks/use-web-mcp-tool";

type ContactOptionsToolProps = { bookingUrl: string; email: string; linkedinUrl: string };

export function ContactOptionsTool({ bookingUrl, email, linkedinUrl }: ContactOptionsToolProps) {
  const tool = useMemo(
    () => ({
      name: "get_contact_options",
      description: "Returns the ways to contact the developer: the booking URL, the email, and the LinkedIn URL.",
      inputSchema: { type: "object" as const, properties: {} },
      annotations: { readOnlyHint: true },
      execute: async () => JSON.stringify({ bookingUrl, email, linkedinUrl }),
    }),
    [bookingUrl, email, linkedinUrl],
  );

  useWebMcpTool(tool);

  return null;
}
