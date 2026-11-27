'use client';

import { useState, useEffect } from 'react';
import NextImage from 'next/image';
import {
  resolveImageUrl,
  type HighlightStat,
  type ResearchGroupMember,
} from '@portfoliobharat/util';

function yearRange(startYear?: string | null, endYear?: string | null): string {
  if (!startYear && !endYear) return '';
  if (endYear === 'current') return `${startYear} – Present`;
  if (startYear && endYear) return `${startYear} – ${endYear}`;
  return startYear || endYear || '';
}

function MemberPhoto({
  src,
  alt,
  width,
  height,
  className,
}: {
  src?: string | null;
  alt: string;
  width: number;
  height: number;
  className?: string;
}) {
  const resolved = resolveImageUrl(src);
  if (!resolved) {
    return (
      <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs tracking-wide uppercase">
        Photo
      </div>
    );
  }
  return (
    <NextImage
      src={resolved}
      alt={alt}
      width={width}
      height={height}
      className={className}
      unoptimized
    />
  );
}

function SectionHeading({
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

function StudentRow({ student, index }: { student: ResearchGroupMember; index: number }) {
  const range = student.tenure || yearRange(student.startYear, student.endYear);

  return (
    <li className="group rounded-3xl border border-slate-200/70 bg-white/75 px-4 py-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-md sm:px-5 sm:py-7">
      {/* Mobile layout */}
      <div className="grid grid-cols-[5rem_1fr] gap-4 sm:hidden">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
          <MemberPhoto
            src={student.imageUrl}
            alt={student.name}
            width={80}
            height={80}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="min-w-0">
          <span className="text-xs font-semibold tracking-[0.2em] text-sky-700">
            {String(index + 1).padStart(2, '0')}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold leading-7 text-slate-950">{student.name}</h3>
            {student.status === 'Awarded' && (
              <span className="border border-emerald-100 bg-emerald-50 px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.1em] text-emerald-700">
                PhD Awarded {student.graduatingYear}
              </span>
            )}
            {student.status === 'Thesis Submitted' && (
              <span className="border border-blue-100 bg-blue-50 px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.1em] text-blue-700">
                Thesis Submitted
              </span>
            )}
          </div>
          {student.researchArea && (
            <p className="mt-1 text-sm font-medium text-sky-700">{student.researchArea}</p>
          )}
          {student.qualification && (
            <p className="mt-0.5 text-xs text-slate-500">{student.qualification}</p>
          )}
          {student.thesisTitle && (
            <p className="mt-2 text-sm leading-6 text-slate-600 italic">&ldquo;{student.thesisTitle}&rdquo;</p>
          )}
          {student.graduatingYear && student.status !== 'Awarded' && (
            <p className="mt-1 text-xs font-semibold text-emerald-700">
              Graduating Year: {student.graduatingYear}
            </p>
          )}
          {student.currentJob && (
            <p className="mt-1 text-sm text-slate-600">
              <span className="font-semibold text-slate-700">Current Position:</span>{' '}
              {student.currentJob}
            </p>
          )}
          {student.email && (
            <a href={`mailto:${student.email}`} className="mt-1 inline-block text-sm text-sky-600 hover:underline break-all">
              {student.email}
            </a>
          )}
          {range && <p className="mt-2 text-xs font-medium text-slate-400">Tenure: {range}</p>}
        </div>
      </div>

      {/* Desktop/tablet layout */}
      <div className="hidden sm:grid sm:grid-cols-[2.6rem_9.75rem_1fr] sm:gap-6 sm:items-start">
        <span className="text-sm font-semibold tracking-[0.14em] text-sky-700">
          {String(index + 1).padStart(2, '0')}
        </span>

        <div className="h-28 w-32 shrink-0 overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-sm">
          <MemberPhoto
            src={student.imageUrl}
            alt={student.name}
            width={128}
            height={112}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="font-semibold leading-7 text-slate-950">{student.name}</h3>
            {student.status === 'Awarded' && (
              <span className="border border-emerald-100 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-[0.1em] text-emerald-700">
                PhD Awarded {student.graduatingYear}
              </span>
            )}
            {student.status === 'Thesis Submitted' && (
              <span className="border border-blue-100 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-[0.1em] text-blue-700">
                Thesis Submitted
              </span>
            )}
          </div>
          {student.researchArea && (
            <p className="mt-1 text-sm font-medium text-sky-700">{student.researchArea}</p>
          )}
          {student.qualification && (
            <p className="mt-1 text-sm text-slate-500">{student.qualification}</p>
          )}
          {range && <p className="mt-1 text-xs text-slate-400">Tenure: {range}</p>}
          {student.thesisTitle && (
            <p className="mt-2 text-sm leading-7 text-slate-600 italic">
              <span className="font-semibold text-slate-700 not-italic">Thesis Title : </span>&ldquo;{student.thesisTitle}&rdquo;
            </p>
          )}
          {student.graduatingYear && student.status !== 'Awarded' && (
            <p className="mt-1 text-xs font-semibold text-emerald-700">
              Graduating Year: {student.graduatingYear}
            </p>
          )}
          {student.currentJob && (
            <p className="mt-2 text-sm text-slate-600">
              <span className="font-semibold text-slate-700">Current Position:</span>{' '}
              {student.currentJob}
            </p>
          )}
          {student.email && (
            <a
              href={`mailto:${student.email}`}
              className="mt-1 inline-block text-sm text-sky-600 hover:underline break-all"
            >
              {student.email}
            </a>
          )}
        </div>
      </div>
    </li>
  );
}

function Carousel({ items }: { items: ResearchGroupMember[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(5);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const updateItemsPerView = () => {
      if (window.innerWidth < 640) {
        setItemsPerView(1);
      } else if (window.innerWidth < 1024) {
        setItemsPerView(3);
      } else {
        setItemsPerView(5);
      }
    };
    updateItemsPerView();
    window.addEventListener('resize', updateItemsPerView);
    return () => window.removeEventListener('resize', updateItemsPerView);
  }, []);

  if (items.length === 0) {
    return (
      <p className="mt-6 text-sm text-slate-500">
        No alumni entries available at the moment.
      </p>
    );
  }

  const totalSlides = Math.max(Math.ceil(items.length / itemsPerView), 1);
  const activeIndex = Math.min(currentIndex, totalSlides - 1);

  const currentItems = items.slice(
    activeIndex * itemsPerView,
    (activeIndex + 1) * itemsPerView
  );

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === totalSlides - 1 ? 0 : prev + 1));
  };

  return (
    <div className="mt-7">
      <div
        className="relative"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        onTouchCancel={() => setIsPaused(false)}
      >
        <CarouselAutoSlide
          isPaused={isPaused}
          totalSlides={totalSlides}
          setCurrentIndex={setCurrentIndex}
        />
        <button
          type="button"
          onClick={handlePrev}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center rounded-full bg-white shadow-md border border-slate-200 hover:bg-slate-100 transition active:scale-95"
          aria-label="Previous slide"
          style={{ width: '44px', height: '44px', minWidth: '44px', minHeight: '44px' }}
        >
          <svg className="w-5 h-5 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <div className={`grid gap-3 px-12 ${
          itemsPerView === 1 ? 'grid-cols-1' :
          itemsPerView === 3 ? 'grid-cols-3' :
          'grid-cols-5'
        }`}>
          {currentItems.map((item) => {
            const resolvedImg = resolveImageUrl(item.imageUrl);
            return (
              <div key={item.id} className="min-w-0">
                <div className="polish-card rounded-2xl overflow-hidden flex flex-col h-full transition-all duration-300 hover:-translate-y-1">
                  <div className="relative bg-slate-50 overflow-hidden" style={{ aspectRatio: '4/3' }}>
                    {resolvedImg ? (
                      <NextImage
                        src={resolvedImg}
                        alt={item.name}
                        fill
                        sizes="(max-width: 640px) 80vw, (max-width: 1024px) 30vw, 18vw"
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-5/6 h-5/6 border-2 border-dashed border-slate-300 rounded flex items-center justify-center p-2">
                          <p className="text-xs text-slate-500 font-medium text-center break-words">
                            {item.name}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="px-2 py-2 border-t border-slate-200 bg-white">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {item.name}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleNext}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center rounded-full bg-white shadow-md border border-slate-200 hover:bg-slate-100 transition active:scale-95"
          aria-label="Next slide"
          style={{ width: '44px', height: '44px', minWidth: '44px', minHeight: '44px' }}
        >
          <svg className="w-5 h-5 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {totalSlides > 1 && (
        <div className="slide-counter" aria-live="polite" aria-atomic="true">
          <span className="current-slide">{activeIndex + 1}</span>
          {' / '}
          <span className="total-slides">{totalSlides}</span>
        </div>
      )}
    </div>
  );
}

function CarouselAutoSlide({
  isPaused,
  totalSlides,
  setCurrentIndex,
}: {
  isPaused: boolean;
  totalSlides: number;
  setCurrentIndex: React.Dispatch<React.SetStateAction<number>>;
}) {
  useEffect(() => {
    if (isPaused || totalSlides <= 1) return;
    const interval = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalSlides);
    }, 3500);
    return () => window.clearInterval(interval);
  }, [isPaused, totalSlides, setCurrentIndex]);
  return null;
}

export default function ResearchGroupClient({
  members,
  highlights,
}: {
  members: ResearchGroupMember[];
  highlights: HighlightStat[];
}) {
  const doctoralStudents = members.filter((m) => m.category === 'DOCTORAL');
  const postdocFellows = members.filter((m) => m.category === 'POSTDOC');
  const predocFellows = members.filter((m) => m.category === 'PREDOC');
  const alumniPG = members.filter((m) => m.category === 'ALUMNI_PG');
  const summerInterns = members.filter((m) => m.category === 'INTERN');

  return (
    <main className="page-shell">
      {/* Hero */}
      <section className="page-hero">
        <div className="page-container py-10 md:px-6 md:py-12 lg:px-8 lg:py-16">
          <div className="max-w-4xl animate-fade-in-up delay-100">
            <p className="eyebrow-pill mb-4 text-xs font-semibold uppercase tracking-[0.3em]">
              Research Group
            </p>
            <h1
              className="font-bold leading-[1.1] tracking-tight text-slate-950"
              style={{ fontSize: 'clamp(1.75rem, 5vw, 3.75rem)' }}
            >
              Doctoral students, fellows and alumni
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-8 text-slate-600 sm:text-lg">
              Current and previous doctoral researchers, postdoctoral fellows,
              and alumni working across urban remote sensing, disaster
              management, land surface modelling, and open geospatial
              technologies
            </p>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 animate-fade-in-up delay-200">
            {highlights.map((item, idx) => (
              <div key={`${item.label}-${idx}`} className="polish-card rounded-2xl px-5 py-4">
                <p className="text-3xl font-black tracking-tight text-slate-950">{item.value}</p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="page-container py-10 md:px-6 md:py-12 lg:px-8 lg:py-16 overflow-x-hidden animate-fade-in-up delay-300">
        <div className="content-panel p-5 sm:p-7 lg:p-8">
          {/* Doctoral Students */}
          <SectionHeading
            eyebrow="Doctoral Students"
            title="Doctoral Students (Current and Previous)"
            description="Current and previous doctoral researchers pursuing and having completed their research at IIT Kharagpur."
          />
          {doctoralStudents.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">No doctoral researchers listed yet.</p>
          ) : (
            <ol className="mt-7 divide-y divide-slate-200/80">
              {doctoralStudents.map((student, index) => (
                <StudentRow key={`${student.id}-${student.name}`} student={student} index={index} />
              ))}
            </ol>
          )}

          {/* Postdoctoral Fellows */}
          <div className="mt-14 border-t border-slate-300 pt-12">
            <SectionHeading
              eyebrow="Postdoctoral Research"
              title="Postdoctoral Research Fellow"
            />
            {postdocFellows.length === 0 ? (
              <p className="mt-6 text-sm text-slate-500">No postdoctoral fellows listed yet.</p>
            ) : (
              <ol className="mt-7 divide-y divide-slate-200/80">
                {postdocFellows.map((fellow, index) => (
                  <li
                    key={`${fellow.id}-${fellow.name}`}
                    className="group rounded-3xl border border-slate-200/70 bg-white/75 px-4 py-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-md sm:px-5 sm:py-7"
                  >
                    <div className="grid grid-cols-[5rem_1fr] gap-4 sm:hidden">
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
                        <MemberPhoto src={fellow.imageUrl} alt={fellow.name} width={80} height={80} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-semibold tracking-[0.2em] text-sky-700">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <h3 className="font-semibold leading-7 text-slate-950">{fellow.name}</h3>
                        {fellow.researchArea && (
                          <p className="mt-0.5 text-sm font-medium text-sky-700">{fellow.researchArea}</p>
                        )}
                        {fellow.qualification && (
                          <p className="mt-0.5 text-xs text-slate-500">{fellow.qualification}</p>
                        )}
                        {fellow.tenure && (
                          <p className="mt-0.5 text-sm text-slate-500">
                            <span className="text-slate-400">({fellow.tenure})</span>
                          </p>
                        )}
                        {fellow.thesisTitle && (
                          <p className="mt-1 text-sm italic text-slate-600">&ldquo;{fellow.thesisTitle}&rdquo;</p>
                        )}
                        {fellow.currentJob && (
                          <p className="mt-1 text-sm leading-6 text-slate-600">
                            <span className="font-semibold text-slate-700">Current Position:</span>{' '}
                            {fellow.currentJob}
                          </p>
                        )}
                        {fellow.email && (
                          <a href={`mailto:${fellow.email}`} className="mt-1 inline-block text-sm text-sky-600 hover:underline break-all">
                            {fellow.email}
                          </a>
                        )}
                      </div>
                    </div>
                    <div className="hidden sm:grid sm:grid-cols-[2.6rem_9.75rem_1fr] sm:gap-6 sm:items-start">
                      <span className="text-sm font-semibold tracking-[0.14em] text-sky-700">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div className="h-28 w-32 shrink-0 overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-sm">
                        <MemberPhoto src={fellow.imageUrl} alt={fellow.name} width={128} height={112} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <h3 className="font-semibold leading-7 text-slate-950">{fellow.name}</h3>
                        {fellow.researchArea && (
                          <p className="mt-0.5 text-sm font-medium text-sky-700">{fellow.researchArea}</p>
                        )}
                        {fellow.qualification && (
                          <p className="mt-0.5 text-sm text-slate-500">{fellow.qualification}</p>
                        )}
                        {fellow.tenure && (
                          <p className="mt-1 text-sm text-slate-500">
                            <span className="text-slate-400">({fellow.tenure})</span>
                          </p>
                        )}
                        {fellow.thesisTitle && (
                          <p className="mt-1 text-sm italic text-slate-600">&ldquo;{fellow.thesisTitle}&rdquo;</p>
                        )}
                        {fellow.currentJob && (
                          <p className="mt-1 text-sm leading-7 text-slate-600">
                            <span className="font-semibold text-slate-700">Current Position:</span>{' '}
                            {fellow.currentJob}
                          </p>
                        )}
                        {fellow.email && (
                          <a href={`mailto:${fellow.email}`} className="mt-1 inline-block text-sm text-sky-600 hover:underline break-all">
                            {fellow.email}
                          </a>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>

          {/* Predoc Nptel Fellows */}
          <div className="mt-14 border-t border-slate-300 pt-12">
            <SectionHeading
              eyebrow="Predoctoral Research"
              title="Predoc Nptel Fellows"
              description="Predoctoral fellows working under the NPTEL fellowship program."
            />
            {predocFellows.length === 0 ? (
              <p className="mt-6 text-sm text-slate-500">No predoctoral fellows listed yet.</p>
            ) : (
              <ol className="mt-7 divide-y divide-slate-200/80">
                {predocFellows.map((fellow, index) => (
                  <li
                    key={`${fellow.id}-${fellow.name}`}
                    className="flex flex-wrap items-center justify-between gap-4 py-4 transition-all duration-200 hover:translate-x-1 group px-4 rounded-xl hover:bg-white/80 hover:shadow-sm"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="w-10 shrink-0 text-xs font-semibold tracking-[0.14em] text-sky-700">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <span className="block text-sm font-semibold text-slate-900 group-hover:text-sky-700 transition-colors duration-200">
                          {fellow.name}
                        </span>
                        {fellow.researchArea && (
                          <span className="block text-xs text-slate-500">{fellow.researchArea}</span>
                        )}
                      </div>
                    </div>
                    {fellow.tenure && (
                      <span className="text-sm font-medium text-slate-500">
                        {fellow.tenure}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </div>

          {/* Alumni & Interns */}
          <div className="mt-14 border-t border-slate-300 pt-12">
            <SectionHeading
              eyebrow="Alumni"
              title="ALUMNI - IIT Kharagpur (RCGSIDM) (Post Graduates)"
            />
            <Carousel items={alumniPG} />
          </div>

          <div className="mt-14 border-t border-slate-300 pt-12">
            <SectionHeading
              eyebrow="Interns"
              title="Summer and Thesis interns (Completed/Current)"
              description="Completed and current internship scholars contributing to the group's research initiatives."
            />
            {summerInterns.length === 0 ? (
              <p className="mt-6 text-sm text-slate-500">No summer or thesis interns listed yet.</p>
            ) : (
              <div className="content-panel mt-7 grid grid-cols-1 p-4 sm:grid-cols-2 sm:divide-x sm:divide-slate-200">
                <ol className="sm:pr-10">
                  {summerInterns
                    .slice(0, Math.ceil(summerInterns.length / 2))
                    .map((intern, idx) => (
                      <li
                        key={`left-${intern.id}-${idx}`}
                        className="flex items-baseline gap-4 border-b border-slate-200 py-3 transition-all duration-200 hover:bg-white/80 hover:shadow-sm rounded-xl px-2"
                      >
                        <span className="w-8 shrink-0 text-xs font-semibold tracking-[0.14em] text-sky-700">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-sm font-medium text-slate-800">
                          {intern.name}
                        </span>
                      </li>
                    ))}
                </ol>

                <ol className="sm:pl-10 mt-0">
                  {summerInterns
                    .slice(Math.ceil(summerInterns.length / 2))
                    .map((intern, idx) => (
                      <li
                        key={`right-${intern.id}-${idx}`}
                        className="flex items-baseline gap-4 border-b border-slate-200 py-3 transition-all duration-200 hover:bg-white/80 hover:shadow-sm rounded-xl px-2"
                      >
                        <span className="w-8 shrink-0 text-xs font-semibold tracking-[0.14em] text-sky-700">
                          {String(Math.ceil(summerInterns.length / 2) + idx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-sm font-medium text-slate-800">
                          {intern.name}
                        </span>
                      </li>
                    ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
