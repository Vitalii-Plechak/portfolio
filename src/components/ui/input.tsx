import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "@/lib/utils";

import { CONTROL_STYLES } from "@/components/ui/control-styles";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        CONTROL_STYLES,
        `h-8 min-w-0 py-1 file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-small file:font-medium
        file:text-foreground disabled:pointer-events-none`,
        className,
      )}
      {...props}
    />
  );
}

export { Input };
