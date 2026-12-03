import { useEffect } from "react";

type WebMcpTool = {
  name: string;
  description: string;
  inputSchema: { type: "object"; properties: Record<string, unknown>; required?: string[] };
  annotations?: { readOnlyHint?: boolean };
  execute: (input: Record<string, unknown>) => Promise<string>;
};

declare global {
  interface Document {
    modelContext?: {
      registerTool: (tool: WebMcpTool, options: { signal: AbortSignal }) => Promise<unknown> | void;
    };
  }
}

export function useWebMcpTool(tool: WebMcpTool) {
  useEffect(() => {
    const { modelContext } = document;

    if (!modelContext) {
      return;
    }

    const controller = new AbortController();
    const register = async () => modelContext.registerTool(tool, { signal: controller.signal });

    register().catch((error: unknown) => {
      if (!controller.signal.aborted) {
        reportError(error);
      }
    });

    return () => controller.abort();
  }, [tool]);
}
