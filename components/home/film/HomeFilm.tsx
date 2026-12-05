import { FilmStage } from "@/components/home/film/FilmStage";
import {
  BEAT_COUNT,
  FILM_MOBILE_QUERY,
  FILM_SEEN_KEY,
  hasDarkFilm,
  stillUrl,
} from "@/components/home/film/filmPaths";

const POSTER_THEMES = hasDarkFilm ? (["light", "dark"] as const) : (["light"] as const);
const POSTER_VARIANTS = ["mobile", "desktop"] as const;
const POSTER_URLS = Object.fromEntries(POSTER_THEMES.map((theme) => [
  theme,
  POSTER_VARIANTS.map((variant) => [stillUrl(theme, variant, 0), stillUrl(theme, variant, BEAT_COUNT - 1)]),
]));

/** Restore the short home and preload its visible still before the section paints. */
const POSTER_SCRIPT = `try{
  const section=document.currentScript.parentElement;
  if(localStorage.getItem(${JSON.stringify(FILM_SEEN_KEY)})==="1")section.setAttribute("data-seen","");
  const seen=section.hasAttribute("data-seen");
  const system=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
  const stored=localStorage.getItem("theme");
  const theme=stored==="light"||stored==="dark"?stored:system;
  const urls=${JSON.stringify(POSTER_URLS).replace(/</g, "\\u003c")};
  const active=urls[theme]?theme:"light";
  if(seen||(urls[system]&&active!==system)){
    const link=document.createElement("link");
    link.rel="preload";
    link.as="image";
    link.href=urls[active][matchMedia(${JSON.stringify(FILM_MOBILE_QUERY)}).matches?0:1][seen?1:0];
    link.setAttribute("fetchpriority","high");
    document.head.appendChild(link);
  }
}catch{}`;

function FilmPosterPreloads() {
  return POSTER_THEMES.flatMap((theme) =>
    POSTER_VARIANTS.map((variant) => {
      const viewport = variant === "mobile" ? FILM_MOBILE_QUERY : `not all and ${FILM_MOBILE_QUERY}`;
      const scheme = `(prefers-color-scheme: ${theme})`;
      const media = hasDarkFilm
        ? variant === "mobile"
          ? `${scheme} and ${viewport}`
          : `${scheme} and ((width > 1023px) or (aspect-ratio > 1/1))`
        : viewport;
      return (
        <link
          key={`${theme}/${variant}`}
          rel="preload"
          as="image"
          href={stillUrl(theme, variant, 0)}
          media={media}
          fetchPriority="high"
        />
      );
    }),
  );
}

/**
 * The frame for home's film: a full-bleed section whose children are the
 * story's steps (server-rendered text), with the pinned stage behind them.
 *
 * Each direct step is a `FilmStep`. The first is the hero and is the only one
 * a returning visitor sees.
 */
export function HomeFilm({
  labelledBy,
  children,
}: {
  labelledBy: string;
  children: React.ReactNode;
}) {
  return (
    <section
      data-home-film=""
      aria-labelledby={labelledBy}
      className="group/film relative"
      // `data-seen` is set by the inline script, before hydration.
      suppressHydrationWarning
    >
      <FilmPosterPreloads />
      <script dangerouslySetInnerHTML={{ __html: POSTER_SCRIPT }} />
      <FilmStage />
      <div className="relative z-10">{children}</div>
    </section>
  );
}

/**
 * One screen of the film. `hero` marks the first step, which stays when the
 * rest collapse for a returning visitor.
 */
export function FilmStep({
  hero = false,
  children,
}: {
  hero?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      data-film-step=""
      data-film-hero={hero ? "" : undefined}
      className={
        hero
          ? "flex min-h-[calc(100svh-3.5rem)] flex-col justify-end lg:justify-center"
          : "flex min-h-[100svh] flex-col justify-end group-data-[seen]/film:hidden lg:justify-center"
      }
    >
      {children}
    </div>
  );
}
