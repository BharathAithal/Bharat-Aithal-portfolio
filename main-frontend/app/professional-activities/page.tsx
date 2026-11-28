import { getProfessionalActivities } from '../lib/api';

export const dynamic = 'force-dynamic';

export default async function ProfessionalActivities() {
  const activities = await getProfessionalActivities();
  const awards = activities.filter((a) => a.category === 'AWARD');
  const memberships = activities.filter((a) => a.category === 'MEMBERSHIP');
  const coordinatedCourses = activities.filter((a) => a.category === 'COURSE');
  const editorialBoards = activities.filter((a) => a.category === 'EDITORIAL');

  return (
    <main className="page-shell">
      <section className="page-hero">
        <div className="page-container py-10 md:px-6 md:py-12 lg:px-8 lg:py-16">
          <div className="max-w-4xl animate-fade-in-up delay-100">
            <p className="eyebrow-pill mb-4 text-xs font-semibold uppercase tracking-[0.3em]">
              Awards and Professional Activity
            </p>
            <h1
              className="font-bold leading-[1.1] tracking-tight text-slate-950"
              style={{ fontSize: 'clamp(1.75rem, 5vw, 3.75rem)' }}
            >
              Awards, recognitions and professional engagement
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-8 text-slate-600 sm:text-lg">
              Awards and recognitions received, contributions through professional
              societies, course coordination, journal peer review and
              editorial-board responsibilities across geospatial science,
              environment and urban infrastructure
            </p>
          </div>
        </div>
      </section>

      <section className="page-container py-12 md:px-6 lg:px-8 lg:py-16 animate-fade-in-up delay-300">
        <div className="content-panel p-5 sm:p-7 lg:p-8">
          <section aria-labelledby="awards-heading" className="mb-14">
            <div className="border-b border-slate-300 pb-5">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-700">
                Awards/Recognitions
              </p>
              <h2
                id="awards-heading"
                className="mt-3 text-2xl font-semibold tracking-tight text-slate-950"
              >
                Awards and Recognitions
              </h2>
            </div>

            {awards.length === 0 ? (
              <p className="mt-6 text-sm text-slate-500">No awards recorded yet.</p>
            ) : (
              <ol className="mt-6 grid gap-x-10 sm:grid-cols-2">
                {awards.map((award, index) => (
                  <li
                    key={`${award.id}-${award.title}`}
                    className="flex gap-4 border-b border-slate-200 py-4 px-2 transition-all duration-300 hover:bg-white/80 hover:shadow-sm rounded-xl group"
                  >
                    <span className="w-8 shrink-0 pt-0.5 text-sm font-semibold tracking-[0.14em] text-sky-700">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-medium leading-6 text-slate-900">
                        {award.title}
                      </h3>
                      {award.subtitle && (
                        <p className="mt-0.5 text-xs text-slate-600">
                          {award.subtitle}
                        </p>
                      )}
                      {award.date && (
                        <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                          {award.date}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <div className="grid gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14">
            <section aria-labelledby="memberships-heading">
              <div className="border-b border-slate-300 pb-5">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-700">
                  Member
                </p>
                <h2
                  id="memberships-heading"
                  className="mt-3 text-2xl font-semibold tracking-tight text-slate-950"
                >
                  Professional Memberships
                </h2>
              </div>

              {memberships.length === 0 ? (
                <p className="mt-6 text-sm text-slate-500">No memberships recorded yet.</p>
              ) : (
                <ol className="divide-y divide-slate-200 border-b border-slate-300">
                  {memberships.map((membership, index) => (
                    <li
                      key={`${membership.id}-${membership.title}`}
                      className="grid grid-cols-[2.5rem_1fr] gap-3 py-5 transition-all duration-300 hover:bg-white/80 hover:shadow-sm rounded-xl group"
                    >
                      <span className="pt-1 text-sm font-semibold tracking-[0.14em] text-sky-700">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-semibold leading-7 text-slate-950">
                          {membership.title}
                        </h3>
                        {membership.subtitle && (
                          <p className="mt-1 text-sm font-medium text-slate-600">
                            {membership.subtitle}
                          </p>
                        )}
                        {membership.date && (
                          <p className="mt-0.5 text-xs font-medium text-slate-400">
                            {membership.date}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            <section aria-labelledby="courses-heading">
              <div className="border-b border-slate-300 pb-5">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-700">
                  Course Coordinator
                </p>
                <h2
                  id="courses-heading"
                  className="mt-3 text-2xl font-semibold tracking-tight text-slate-950"
                >
                  Teaching and Laboratory Coordination
                </h2>
              </div>

              {coordinatedCourses.length === 0 ? (
                <p className="mt-6 text-sm text-slate-500">No coordinated courses recorded yet.</p>
              ) : (
                <ol className="mt-6 grid gap-4 sm:grid-cols-2">
                  {coordinatedCourses.map((course, index) => (
                    <li
                      key={`${course.id}-${course.title}`}
                      className="polish-card p-5 transition-all duration-300 hover:-translate-y-1 rounded-xl"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold tracking-[0.16em] text-sky-700">
                          {String(index + 1).padStart(2, '0')}
                        </p>
                        {course.date && (
                          <span className="text-xs font-medium text-slate-400">
                            {course.date}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-4 text-base font-semibold leading-7 text-slate-950">
                        {course.title}
                      </h3>
                      {course.subtitle && (
                        <p className="mt-3 border-t border-slate-100 pt-3 text-sm leading-6 text-slate-600">
                          {course.subtitle}
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>

          <div className="mt-14 border-t border-slate-300 pt-12">
            <section aria-labelledby="editorial-heading">
              <div className="border-b border-slate-300 pb-5">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-700">
                  Reviewer Board / Editorial Board
                </p>
                <h2
                  id="editorial-heading"
                  className="mt-3 text-2xl font-semibold tracking-tight text-slate-950"
                >
                  Board Affiliations
                </h2>
              </div>

              {editorialBoards.length === 0 ? (
                <p className="mt-6 text-sm text-slate-500">No board affiliations recorded yet.</p>
              ) : (
                <ol className="divide-y divide-slate-200 border-b border-slate-300">
                  {editorialBoards.map((board, index) => (
                    <li
                      key={`${board.id}-${board.title}`}
                      className="flex gap-4 py-6 transition-all duration-300 hover:bg-white/80 hover:shadow-sm rounded-xl group"
                    >
                      <span className="shrink-0 text-sm font-semibold tracking-[0.14em] text-sky-700">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <p className="font-medium leading-7 text-slate-800 break-words">
                          {board.title}
                        </p>
                        {(board.subtitle || board.date) && (
                          <p className="mt-1 text-xs text-slate-500">
                            {[board.subtitle, board.date].filter(Boolean).join(' • ')}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}
