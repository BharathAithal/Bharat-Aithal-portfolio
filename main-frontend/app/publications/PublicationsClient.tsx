'use client';

import React, { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import {
  resolveImageUrl,
  type Publication,
  type PublicationCover,
} from '@portfoliobharat/util';
import {
  SectionHeading,
  PaperList,
  ProceedingList,
  BookCard,
  ChapterList,
  ReportList,
} from './components';

function SectionBanner({
  id,
  title,
  eyebrow,
  bg,
  open,
  bare = false,
  onToggle,
  children,
}: {
  id: string;
  title: string;
  eyebrow?: string;
  bg: string;
  open: boolean;
  bare?: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [maxH, setMaxH] = useState<string>('0px');

  useEffect(() => {
    const el = contentRef.current;
    if (!open || !el) {
      setMaxH('0px');
      return;
    }

    const updateHeight = () => {
      if (contentRef.current) {
        setMaxH(`${contentRef.current.scrollHeight}px`);
      }
    };

    updateHeight();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateHeight) : null;
    ro?.observe(el);
    window.addEventListener('resize', updateHeight);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateHeight);
    };
  }, [open, children]);

  return (
    <div className="mb-6">
      <button
        type="button"
        onClick={onToggle}
        className="group relative flex w-full items-center justify-between overflow-hidden rounded-2xl p-5 text-left shadow-[0_18px_42px_rgba(15,23,42,0.12)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_58px_rgba(15,23,42,0.18)] sm:p-6"
        aria-expanded={open}
        aria-controls={`section-${id}`}
        style={{ minHeight: '60px' }}
      >
        <div
          className="absolute inset-0 transition-transform duration-700 group-hover:scale-105"
          style={{ backgroundImage: `url(${bg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
        />
        <div className="absolute inset-0 bg-black/45 transition-colors duration-300 group-hover:bg-black/40" aria-hidden />
        <div className="relative z-10">
          {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white">{eyebrow}</p>}
          <h3
            className="mt-1 font-semibold text-white sm:mt-2"
            style={{ fontSize: 'clamp(1.1rem, 3vw, 1.5rem)' }}
          >
            {title}
          </h3>
        </div>
        <svg
          className={`relative z-10 h-6 w-6 text-white transition-transform duration-300 ${open ? 'rotate-180' : 'rotate-0'}`}
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M5 8L10 13L15 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div
        id={`section-${id}`}
        ref={contentRef}
        inert={!open ? true : undefined}
        style={{ maxHeight: maxH }}
        className={`overflow-hidden transition-[max-height] duration-400 ${
          open ? 'visible' : 'invisible'
        }`}
      >
        {bare ? (
          <div className="mt-4">{children}</div>
        ) : (
          <div className="content-panel mt-4 p-6">{children}</div>
        )}
      </div>
    </div>
  );
}

function ImageSlider({ covers }: { covers: PublicationCover[] }) {
  const [currentPage, setCurrentPage] = useState(0);
  const [slidesToShow, setSlidesToShow] = useState(4);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const updateSlides = () => {
      if (window.innerWidth < 768) {
        setSlidesToShow(1);
      } else if (window.innerWidth < 1024) {
        setSlidesToShow(3);
      } else {
        setSlidesToShow(4);
      }
    };

    updateSlides();
    window.addEventListener('resize', updateSlides);
    return () => window.removeEventListener('resize', updateSlides);
  }, []);

  if (covers.length === 0) return null;

  const totalPages = Math.max(Math.ceil(covers.length / slidesToShow), 1);
  const activePage = Math.min(currentPage, totalPages - 1);

  const visibleSlides = covers.slice(activePage * slidesToShow, activePage * slidesToShow + slidesToShow);

  const prevSlide = () => setCurrentPage((prev) => (prev - 1 + totalPages) % totalPages);
  const nextSlide = () => setCurrentPage((prev) => (prev + 1) % totalPages);

  return (
    <div className="mb-12">
      <div
        className="content-panel relative mt-8 overflow-hidden px-4 py-8"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        onTouchCancel={() => setIsPaused(false)}
      >
        <AutoSlideEffect isPaused={isPaused} totalPages={totalPages} setCurrentPage={setCurrentPage} />
        <button
          type="button"
          onClick={prevSlide}
          className="absolute left-3 top-1/2 z-20 -translate-y-1/2 flex items-center justify-center rounded-full bg-slate-900/75 p-3 text-white shadow-lg transition hover:bg-slate-900 active:scale-95"
          aria-label="Previous slide"
          style={{ minWidth: '44px', minHeight: '44px' }}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        <div className="relative overflow-hidden">
          <div className="flex items-center justify-center gap-3 sm:gap-4 transition-all duration-500">
            {visibleSlides.map((cover, index) => {
              const resolvedSrc = resolveImageUrl(cover.imageUrl);
              return (
                <div
                  key={cover.id}
                  className="polish-card flex items-center justify-center overflow-hidden rounded-2xl flex-shrink-0 p-3 transition-all duration-300 hover:-translate-y-1 sm:p-4"
                  style={{
                    width: slidesToShow === 1 ? '100%' : `calc((100% - ${(slidesToShow - 1) * 12}px) / ${slidesToShow})`,
                    maxWidth: slidesToShow === 1 ? '260px' : '220px',
                    aspectRatio: '3/4'
                  }}
                >
                  {resolvedSrc ? (
                    <Image
                      src={resolvedSrc}
                      alt={cover.title || `Publication cover ${activePage * slidesToShow + index + 1}`}
                      width={220}
                      height={320}
                      className="h-full w-full object-contain"
                      unoptimized
                    />
                  ) : (
                    <span className="text-xs text-slate-400">Cover</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={nextSlide}
          className="absolute right-3 top-1/2 z-20 -translate-y-1/2 flex items-center justify-center rounded-full bg-slate-900/75 p-3 text-white shadow-lg transition hover:bg-slate-900 active:scale-95"
          aria-label="Next slide"
          style={{ minWidth: '44px', minHeight: '44px' }}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>

      <div className="slide-counter" aria-live="polite" aria-atomic="true">
        <span className="current-slide">{activePage + 1}</span>
        {' / '}
        <span className="total-slides">{totalPages}</span>
      </div>
    </div>
  );
}

function AutoSlideEffect({
  isPaused,
  totalPages,
  setCurrentPage,
}: {
  isPaused: boolean;
  totalPages: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
}) {
  useEffect(() => {
    if (isPaused || totalPages <= 1) return;
    const interval = window.setInterval(() => {
      setCurrentPage((prev) => (prev + 1) % totalPages);
    }, 3000);
    return () => window.clearInterval(interval);
  }, [isPaused, totalPages, setCurrentPage]);
  return null;
}

export default function PublicationsClient({
  items,
  covers,
}: {
  items: Publication[];
  covers: PublicationCover[];
}) {
  const [open, setOpen] = useState<Record<string, boolean>>({
    books: false,
    editedBooks: false,
    papers: false,
    chapters: false,
    proceedings: false,
    reports: false,
  });

  const toggle = (key: string) => setOpen((s) => ({ ...s, [key]: !s[key] }));

  const books = items.filter((p) => p.category === 'BOOK');
  const editedBooks = items.filter((p) => p.category === 'EDITED_BOOK');
  const peerReviewedPapers = items.filter((p) => p.category === 'PEER_REVIEWED');
  const bookChapters = items.filter((p) => p.category === 'BOOK_CHAPTER');
  const conferenceProceedings = items.filter((p) => p.category === 'CONFERENCE');
  const technicalReports = items.filter((p) => p.category === 'TECHNICAL_REPORT');

  return (
    <main className="page-shell">
      <section className="page-hero">
        <div className="page-container py-10 md:px-6 md:py-12 lg:px-8 lg:py-16">
          <div className="max-w-4xl animate-fade-in-up delay-100">
            <p className="eyebrow-pill mb-4 text-xs font-semibold uppercase tracking-[0.3em]">
              Research Output
            </p>
            <h1
              className="font-bold leading-[1.1] tracking-tight text-slate-950"
              style={{ fontSize: 'clamp(1.75rem, 5vw, 3.75rem)' }}
            >
              Publications
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-8 text-slate-600 sm:text-lg">
              Explore peer-reviewed journal articles, conference proceedings, books, book chapters and technical reports organized into focused publication categories
            </p>
          </div>
        </div>
      </section>

      <section className="page-container py-12 md:px-6 lg:px-8 lg:py-16 animate-fade-in-up delay-300">
        <SectionHeading eyebrow="Publications" title="Publication Categories" />

        <SectionBanner
          id="books"
          title="Books"
          bg="https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=1600&auto=format&fit=crop"
          open={!!open.books}
          onToggle={() => toggle('books')}
        >
          {books.length === 0 ? (
            <p className="text-sm text-slate-500">No authored books available at the moment.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {books.map((book, idx) => (
                <BookCard key={`${book.id}-${idx}`} book={book} index={idx} />
              ))}
            </div>
          )}
        </SectionBanner>

        <SectionBanner
          id="editedBooks"
          title="Edited Books"
          bg="https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=1600&auto=format&fit=crop"
          open={!!open.editedBooks}
          onToggle={() => toggle('editedBooks')}
        >
          {editedBooks.length === 0 ? (
            <p className="text-sm text-slate-500">No edited books available at the moment.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {editedBooks.map((book, idx) => (
                <BookCard key={`${book.id}-${idx}`} book={book} index={idx} />
              ))}
            </div>
          )}
        </SectionBanner>

        <SectionBanner
          id="papers"
          title="Journal(s)"
          bg="https://ik.imagekit.io/krishdheniya/images/alumni/IMG-20260731-WA0009.jpg"
          open={!!open.papers}
          bare
          onToggle={() => toggle('papers')}
        >
          <PaperList papers={peerReviewedPapers} />
        </SectionBanner>

        <SectionBanner
          id="chapters"
          title="Chapter in a book"
          bg="https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=1600&auto=format&fit=crop"
          open={!!open.chapters}
          bare
          onToggle={() => toggle('chapters')}
        >
          <ChapterList chapters={bookChapters} />
        </SectionBanner>

        <SectionBanner
          id="proceedings"
          title="Conference Proceedings"
          bg="https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=1600&auto=format&fit=crop"
          open={!!open.proceedings}
          bare
          onToggle={() => toggle('proceedings')}
        >
          <ProceedingList proceedings={conferenceProceedings} />
        </SectionBanner>

        <SectionBanner
          id="reports"
          title="Technical Reports"
          bg="https://images.unsplash.com/photo-1487017159836-4e23ece2e4cf?q=80&w=1600&auto=format&fit=crop"
          open={!!open.reports}
          bare
          onToggle={() => toggle('reports')}
        >
          <ReportList reports={technicalReports} />
        </SectionBanner>

        <ImageSlider covers={covers} />
      </section>
    </main>
  );
}
