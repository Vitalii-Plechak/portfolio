export function BookCallBadge() {
  return (
    <div
      className="col-start-3 animate-hero-entrance [--hero-entrance-delay:0.3s] max-[900px]:absolute max-[900px]:right-4
        max-[900px]:bottom-[calc(46svh-40px)] max-[900px]:z-10"
    >
      <a
        href="#contact"
        aria-label="Book a call"
        className="relative grid size-37 place-items-center rounded-full bg-spark text-fold-deep transition-transform
          duration-300 ease-[cubic-bezier(0.3,1.6,0.5,1)] hover:scale-[1.07] hover:-rotate-6
          motion-reduce:hover:transform-none max-[900px]:size-26 dark:text-[#04202a]
          dark:shadow-[0_0_48px_rgb(95_211_243/0.35)]"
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
            className="fill-current font-display text-[13.5px] font-extrabold tracking-[0.2em] uppercase
              [font-variation-settings:'wdth'_85] max-[900px]:text-xs"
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
