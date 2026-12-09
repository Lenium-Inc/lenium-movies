import { Link } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { TopProgressBar } from "@/components/ui/TopProgressBar";

/**
 * What Stream Vy is, in the site's own words.
 *
 * This page exists for the reader who arrives from a search result and wants to
 * know who runs the catalogue before trusting it. It deliberately makes no
 * availability claim: metadata and artwork come from TMDB, and playback is
 * handled by third-party providers, so the page says that rather than repeating
 * an old "public domain" assertion the catalogue cannot support.
 */
export default function About() {
  return (
    <div className="min-h-screen">
      <TopProgressBar isLoading={false} />
      <div className="relative z-10">
        <Navbar view="home" />
        <main className="mx-auto max-w-3xl px-4 pb-24 pt-12 sm:px-6 lg:px-8">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]">
            About
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
            A catalogue and a guide, not a streaming service.
          </h1>
          <div className="mt-6 space-y-5 text-sm leading-7 text-[var(--text-muted)]">
            <p>
              Stream Vy helps you find something worth watching. You can browse
              films and series by genre, year and rating, read a synopsis and
              cast list, and follow a link to a provider that offers the title.
            </p>
            <p>
              Film metadata and artwork come from TMDB. Stream Vy is not endorsed
              or certified by TMDB. Availability, playback and any subscription
              are controlled by the third-party providers the catalogue links to.
            </p>
            <p>
              The catalogue is a discovery index. A title appearing here is not a
              claim that Stream Vy hosts it or that it is free to watch.
            </p>
          </div>
          <p className="mt-8 text-sm leading-7 text-[var(--text-muted)]">
            Browse{" "}
            <Link href="/movies" className="text-white underline underline-offset-4">
              movies
            </Link>
            ,{" "}
            <Link href="/genres" className="text-white underline underline-offset-4">
              genres
            </Link>{" "}
            or{" "}
            <Link href="/collections" className="text-white underline underline-offset-4">
              collections
            </Link>
            .
          </p>
        </main>
      </div>
    </div>
  );
}
