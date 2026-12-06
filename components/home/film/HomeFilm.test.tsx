import "@/test/setup-dom";
import { render, act, cleanup } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { HomeFilm } from "./HomeFilm";
import { BEAT_COUNT, FILM_MOBILE_QUERY, FILM_SEEN_KEY, firstPassLength, stillUrl } from "./filmPaths";
import { FILM } from "../filmManifest";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("emits responsive poster preloads and lazy opening posters in server HTML", () => {
  const container = document.createElement("div");
  container.innerHTML = renderToString(<HomeFilm labelledBy="hero">Film</HomeFilm>);
  for (const theme of FILM.themes) {
    for (const variant of ["mobile", "desktop"] as const) {
      const href = stillUrl(theme, variant, 0);
      const preload = container.querySelector(`link[rel="preload"][href="${href}"]`);
      expect(preload?.getAttribute("as")).toBe("image");
      expect(preload?.getAttribute("media")).toContain(`prefers-color-scheme: ${theme}`);
      expect(preload?.getAttribute("fetchpriority")).toBe("high");
    }
    const poster = container.querySelector(`img[src="${stillUrl(theme, "desktop", 0)}"]`);
    expect(poster?.getAttribute("loading")).toBe("lazy");
    expect(poster?.getAttribute("fetchpriority")).toBe("high");
  }
  expect(container.querySelectorAll('link[rel="preload"]')).toHaveLength(FILM.themes.length * 2);
});

it.each([
  { system: "dark", stored: null, seen: false, mobile: false, expected: null },
  { system: "dark", stored: "system", seen: false, mobile: false, expected: null },
  { system: "dark", stored: "dark", seen: false, mobile: false, expected: null },
  { system: "light", stored: "dark", seen: false, mobile: true, expected: stillUrl("dark", "mobile", 0) },
  { system: "dark", stored: "light", seen: false, mobile: false, expected: stillUrl("light", "desktop", 0) },
  { system: "dark", stored: null, seen: true, mobile: false, expected: stillUrl("dark", "desktop", BEAT_COUNT - 1) },
  { system: "light", stored: "dark", seen: true, mobile: true, expected: stillUrl("dark", "mobile", BEAT_COUNT - 1) },
])("preloads $expected with system=$system, stored=$stored, seen=$seen and mobile=$mobile", ({
  system, stored, seen, mobile, expected,
}) => {
  const page = document.implementation.createHTMLDocument();
  page.body.innerHTML = renderToString(<HomeFilm labelledBy="hero">Film</HomeFilm>);
  const script = page.body.querySelector("script")!;
  const run = new Function("document", "localStorage", "matchMedia", script.textContent!);
  run(
    { currentScript: script, head: page.head, createElement: page.createElement.bind(page) },
    { getItem: (key: string) => key === FILM_SEEN_KEY ? (seen ? "1" : null) : stored },
    (query: string) => ({ matches: query === FILM_MOBILE_QUERY ? mobile : system === "dark" }),
  );

  expect(script.parentElement?.hasAttribute("data-seen")).toBe(seen);
  const links = page.head.querySelectorAll("link");
  expect(links).toHaveLength(expected ? 1 : 0);
  if (expected) {
    expect(links[0].getAttribute("href")).toBe(expected);
    expect(links[0].getAttribute("rel")).toBe("preload");
    expect(links[0].getAttribute("as")).toBe("image");
    expect(links[0].getAttribute("fetchpriority")).toBe("high");
  }
});

it("holds the rest of the mobile frames until scrolling inside the film", () => {
  vi.useFakeTimers();
  const frames: Array<() => void> = [];
  vi.stubGlobal("Image", class {
    onload?: () => void;
    set src(_url: string) {
      frames.push(() => this.onload?.());
    }
  });
  vi.stubGlobal("IntersectionObserver", class {
    observe() {}
    disconnect() {}
  });
  vi.stubGlobal("MutationObserver", class {
    observe() {}
    disconnect() {}
  });
  vi.spyOn(window, "matchMedia").mockImplementation((media) => ({
    matches: media.includes("max-aspect-ratio"),
    addEventListener() {},
    removeEventListener() {},
  }) as unknown as MediaQueryList);
  vi.spyOn(window.HTMLCanvasElement.prototype, "getContext").mockReturnValue({} as CanvasRenderingContext2D);
  vi.spyOn(window, "requestAnimationFrame").mockReturnValue(1);
  const view = render(<HomeFilm labelledBy="hero">Film</HomeFilm>);
  const section = view.container.querySelector("[data-home-film]")!;
  act(() => window.dispatchEvent(new Event("load")));

  const drain = (start = 0) => {
    for (let i = start; i < frames.length; i += 1) frames[i]();
  };
  drain();
  const first = firstPassLength(FILM.mobile.frames);
  expect(frames).toHaveLength(first);
  vi.advanceTimersByTime(60_000);
  expect(frames).toHaveLength(first);

  vi.spyOn(section, "getBoundingClientRect").mockReturnValue({ top: 0, height: 4000 } as DOMRect);
  act(() => window.dispatchEvent(new Event("scroll")));
  drain(first);
  expect(frames).toHaveLength(FILM.mobile.frames);
});
