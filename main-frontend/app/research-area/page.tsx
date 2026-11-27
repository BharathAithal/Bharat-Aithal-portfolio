import { getResearchAreas } from '../lib/api';

export const dynamic = 'force-dynamic';

export default async function ResearchArea() {
  const researchAreas = await getResearchAreas();
  const mid = Math.ceil(researchAreas.length / 2);
  const row1Items = researchAreas.slice(0, mid);
  const row2Items = researchAreas.slice(mid);

  const marqueeRow1 = [...row1Items, ...row1Items];
  const marqueeRow2 = [...row2Items, ...row2Items];

  return (
    <main className="page-shell">
      {/* Page header */}
      <section className="page-hero">
        <div className="page-container py-10 md:px-6 md:py-12 lg:px-8 lg:py-16">
          <div className="max-w-4xl animate-fade-in-up delay-100">
            <p className="eyebrow-pill mb-4 text-xs font-semibold uppercase tracking-[0.3em]">
              Research Areas &amp; Thrusts
            </p>
            <h1
              className="font-bold leading-[1.1] tracking-tight text-slate-950"
              style={{ fontSize: 'clamp(1.75rem, 5vw, 3.75rem)' }}
            >
              Energy and Urban Research Group (EURG)
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-8 text-slate-600 sm:text-lg">
              Leading academic research in Urban Data Mining, Satellite Data Analysis, Land Use Land Cover (LULC), Machine Learning, Deep Learning, and Urban Flood &amp; Disaster Resilience at IIT Kharagpur.
            </p>
          </div>
        </div>
      </section>

      {/* Animated marquee section */}
      {researchAreas.length > 0 && (
        <section className="relative z-10 py-12 lg:py-16 overflow-hidden animate-fade-in-up delay-200">
          <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8 mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-700 text-center">
              Areas of Investigation
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 text-center">
              Research Focus Domains
            </h2>
          </div>

          <div className="relative flex overflow-hidden mb-4" aria-hidden="true">
            <div className="flex w-max animate-marquee-left whitespace-nowrap">
              {marqueeRow1.map((item, i) => (
                <div
                  key={`r1-${item.id}-${i}`}
                  className="polish-card inline-flex shrink-0 items-center rounded-2xl px-6 py-3.5 mr-4 transition-all duration-300 hover:-translate-y-1"
                >
                  <span className="mr-3 h-2 w-2 rounded-full bg-sky-400 shrink-0" />
                  <span className="text-sm font-bold text-slate-900 md:text-base">
                    {item.title}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {marqueeRow2.length > 0 && (
            <div className="relative flex overflow-hidden" aria-hidden="true">
              <div className="flex w-max animate-marquee-right whitespace-nowrap">
                {marqueeRow2.map((item, i) => (
                  <div
                    key={`r2-${item.id}-${i}`}
                    className="polish-card inline-flex shrink-0 items-center rounded-2xl px-6 py-3.5 mr-4 transition-all duration-300 hover:-translate-y-1"
                  >
                    <span className="mr-3 h-2 w-2 rounded-full bg-indigo-400 shrink-0" />
                    <span className="text-sm font-bold text-slate-900 md:text-base">
                      {item.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Staggered card grid */}
      <section className="page-container pb-16 md:px-6 lg:px-8 lg:pb-24 animate-fade-in-up delay-300">
        {researchAreas.length === 0 ? (
          <div className="content-panel p-10 text-center text-sm text-slate-500">
            No research areas available at the moment.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {researchAreas.map((item, index) => (
              <article
                key={`${item.id}-${item.title}`}
                className="polish-card group rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="h-1 w-8 rounded-full bg-sky-400 transition-all duration-300 group-hover:w-12" />
                    <span className="text-sm font-bold text-slate-400 group-hover:text-sky-600 transition-colors">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-lg mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600 mb-4">
                    {item.description}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                  {item.tags.map((tag, tagIdx) => (
                    <span
                      key={`${tag}-${tagIdx}`}
                      className="rounded-md bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-600 border border-slate-200/60"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
