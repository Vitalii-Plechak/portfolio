export function markPageLoaded() {
  document.documentElement.dataset.loaded = "";
}

export function waitForPageLoaded(signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const root = document.documentElement;

    if ("loaded" in root.dataset) {
      resolve();

      return;
    }

    const observer = new MutationObserver(() => {
      if ("loaded" in root.dataset) {
        observer.disconnect();
        resolve();
      }
    });
    observer.observe(root, { attributes: true, attributeFilter: ["data-loaded"] });
    signal.addEventListener("abort", () => observer.disconnect());
  });
}
