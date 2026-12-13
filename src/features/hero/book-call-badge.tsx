export function BookCallBadge() {
  return (
    <div
      className="col-start-3 animate-hero-entrance [--hero-entrance-delay:0.3s] max-md:absolute max-md:right-4
        max-md:-bottom-45 max-md:z-10"
    >
      <a
        href="#contact"
        aria-label="Book a call"
        data-focus-target
        className="relative grid size-37 place-items-center rounded-full bg-spark text-fold-deep transition-transform
          duration-300 ease-overshoot hover:scale-105 hover:-rotate-6 motion-reduce:hover:transform-none max-md:size-30
          dark:text-abyss dark:shadow-[0_0_48px_rgb(95_211_243/0.35)]"
      >
        <svg
          viewBox="0 0 148 148"
          aria-hidden="true"
          className="absolute inset-0 size-full animate-[spin_16s_linear_infinite] motion-reduce:animate-none"
        >
          <defs>
            <path id="book-call-circle" d="M74 74 m-56 0 a56 56 0 1 1 112 0 a56 56 0 1 1 -112 0" />
          </defs>
          <text
            className="fill-current font-display text-label font-extrabold uppercase
              [font-variation-settings:'wdth'_85]"
          >
            <textPath href="#book-call-circle">Book a call · Book a call</textPath>
          </text>
        </svg>
        <svg viewBox="0 0 40 40" aria-hidden="true" className="size-10">
          <path
            d="M10 30 L30 10 M14 10 H30 V26"
            className="fill-none stroke-current stroke-[2.6] [stroke-linecap:round] [stroke-linejoin:round]"
          />
        </svg>
      </a>
    </div>
  );
}
