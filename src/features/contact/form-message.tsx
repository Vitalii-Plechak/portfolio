import { cva } from "class-variance-authority";

import { Alert, AlertDescription } from "@/components/ui/alert";

const formMessageVariants = cva("rounded-none border-0 border-l-4 bg-ink/5 px-4 py-3 text-ink", {
  variants: {
    tone: {
      success: "border-accent bg-accent/35",
      warning: "border-leather bg-leather/35",
      error: "border-spark bg-spark/30",
    },
  },
});

export function FormMessage({ tone, children }: { tone: "success" | "warning" | "error"; children: React.ReactNode }) {
  return (
    <Alert role="none" className={formMessageVariants({ tone })}>
      <AlertDescription className="text-body text-ink">{children}</AlertDescription>
    </Alert>
  );
}
