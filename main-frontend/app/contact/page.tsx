import { isSafeHttpUrl } from '@portfoliobharat/util';
import { getContactInfo } from '../lib/api';

export const dynamic = 'force-dynamic';

export default async function Contact() {
  const contact = await getContactInfo();
  const phoneDigits = contact.phone.replace(/[^+\d]/g, '');
  const telHref = phoneDigits ? `tel:${phoneDigits}` : '';
  const safeProfileLinks = contact.profileLinks.filter((l) => isSafeHttpUrl(l.href));
  const safeMapEmbedUrl = isSafeHttpUrl(contact.mapEmbedUrl) ? contact.mapEmbedUrl : '';

  return (
    <main className="page-shell">
      <section className="page-container py-10 md:px-6 md:py-12 lg:px-8 lg:py-16">
        <div className="mb-6 animate-fade-in-up delay-100">
          <p className="eyebrow-pill text-sm font-semibold uppercase tracking-[0.24em]">
            Contact
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-7 animate-fade-in-up delay-200">
          <div className="space-y-5">
            <article className="polish-card rounded-[1.5rem] p-7 transition-all duration-300 hover:-translate-y-0.5">
              <h2 className="text-2xl font-semibold text-slate-900">
                Office Details
              </h2>
              <div className="mt-6 grid gap-5 text-slate-600">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sky-600">
                    Office Address
                  </p>
                  <p className="mt-2 text-base leading-7">{contact.address}</p>
                </div>

                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sky-600">
                    Office Floor
                  </p>
                  <p className="mt-2 text-base font-medium leading-7 text-slate-800">
                    {contact.officeFloor}
                  </p>
                </div>
              </div>
            </article>

            <div className="grid gap-5 md:grid-cols-2">
              <article className="polish-card rounded-[1.5rem] p-6 transition-all duration-300 hover:-translate-y-1">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sky-600">
                  Phone
                </p>
                {telHref ? (
                  <a
                    href={telHref}
                    className="mt-3 block text-lg font-semibold text-slate-900 transition hover:text-sky-600"
                  >
                    {contact.phone}
                  </a>
                ) : (
                  <p className="mt-3 text-lg font-semibold text-slate-900">{contact.phone}</p>
                )}
              </article>

              <article className="polish-card rounded-[1.5rem] p-6 transition-all duration-300 hover:-translate-y-1">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sky-600">
                  Email
                </p>
                <a
                  href={`mailto:${contact.email}`}
                  className="mt-3 block text-lg font-semibold text-slate-900 transition hover:text-sky-600 break-all"
                >
                  {contact.email}
                </a>
              </article>
            </div>

            <article className="polish-card rounded-[1.5rem] p-7 transition-all duration-300 hover:-translate-y-0.5">
              <h2 className="text-2xl font-semibold text-slate-900">
                Academic Profiles
              </h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {safeProfileLinks.map((link, idx) => (
                  <a
                    key={`${link.label}-${idx}`}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-[1rem] border border-slate-200 bg-white/80 px-5 py-4 text-sm font-medium text-slate-700 transition-all duration-300 hover:border-sky-300 hover:text-sky-600 hover:shadow-sm hover:-translate-y-0.5"
                  >
                    {link.label}
                  </a>
                ))}
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {contact.academicIds.map((item, idx) => (
                  <div
                    key={`${item.label}-${idx}`}
                    className="rounded-[1rem] border border-slate-200 bg-slate-50/80 px-5 py-4"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                      {item.label}
                    </p>
                    <p className="mt-2 text-base font-semibold text-slate-900">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          </div>

          <div className="space-y-5">
            <article className="polish-card overflow-hidden rounded-[1.5rem] transition-all duration-300 hover:-translate-y-0.5">
              <div className="border-b border-slate-200/80 px-5 py-5 sm:px-7 sm:py-6">
                <h2 className="text-2xl font-semibold text-slate-900">
                  Location Map
                </h2>
              </div>

              <div className="h-72 w-full sm:h-96 lg:h-[32rem]">
                {safeMapEmbedUrl ? (
                  <iframe
                    title="Location map"
                    src={safeMapEmbedUrl}
                    className="h-full w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-slate-50 text-sm text-slate-500">
                    Map URL not configured
                  </div>
                )}
              </div>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
