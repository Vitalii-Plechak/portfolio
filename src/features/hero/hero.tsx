import { RichText } from "@payloadcms/richtext-lexical/react";
import Link from "next/link";
import { Suspense } from "react";

import { INLINE_MARKS_CONVERTERS } from "@/components/ui/inline-marks-converters";
import { JsonLd } from "@/components/ui/json-ld";
import { BASE_LOCATION } from "@/lib/base-location";
import { getHomePage } from "@/lib/get-home-page";
import { getPersonStructuredData } from "@/lib/get-person-structured-data";

import { BookCallBadge } from "./book-call-badge";
import { BaseClock } from "./base-clock";
import { ClockSkeleton } from "./clock-skeleton";
import { HeroBackdrop } from "./hero-backdrop";
import { VisitorDifference, VisitorTime } from "./visitor-clock";
import { WeatherLine } from "./weather-line";

const CLOCK_CLASS =
  "absolute top-[calc(var(--spacing-header-offset)+2svh)] flex animate-hero-entrance items-baseline gap-x-4 text-small text-ink-soft [--hero-entrance-delay:0.4s]";

function NameWord({ word, delay, className }: { word: string; delay: string; className: string }) {
  return (
    <span
      aria-hidden="true"
      style={{ "--hero-entrance-delay": delay } as React.CSSProperties}
      className={`flex origin-top animate-hero-entrance gap-[0.04em] max-md:justify-center md:scale-y-200 ${className}`}
    >
      {[...word].map((letter, index) => (
        <span key={index}>{letter}</span>
      ))}
    </span>
  );
}

export async function Hero({ children }: { children?: React.ReactNode }) {
  const [{ hero }, person] = await Promise.all([getHomePage(), getPersonStructuredData()]);
  const { firstName, lastName, role, statement } = hero;

  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="relative mx-auto flex min-h-svh w-content flex-col pt-[calc(var(--spacing-header-offset)+7svh)] pb-24
        [--accent:var(--color-crest)] [--name-size:calc(var(--container-content)*0.1365)] max-md:min-h-0 max-md:pt-33
        max-md:pb-8 max-md:[--name-size:27vw]"
    >
      <JsonLd data={person} />
      <HeroBackdrop />
      <div className={`${CLOCK_CLASS} left-0`}>
        <span className="flex items-baseline gap-1.5">
          {BASE_LOCATION.name}
          <BaseClock />
        </span>
        <div className="max-md:hidden">
          <Suspense fallback={<ClockSkeleton className="h-3.5 w-24" />}>
            <WeatherLine />
          </Suspense>
        </div>
      </div>
      <div className={`${CLOCK_CLASS} right-0`}>
        <span className="flex items-baseline gap-1.5">
          Your time
          <VisitorTime />
        </span>
        <div className="max-md:hidden">
          <VisitorDifference />
        </div>
      </div>
      <h1
        id="hero-title"
        aria-label={`${firstName} ${lastName}`}
        className="flex text-(length:--name-size) leading-[0.74] font-extrabold tracking-normal text-crest uppercase
          [font-variation-settings:'wdth'_75,'opsz'_96] max-md:flex-col max-md:gap-0 max-md:leading-[0.8] md:grid
          md:h-[calc(var(--name-size)*1.48)]
          md:grid-cols-[minmax(0,1fr)_calc(var(--container-content)*0.168)_minmax(0,1fr)]
          dark:[text-shadow:0_0_60px_rgb(224_243_84/0.18)]"
      >
        <NameWord
          word={firstName}
          delay="0s"
          className="md:col-start-1 md:justify-self-end md:[font-variation-settings:'wdth'_94,'opsz'_96]"
        />
        <NameWord word={lastName} delay="0.1s" className="md:col-start-3 md:justify-self-start" />
      </h1>
      <p
        className="z-10 mt-14 animate-hero-entrance text-center font-serif text-[clamp(50px,5.6vw,96px)] leading-none
          font-medium text-shirt italic [--hero-entrance-delay:0.3s]
          [text-shadow:0_0_6px_var(--color-fold-deep),0_0_18px_var(--color-fold-deep),0_2px_28px_var(--color-fold-deep)]
          max-md:mt-5.5 max-md:text-[40px] md:portrait:mt-32"
      >
        <RichText data={role} converters={INLINE_MARKS_CONVERTERS} disableContainer />
      </p>
      <div
        className="z-10 mt-auto grid grid-cols-[minmax(0,420px)_1fr_auto] items-end gap-8 max-md:mt-5.5
          max-md:grid-cols-1"
      >
        <div className="grid animate-hero-entrance [--hero-entrance-delay:0.3s]">
          <p className="text-lead [font-variation-settings:'wdth'_90,'opsz'_32]">
            <RichText data={statement} converters={INLINE_MARKS_CONVERTERS} disableContainer />
          </p>
          <Link
            href="#experience"
            className="mt-5 justify-self-start font-semibold shadow-[inset_0_-1.5px_0_var(--ink)] transition-shadow
              hover:shadow-[inset_0_-3px_0_var(--accent)] max-md:justify-self-stretch max-md:text-center"
          >
            See where I worked
          </Link>
        </div>
        <BookCallBadge />
      </div>
      {children}
    </section>
  );
}
