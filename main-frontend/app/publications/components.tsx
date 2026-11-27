import Image from 'next/image';
import {
  isSafeHttpUrl,
  resolveImageUrl,
  sanitizeCitationHtml,
  type Publication,
} from '@portfoliobharat/util';

function toSafeDoiHref(doi?: string | null): string | null {
  if (!doi) return null;
  const trimmed = doi.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return isSafeHttpUrl(trimmed) ? trimmed : null;
  }
  const candidate = `https://doi.org/${trimmed}`;
  return isSafeHttpUrl(candidate) ? candidate : null;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="border-b border-slate-300/80 pb-5">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-700">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
        {title}
      </h2>
      {description && (
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          {description}
        </p>
      )}
    </div>
  );
}

function PubThumbnail({ imageUrl, alt }: { imageUrl?: string | null; alt: string }) {
  if (!imageUrl) return null;
  const resolved = resolveImageUrl(imageUrl);
  if (!resolved) return null;
  return (
    <div className="mt-3 sm:mt-0 shrink-0 h-20 w-16 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 shadow-sm">
      <Image
        src={resolved}
        alt={alt}
        width={64}
        height={80}
        className="h-full w-full object-cover"
        unoptimized
      />
    </div>
  );
}

export function PaperList({ papers }: { papers: Publication[] }) {
  if (papers.length === 0) {
    return (
      <div className="content-panel p-8 text-center text-sm text-slate-500">
        No journal papers available at the moment.
      </div>
    );
  }
  return (
    <ol className="content-panel divide-y divide-slate-200/80 p-4 sm:p-6">
      {papers.map((paper, index) => {
        const doiHref = toSafeDoiHref(paper.doi);
        return (
          <li
            key={`${paper.id}-${index}`}
            className="group grid gap-3 rounded-xl py-5 transition-all duration-300 hover:bg-white/80 hover:shadow-sm sm:grid-cols-[2.6rem_1fr] sm:gap-5 sm:hover:px-4"
          >
            <span className="text-sm font-semibold tracking-[0.14em] text-sky-700">
              {String(index + 1).padStart(2, '0')}
            </span>
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="min-w-0 flex-1">
                {paper.fullText ? (
                  <div
                    className="text-sm leading-6 text-slate-700"
                    dangerouslySetInnerHTML={{ __html: sanitizeCitationHtml(paper.fullText) }}
                  />
                ) : (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <p className="text-sm font-medium text-slate-500">{paper.authors}</p>
                      {paper.year && (
                        <span className="shrink-0 text-sm font-semibold text-slate-700">
                          {paper.year}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 font-semibold leading-7 text-slate-950">
                      {paper.title}
                    </h3>
                    {paper.venue && (
                      <p className="mt-1 text-sm italic leading-6 text-slate-600">
                        {paper.venue}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                      {paper.publisher && (
                        <span className="inline-block border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-600">
                          {paper.publisher}
                        </span>
                      )}
                      {paper.impactFactor && (
                        <span className="inline-block border border-sky-100 bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-700">
                          IF: {paper.impactFactor}
                        </span>
                      )}
                      {doiHref && (
                        <a
                          href={doiHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-medium text-sky-600 underline underline-offset-2 hover:text-sky-800"
                        >
                          DOI ↗
                        </a>
                      )}
                    </div>
                  </>
                )}
              </div>
              <PubThumbnail imageUrl={paper.imageUrl} alt={paper.title || 'Publication image'} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function ProceedingList({ proceedings }: { proceedings: Publication[] }) {
  if (proceedings.length === 0) {
    return (
      <div className="content-panel p-8 text-center text-sm text-slate-500">
        No conference proceedings available at the moment.
      </div>
    );
  }
  return (
    <ol className="content-panel divide-y divide-slate-200/80 p-4 sm:p-6">
      {proceedings.map((proc, index) => {
        const doiHref = toSafeDoiHref(proc.doi);
        return (
          <li
            key={`${proc.id}-${index}`}
            className="group grid gap-3 rounded-xl py-5 transition-all duration-300 hover:bg-white/80 hover:shadow-sm sm:grid-cols-[2.6rem_1fr] sm:gap-5 sm:hover:px-4"
          >
            <span className="text-sm font-semibold tracking-[0.14em] text-sky-700">
              {String(index + 1).padStart(2, '0')}
            </span>
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="min-w-0 flex-1">
                {proc.fullText ? (
                  <div
                    className="text-sm leading-6 text-slate-700"
                    dangerouslySetInnerHTML={{ __html: sanitizeCitationHtml(proc.fullText) }}
                  />
                ) : (
                  <div className="grid sm:grid-cols-[1fr_auto] gap-2 items-start">
                    <div>
                      <p className="text-sm font-medium text-slate-500">{proc.authors}</p>
                      <h3 className="mt-1 font-semibold leading-7 text-slate-950">{proc.title}</h3>
                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        {proc.venue}
                        {proc.location ? `, ${proc.location}` : ''}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                        {proc.publisher && (
                          <span className="inline-block border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-600">
                            {proc.publisher}
                          </span>
                        )}
                        {proc.note && (
                          <span className="inline-block border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">
                            {proc.note}
                          </span>
                        )}
                        {doiHref && (
                          <a
                            href={doiHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-medium text-sky-600 underline underline-offset-2 hover:text-sky-800"
                          >
                            DOI ↗
                          </a>
                        )}
                      </div>
                    </div>
                    <p className="text-sm font-medium leading-7 text-slate-500 sm:text-right mt-2 sm:mt-0">
                      {proc.date || proc.year}
                    </p>
                  </div>
                )}
              </div>
              <PubThumbnail imageUrl={proc.imageUrl} alt={proc.title || 'Conference proceeding'} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function BookCard({ book, index }: { book: Publication; index: number }) {
  const doiHref = toSafeDoiHref(book.doi);
  if (book.fullText) {
    return (
      <div className="polish-card flex flex-col p-5 sm:p-6 transition-all duration-300 hover:-translate-y-1 rounded-xl">
        <div className="flex items-start justify-between gap-3 mb-2">
          <p className="text-sm font-semibold tracking-[0.16em] text-sky-700">
            {String(index + 1).padStart(2, '0')}
          </p>
          <PubThumbnail imageUrl={book.imageUrl} alt={book.title || 'Book cover'} />
        </div>
        <div
          className="text-sm leading-6 text-slate-700"
          dangerouslySetInnerHTML={{ __html: sanitizeCitationHtml(book.fullText) }}
        />
      </div>
    );
  }
  return (
    <div className="polish-card flex flex-col p-5 sm:p-6 transition-all duration-300 hover:-translate-y-1 rounded-xl">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold tracking-[0.16em] text-sky-700">
          {String(index + 1).padStart(2, '0')}
        </p>
        <PubThumbnail imageUrl={book.imageUrl} alt={book.title || 'Book cover'} />
      </div>
      <h3 className="mt-4 text-lg font-semibold leading-8 text-slate-950">{book.title}</h3>
      <p className="mt-2 grow text-sm leading-7 text-slate-500">{book.authors}</p>
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-sm font-medium text-slate-600">{book.publisher || book.venue}</span>
        <div className="flex items-center gap-3">
          {book.pages && (
            <span className="text-xs text-slate-400">{book.pages} pp.</span>
          )}
          {book.year && <span className="text-sm font-semibold text-slate-700">{book.year}</span>}
        </div>
      </div>
      {(book.isbn || doiHref) && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-400">
          {book.isbn && <span>ISBN: {book.isbn}</span>}
          {doiHref && (
            <a
              href={doiHref}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-600 underline underline-offset-2 hover:text-sky-800"
            >
              DOI ↗
            </a>
          )}
        </div>
      )}
    </div>
  );
}

export function ChapterList({ chapters }: { chapters: Publication[] }) {
  if (chapters.length === 0) {
    return (
      <div className="content-panel p-8 text-center text-sm text-slate-500">
        No book chapters available at the moment.
      </div>
    );
  }
  return (
    <ol className="content-panel divide-y divide-slate-200/80 p-4 sm:p-6">
      {chapters.map((ch, index) => {
        const doiHref = toSafeDoiHref(ch.doi);
        return (
          <li
            key={`${ch.id}-${index}`}
            className="group grid gap-3 rounded-xl py-5 transition-all duration-300 hover:bg-white/80 hover:shadow-sm sm:grid-cols-[2.6rem_1fr] sm:gap-5 sm:hover:px-4"
          >
            <span className="text-sm font-semibold tracking-[0.14em] text-sky-700">
              {String(index + 1).padStart(2, '0')}
            </span>
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="min-w-0 flex-1">
                {ch.fullText ? (
                  <div
                    className="text-sm leading-6 text-slate-700"
                    dangerouslySetInnerHTML={{ __html: sanitizeCitationHtml(ch.fullText) }}
                  />
                ) : (
                  <div className="grid sm:grid-cols-[1fr_auto] gap-2 items-start">
                    <div>
                      <p className="text-sm font-medium text-slate-500">{ch.authors}</p>
                      <h3 className="mt-1 font-semibold leading-7 text-slate-950">{ch.title}</h3>
                      {ch.venue && <p className="mt-1 text-sm italic leading-6 text-slate-600">In: {ch.venue}</p>}
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                        {ch.publisher && (
                          <span className="inline-block border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-600">
                            {ch.publisher}
                          </span>
                        )}
                        {ch.isbn && <span className="text-xs text-slate-400">ISBN: {ch.isbn}</span>}
                        {doiHref && (
                          <a
                            href={doiHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-medium text-sky-600 underline underline-offset-2 hover:text-sky-800"
                          >
                            DOI ↗
                          </a>
                        )}
                      </div>
                    </div>
                    <p className="text-sm font-medium leading-7 text-slate-500 sm:text-right mt-2 sm:mt-0">{ch.year}</p>
                  </div>
                )}
              </div>
              <PubThumbnail imageUrl={ch.imageUrl} alt={ch.title || 'Book chapter'} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function ReportList({ reports }: { reports: Publication[] }) {
  if (reports.length === 0) {
    return (
      <div className="content-panel p-8 text-center text-sm text-slate-500">
        No technical reports available at the moment.
      </div>
    );
  }
  return (
    <ol className="content-panel divide-y divide-slate-200/80 p-4 sm:p-6">
      {reports.map((rep, index) => {
        const doiHref = toSafeDoiHref(rep.doi);
        const org = rep.institution || rep.publisher;
        return (
          <li
            key={`${rep.id}-${index}`}
            className="group grid gap-3 rounded-xl py-5 transition-all duration-300 hover:bg-white/80 hover:shadow-sm sm:grid-cols-[2.6rem_1fr] sm:gap-5 sm:hover:px-4"
          >
            <span className="text-sm font-semibold tracking-[0.14em] text-sky-700">
              {String(index + 1).padStart(2, '0')}
            </span>
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="min-w-0 flex-1">
                {rep.fullText ? (
                  <div
                    className="text-sm leading-6 text-slate-700"
                    dangerouslySetInnerHTML={{ __html: sanitizeCitationHtml(rep.fullText) }}
                  />
                ) : (
                  <div className="grid sm:grid-cols-[1fr_auto] gap-2 items-start">
                    <div>
                      <p className="text-sm font-medium text-slate-500">{rep.authors}</p>
                      <h3 className="mt-1 font-semibold leading-7 text-slate-950">{rep.title}</h3>
                      {rep.venue && <p className="mt-1 text-sm leading-6 text-slate-600">{rep.venue}</p>}
                      {org && <p className="mt-0.5 text-xs text-slate-400">{org}</p>}
                      {doiHref && (
                        <a
                          href={doiHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-block text-xs font-medium text-sky-600 underline underline-offset-2 hover:text-sky-800"
                        >
                          Report Link ↗
                        </a>
                      )}
                    </div>
                    <p className="text-sm font-medium leading-7 text-slate-500 sm:text-right mt-2 sm:mt-0">{rep.year}</p>
                  </div>
                )}
              </div>
              <PubThumbnail imageUrl={rep.imageUrl} alt={rep.title || 'Technical report'} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
