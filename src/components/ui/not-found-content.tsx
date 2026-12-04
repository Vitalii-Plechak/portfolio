import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export function NotFoundContent() {
  return (
    <div
      className="mx-auto flex min-h-svh w-content flex-col items-center justify-center py-20 text-center
        [--accent:var(--color-crest)]"
    >
      <p
        className="text-[clamp(6rem,18vw,16rem)] leading-[0.8] font-extrabold text-crest uppercase
          [font-variation-settings:'wdth'_75,'opsz'_96] dark:[text-shadow:0_0_60px_rgb(224_243_84/0.18)]"
      >
        404
      </p>
      <h1 className="mt-4 max-w-[16ch] text-shirt uppercase [font-variation-settings:'wdth'_75,'opsz'_96]">
        Page not found
      </h1>
      <p
        className="mt-6 max-w-[30ch] font-serif text-[clamp(1.5rem,2.8vw,2.75rem)] leading-tight font-medium text-shirt
          italic"
      >
        This address does not lead to a page.
      </p>
      <Link href="/" className={buttonVariants({ className: "mt-10" })}>
        Go to the home page
      </Link>
    </div>
  );
}
