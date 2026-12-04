import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonStyles = cva(
  `inline-flex shrink-0 link-icon-motion items-center justify-center gap-3 whitespace-nowrap
  disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0`,
  {
    variants: {
      variant: {
        primary: `min-h-13 bg-ink pr-6.5 pl-[calc(--spacing(6.5)+var(--slant)/2)] text-body leading-none font-bold
        text-ground transition-[translate,background-color] duration-180 [--slant:1rem]
        [clip-path:polygon(var(--slant)_0,100%_0,100%_100%,0_100%)] hover:-translate-y-0.5 hover:bg-accent
        focus-visible:[clip-path:none] motion-reduce:transition-none`,
        pill: `rounded-full bg-ink px-6 py-3 text-base font-bold text-ground transition-colors duration-180
        hover:bg-ink/90 motion-reduce:transition-none`,
        link: `inline link-underline whitespace-normal [&_svg]:ml-1.5 [&_svg]:inline [&_svg]:align-[calc(0.5cap-0.5rem)]
        [&_svg[data-icon=inline-start]]:mr-1.5 [&_svg[data-icon=inline-start]]:ml-0`,
      },
    },
    defaultVariants: {
      variant: "primary",
    },
  },
);

function buttonVariants(options?: Parameters<typeof buttonStyles>[0]) {
  return cn(buttonStyles(options));
}

function Button({ className, variant, ...props }: ButtonPrimitive.Props & VariantProps<typeof buttonStyles>) {
  return <ButtonPrimitive data-slot="button" className={buttonVariants({ variant, className })} {...props} />;
}

export { Button, buttonVariants };
