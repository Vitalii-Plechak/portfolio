import * as React from "react";
import { cn } from "@/lib/utils";

import { CONTROL_STYLES } from "@/components/ui/control-styles";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(CONTROL_STYLES, "flex field-sizing-content min-h-16 py-2", className)}
      {...props}
    />
  );
}

export { Textarea };
