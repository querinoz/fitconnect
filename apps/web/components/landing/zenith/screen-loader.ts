import { fetchScreen } from "@/lib/landing/screen-fragments";

/**
 * Injects the static product-preview screens (`[data-zl-screen-src]`, see screen-fragments.ts) a
 * screen-and-a-half before they scroll into view. If the source changes (language switch re-render),
 * the new fragment replaces the old one.
 */
export function startScreenLoader(root: HTMLElement): () => void {
  const load = (el: HTMLElement) => {
    const src = el.dataset.zlScreenSrc;
    if (!src || el.dataset.zlScreenLoaded === src) return;
    el.dataset.zlScreenLoaded = src;
    fetchScreen(src).then(
      (html) => {
        if (el.dataset.zlScreenSrc === src) el.innerHTML = html;
      },
      () => {
        delete el.dataset.zlScreenLoaded;
      }
    );
  };

  const slots = () => Array.from(root.querySelectorAll<HTMLElement>("[data-zl-screen-src]"));
  if (typeof IntersectionObserver === "undefined") {
    slots().forEach(load);
    return () => {};
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) if (entry.isIntersecting) load(entry.target as HTMLElement);
    },
    { rootMargin: "150% 0px 150% 0px" }
  );
  slots().forEach((el) => io.observe(el));

  // A language switch re-renders the frames with new sources: fetch those as soon as they are near again.
  const mo = new MutationObserver((records) => {
    for (const r of records) {
      const el = r.target as HTMLElement;
      if (r.type === "attributes" && el.dataset.zlScreenSrc !== el.dataset.zlScreenLoaded) {
        io.unobserve(el);
        io.observe(el);
      }
    }
  });
  mo.observe(root, { subtree: true, attributes: true, attributeFilter: ["data-zl-screen-src"] });

  return () => {
    io.disconnect();
    mo.disconnect();
  };
}
