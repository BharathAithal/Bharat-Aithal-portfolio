import Link from "next/link";
import { getPublicationsData } from "../../lib/api";
import { SectionHeading, ChapterList } from "../components";

export const dynamic = "force-dynamic";

export default async function BookChaptersPage() {
  const { items } = await getPublicationsData();
  const bookChapters = items.filter((i) => i.category === "BOOK_CHAPTER");

  return (
    <main className="page-shell">
      <section className="page-hero">
        <div className="page-container py-12 md:px-6 lg:px-8 lg:py-16 animate-fade-in-up delay-100">
          <div className="max-w-4xl">
            <p className="eyebrow-pill mb-5 text-xs font-semibold uppercase tracking-[0.3em]">
              Publications
            </p>
            <h1 className="text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
              Book chapters
            </h1>
            <p className="mt-7 max-w-3xl text-base leading-8 text-slate-600 sm:text-lg">
              Chapters contributed to edited volumes on geospatial modelling, urban dynamics and environmental planning.
            </p>
            <Link
              href="/publications"
              className="mt-8 inline-flex text-sm font-semibold text-sky-700 underline underline-offset-4 hover:text-sky-900"
            >
              ← Back to Publications
            </Link>
          </div>
        </div>
      </section>

      <section className="page-container py-12 md:px-6 lg:px-8 lg:py-16 animate-fade-in-up delay-200">
        <SectionHeading eyebrow="Book Chapters" title="Chapters in edited volumes" />
        <div className="mt-7">
          <ChapterList chapters={bookChapters} />
        </div>
      </section>
    </main>
  );
}
