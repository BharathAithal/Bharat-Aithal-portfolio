'use client';

import { useId, useState, type ReactNode } from 'react';
import type { TalkActivity } from '@portfoliobharat/util';

function AccordionSection({
  eyebrow,
  title,
  description,
  children,
  defaultOpen = false,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();

  return (
    <div className="polish-card rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-0.5">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="group flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors duration-200 hover:bg-white/60"
        aria-expanded={open}
        aria-controls={panelId}
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-700">
            {eyebrow}
          </p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-slate-950">
            {title}
          </h2>
          {description && (
            <p className="mt-1 text-sm text-slate-500">{description}</p>
          )}
        </div>
        <svg
          className={`h-5 w-5 shrink-0 text-slate-500 transition-transform duration-300 ${open ? 'rotate-180' : 'rotate-0'}`}
          viewBox="0 0 20 20"
          fill="none"
        >
          <path d="M5 8L10 13L15 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div id={panelId} className="relative border-t border-slate-100 px-6 pb-6 pt-4">
          {children}
        </div>
      )}
    </div>
  );
}

function BulletList({ activities }: { activities: TalkActivity[] }) {
  if (activities.length === 0) {
    return <p className="text-sm text-slate-500 py-2">No entries in this section yet.</p>;
  }
  return (
    <ul className="space-y-4">
      {activities.map((activity, idx) => (
        <li
          key={`${activity.id}-${idx}`}
          className="flex gap-3 rounded-xl p-3 transition-all duration-200 hover:bg-white/80 hover:shadow-sm"
        >
          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sky-400" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="font-semibold leading-7 text-slate-900">
                {activity.title}
              </p>
              {activity.role && (
                <span className="shrink-0 border border-sky-100 bg-sky-50 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-[0.1em] text-sky-700 rounded-full">
                  {activity.role}
                </span>
              )}
            </div>
            {activity.context && (
              <p className="mt-1 text-sm leading-6 text-slate-600">{activity.context}</p>
            )}
            {activity.date && (
              <p className="mt-1 text-xs font-medium text-slate-400">{activity.date}</p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

function NumberedList({ items }: { items: TalkActivity[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-slate-500 py-2">No entries in this section yet.</p>;
  }
  return (
    <ol className="space-y-4">
      {items.map((item, idx) => (
        <li
          key={`${item.id}-${idx}`}
          className="flex gap-3 rounded-xl p-3 transition-all duration-200 hover:bg-white/80 hover:shadow-sm"
        >
          <span className="mt-0.5 shrink-0 text-xs font-semibold tracking-[0.14em] text-sky-700 w-6">
            {String(idx + 1).padStart(2, '0')}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-medium leading-7 text-slate-800">{item.title}</p>
              {item.role && (
                <span className="shrink-0 rounded-full border border-sky-100 bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700">
                  {item.role}
                </span>
              )}
            </div>
            {item.context && (
              <p className="mt-0.5 text-xs leading-5 text-slate-600">{item.context}</p>
            )}
            {item.date && (
              <p className="mt-0.5 text-xs font-medium text-slate-400">{item.date}</p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function TalksClient({ talks }: { talks: TalkActivity[] }) {
  const conferenceRoles = talks.filter((t) => t.category === 'CONFERENCE_ROLE');
  const invitedLectures = talks.filter((t) => t.category === 'INVITED_LECTURE');
  const coursesConducted = talks.filter((t) => t.category === 'COURSE_CONDUCTED');
  const handsOnWorkshops = talks.filter((t) => t.category === 'HANDS_ON_WORKSHOP');
  const popularTalks = talks.filter((t) => t.category === 'POPULAR_TALK');
  const popularArticles = talks.filter((t) => t.category === 'POPULAR_ARTICLE');
  const organizedConferences = talks.filter((t) => t.category === 'ORGANIZED_CONFERENCE');

  return (
    <main className="page-shell">
      <section className="page-hero">
        <div className="page-container py-10 md:px-6 md:py-12 lg:px-8 lg:py-16">
          <div className="max-w-4xl animate-fade-in-up delay-100">
            <p className="eyebrow-pill mb-4 text-xs font-semibold uppercase tracking-[0.3em]">
              Talks &amp; Training Programs
            </p>
            <h1
              className="font-bold leading-[1.1] tracking-tight text-slate-950"
              style={{ fontSize: 'clamp(1.75rem, 5vw, 3.75rem)' }}
            >
              Sharing geospatial knowledge in classrooms and conferences
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-8 text-slate-600 sm:text-lg">
              Keynote addresses, invited lectures, hands-on training and
              conference leadership focused on urban dynamics, remote sensing,
              environmental management and open geospatial technologies
            </p>
          </div>
        </div>
      </section>

      <section className="page-container py-12 md:px-6 lg:px-8 lg:py-16 animate-fade-in-up delay-300">
        <div className="space-y-4">
          <AccordionSection
            eyebrow="Conferences"
            title="Keynote Addresses & Sessions Chaired"
            description="Invited conference contributions and chaired thematic sessions in India and internationally."
            defaultOpen
          >
            <BulletList activities={conferenceRoles} />
          </AccordionSection>

          <AccordionSection
            eyebrow="Invited / Guest Lectures"
            title="Academic Lectures & Invited Contributions"
            description="Lectures delivered across universities, professional workshops and continuing education programs."
          >
            <BulletList activities={invitedLectures} />
          </AccordionSection>

          <AccordionSection
            eyebrow="Courses Conducted"
            title="Courses & Faculty Engagements"
          >
            <BulletList activities={coursesConducted} />
          </AccordionSection>

          <AccordionSection
            eyebrow="Hands-on Training"
            title="Training Programs & Workshops"
          >
            <BulletList activities={handsOnWorkshops} />
          </AccordionSection>

          <AccordionSection
            eyebrow="Popular Talks"
            title="Public Engagement"
          >
            <BulletList activities={popularTalks} />
          </AccordionSection>

          <AccordionSection
            eyebrow="Popular Communications"
            title="Articles in Popular Communications"
          >
            <NumberedList items={popularArticles} />
          </AccordionSection>

          <AccordionSection
            eyebrow="Conferences Organized"
            title="Conference Leadership"
            description="Conferences, symposiums and virtual webinar series organized."
          >
            <BulletList activities={organizedConferences} />
          </AccordionSection>
        </div>
      </section>
    </main>
  );
}
