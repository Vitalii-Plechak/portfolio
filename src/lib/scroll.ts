export function measureScrollableHeight() {
  return Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
}

export function scrollToProgress(progress: number) {
  window.scrollTo({ top: Math.min(Math.max(progress, 0), 1) * measureScrollableHeight() });
}
