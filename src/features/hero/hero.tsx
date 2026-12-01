import { RichText } from "@payloadcms/richtext-lexical/react";

import { INLINE_MARKS_CONVERTERS } from "@/components/ui/inline-marks-converters";
import { getHomePage } from "@/lib/get-home-page";

export async function Hero() {
  const { hero } = await getHomePage();
  const { firstName, lastName, role, statement } = hero;

  return (
    <section id="hero" className="mx-auto grid min-h-svh w-content place-content-center gap-6">
      <h1 className="font-display text-7xl font-bold">
        {firstName} {lastName}
      </h1>
      <p className="text-3xl">
        <RichText data={role} converters={INLINE_MARKS_CONVERTERS} disableContainer />
      </p>
      <p className="max-w-prose">
        <RichText data={statement} converters={INLINE_MARKS_CONVERTERS} disableContainer />
      </p>
    </section>
  );
}
