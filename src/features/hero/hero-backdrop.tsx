import "./hero-backdrop.css";

export function HeroBackdrop() {
  return (
    <>
      <div
        aria-hidden="true"
        className="hero-waves-clip pointer-events-none absolute inset-y-0 left-1/2 -z-1 w-screen -translate-x-1/2
          overflow-clip"
      >
        <div className="hero-waves" />
      </div>
      <div aria-hidden="true" className="hero-stage-light" />
    </>
  );
}
