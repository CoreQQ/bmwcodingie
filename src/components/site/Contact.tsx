'use client';

import { useEffect, useState } from 'react';
import { Phone, MessageCircle, Send, Instagram, Mail, MapPin } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { SiteSettings } from '@/lib/types';
import { waLink } from '@/lib/waMessage';
import { isValidPhone } from '@/lib/phone';
import { trackMetaEvent } from './MetaPixel';
import { getAttribution, getLanding, getTimeOnSite } from '@/lib/attribution';
import { trackGaEvent, trackGoogleConversion } from './GoogleAdsTag';
import { Link } from '@/i18n/navigation';
import { SlotPicker } from './SlotPicker';
import { cleanVin } from '@/lib/vin';
import { looksLikeHardware } from '@/lib/delivery';
import { QUOTE_HANDOFF_KEY, type QuoteHandoff } from '@/lib/quoteHandoff';

const OTHER = 'Other / not sure';

/** What the visitor is sending: a price request (car, job, number — no date,
 *  place or VIN), a booking (slot and place), or just a question. */
type Kind = 'quote' | 'book' | 'consult';

export function Contact({
  settings,
  serviceOptions,
  remoteServices = [],
}: {
  settings: SiteSettings;
  serviceOptions: string[];
  /** Services that can be done remotely over ENET (lib/delivery.ts). */
  remoteServices?: string[];
}) {
  const t = useTranslations('Contact');
  // Booking stays the default (the section is "Book a slot" and every "Book"
  // button lands here); "Request a quote" (#quote) opens the short form.
  const [mode, setMode] = useState<'quote' | 'book'>('book');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [sentKind, setSentKind] = useState<Kind>('book');
  const [errorMsg, setErrorMsg] = useState('');
  const [trackToken, setTrackToken] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    contact: '',
    bmw_model: '',
    service: '',
    how_heard: '',
    contact_pref: '',
    message: '',
    visit_type: '',
    visit_address: '',
    vin: '',
    slot_date: '',
    slot_time: '',
  });

  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  // Remote coding only for jobs that can be done over ENET: a catalogue
  // service marked remote/both, "Other / not sure" (Alex confirms), or a job
  // named on another page that does not sound like fitting parts.
  const remoteOk = (service: string) =>
    !service ||
    service === OTHER ||
    remoteServices.includes(service) ||
    (!serviceOptions.includes(service) && !looksLikeHardware(service));
  const remoteAllowed = remoteOk(form.service);

  // Other pages hand over what the visitor picked (a service page, /models)
  // through sessionStorage, since that is a separate navigation. "#quote"
  // opens the short price form; the calculator puts the job in the hash
  // ("#contact?service=…").
  useEffect(() => {
    const apply = () => {
      let detail: QuoteHandoff = {};
      try {
        const raw = sessionStorage.getItem(QUOTE_HANDOFF_KEY);
        if (raw) {
          sessionStorage.removeItem(QUOTE_HANDOFF_KEY);
          detail = JSON.parse(raw) as QuoteHandoff;
        }
      } catch {
        // storage blocked or malformed handoff data — carry on without it
      }
      const [anchor, query] = window.location.hash.split('?');
      const fromHash = query ? new URLSearchParams(query).get('service') ?? undefined : undefined;
      // "#quote" → the price form, "#contact" (every "Book" button) → booking.
      if (detail.mode) setMode(detail.mode);
      else if (anchor === '#quote') setMode('quote');
      else if (anchor === '#contact') setMode('book');
      const service = (detail.service ?? fromHash)?.slice(0, 160);
      if (detail.bmw_model || service || detail.message) {
        setForm((f) => ({
          ...f,
          bmw_model: detail.bmw_model ?? f.bmw_model,
          service: service ?? f.service,
          message: detail.message ?? f.message,
          // A remote choice made for another job does not carry over.
          visit_type: f.visit_type === 'remote' && service && !remoteOk(service) ? '' : f.visit_type,
        }));
      }
      // "#contact?service=…" matches no element, so the browser does not scroll.
      if (query) document.getElementById(anchor.slice(1))?.scrollIntoView();
    };
    apply();
    window.addEventListener('hashchange', apply);
    return () => window.removeEventListener('hashchange', apply);
    // Runs once: remoteOk only reads props that do not change after the first render.
  }, []);

  const fail = (msg: string) => {
    setStatus('error');
    setErrorMsg(msg);
  };

  async function submit(e: React.FormEvent, kind: Kind) {
    e.preventDefault();
    // Only what each path needs. A price: the car, the job and a number. A
    // booking adds where and when. Everything else is cheaper to ask once we
    // are talking — the VIN included, when compatibility depends on it.
    if (!form.contact.trim()) return fail(t('validationError'));
    if (!isValidPhone(form.contact)) return fail(t('phoneError'));
    if (kind !== 'consult' && (!form.bmw_model.trim() || !form.service)) return fail(t('carServiceMissing'));
    if (kind === 'book') {
      // Bookings need a slot AND a place. Leaving the place out is what made a
      // confirmed booking read as "what arrival?" to the customer.
      if (!form.visit_type) return fail(t('visitMissing'));
      if (form.visit_type === 'mobile' && !form.visit_address.trim()) return fail(t('addressMissing'));
      if (form.visit_type === 'remote' && !remoteAllowed) return fail(t('remoteNotForService'));
      if (!form.slot_date || !form.slot_time) return fail(t('slotMissing'));
    }
    setStatus('sending');
    try {
      const res = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          name: form.name.trim() || 'Website customer',
          message: [cleanVin(form.vin) ? `VIN: ${cleanVin(form.vin)}` : '', form.message.trim()]
            .filter(Boolean)
            .join('\n'),
          // The address is only for "come to my car".
          visit_address: form.visit_type === 'mobile' ? form.visit_address : '',
          ...(kind === 'consult' ? { slot_date: '', slot_time: '', consultation: true } : {}),
          // A price request: no slot and no place — it lands in /quotes.
          ...(kind === 'quote'
            ? { slot_date: '', slot_time: '', visit_type: '', visit_address: '', consultation: true, kind: 'quote' }
            : {}),
          source: getAttribution(),
          landing: getLanding(),
          language: typeof navigator !== 'undefined' ? navigator.language : undefined,
          dwell: getTimeOnSite(),
        }),
      });
      if (!res.ok) throw new Error('failed');
      const data = await res.json().catch(() => ({}));
      setTrackToken(typeof data.token === 'string' ? data.token : null);
      setSentKind(kind);
      setStatus('sent');
      // The same three events as before, so the ad platforms keep counting
      // every enquiry; `form` tells a price request from a booking in GA4.
      trackMetaEvent('Lead', { content_name: form.service || 'General enquiry' });
      trackGoogleConversion();
      trackGaEvent('booking_submit', {
        service: form.service || 'General enquiry',
        visit_type: kind === 'book' ? form.visit_type || undefined : undefined,
        form: kind,
      });
      setForm({ name: '', contact: '', bmw_model: '', service: '', how_heard: '', contact_pref: '', message: '', visit_type: '', visit_address: '', vin: '', slot_date: '', slot_time: '' });
    } catch {
      fail(t('submitError'));
    }
  }

  const onService = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const service = e.target.value;
    setForm((f) => ({ ...f, service, visit_type: f.visit_type === 'remote' && !remoteOk(service) ? '' : f.visit_type }));
  };

  // A function, not a shared element, so each form gets its own copy.
  const serviceSelect = () => (
    <select value={form.service} onChange={onService} className={inputCls} aria-required="true">
      <option value="">{t('serviceSelectPlaceholder')}</option>
      {form.service && !serviceOptions.includes(form.service) && form.service !== OTHER && (
        <option value={form.service} className="bg-graphite-800">
          {form.service}
        </option>
      )}
      {serviceOptions.map((s) => (
        <option key={s} value={s} className="bg-graphite-800">
          {s}
        </option>
      ))}
      <option value={OTHER} className="bg-graphite-800">
        {t('serviceOther')}
      </option>
    </select>
  );

  const switchMode = (m: 'quote' | 'book') => {
    setMode(m);
    if (status === 'error') setStatus('idle');
  };

  const tg = settings.telegram.replace(/^@/, '');
  const ig = settings.instagram.replace(/^@/, '');

  return (
    <section id="contact" className="relative border-t border-white/5 py-20 md:py-28">
      <div className="mx-auto max-w-edge px-5 md:px-8">
        <div className="mb-12 flex items-center gap-3">
          <span className="label">{t('eyebrow')}</span>
          <span className="m-stripe h-[2px] w-10" />
        </div>

        <div className="grid grid-cols-12 gap-x-4 md:gap-x-10 gap-y-12">
          {/* Left: pitch + direct contact */}
          <div className="col-span-12 lg:col-span-5">
            <h2 className="font-display text-[clamp(2.5rem,7vw,5rem)] leading-[0.9]">
              {t('heading1')} <br /> {t('heading2')}
            </h2>
            <p className="mt-6 max-w-md text-muted">{t('intro')}</p>

            <div className="mt-9 space-y-3">
              <a
                href={waLink(settings.whatsapp, 'Hi — I’d like to book BMW coding.')}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 border border-white/10 p-4 transition-colors hover:border-bmw"
              >
                <MessageCircle size={20} className="text-bmw" />
                <span className="font-mono text-sm uppercase tracking-wider text-ink">{t('whatsapp')}</span>
                <span className="ml-auto text-sm text-muted">{settings.whatsapp}</span>
              </a>
              <a
                href={`https://instagram.com/${ig}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 border border-white/10 p-4 transition-colors hover:border-bmw"
              >
                <Instagram size={20} className="text-bmw" />
                <span className="font-mono text-sm uppercase tracking-wider text-ink">{t('instagram')}</span>
                <span className="ml-auto text-sm text-muted">@{ig}</span>
              </a>
              <a
                href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                className="flex items-center gap-4 border border-white/10 p-4 transition-colors hover:border-bmw"
              >
                <Phone size={20} className="text-bmw" />
                <span className="font-mono text-sm uppercase tracking-wider text-ink">{t('call')}</span>
                <span className="ml-auto text-sm text-muted">{settings.phone}</span>
              </a>
            </div>

            <div className="mt-6 flex items-start gap-2 text-sm text-muted">
              <MapPin size={16} className="mt-0.5 shrink-0 text-bmw" />
              <span>{settings.service_area}</span>
            </div>
            <Link
              href="/find-us"
              className="mt-3 inline-block font-mono text-xs uppercase tracking-widest text-bmw underline-offset-4 hover:underline"
            >
              {t('findUs')}
            </Link>
          </div>

          {/* Right: form */}
          <div className="col-span-12 lg:col-span-7">
            <div id="quote" className="border border-white/10 bg-graphite-800/50">
              <div className="m-stripe h-1 w-full" />
              {/* Two jobs, two forms: a price needs three fields, a booking needs a slot and a place. */}
              <div role="group" aria-label={t('modeLabel')} className="grid grid-cols-2 border-b border-white/10">
                {(
                  [
                    ['book', t('modeBook')],
                    ['quote', t('modeQuote')],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={mode === id}
                    onClick={() => switchMode(id)}
                    className={`min-h-[48px] border-b-2 px-3 font-mono text-[12px] uppercase tracking-wider transition-colors ${
                      mode === id ? 'border-bmw bg-bmw/10 text-ink' : 'border-transparent text-muted hover:text-ink'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {mode === 'quote' ? (
                <form onSubmit={(e) => void submit(e, 'quote')} className="space-y-5 p-6 md:p-8">
                  <p className="text-sm leading-relaxed text-muted">{t('quoteIntro')}</p>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label={t('modelLabel')}>
                      <input
                        value={form.bmw_model}
                        onChange={update('bmw_model')}
                        placeholder={t('modelPlaceholder')}
                        aria-required="true"
                        className={inputCls}
                      />
                    </Field>
                    <Field label={t('serviceLabel')}>{serviceSelect()}</Field>
                  </div>
                  <Field label={t('quoteWhatsappLabel')}>
                    <input
                      value={form.contact}
                      onChange={update('contact')}
                      placeholder={t('contactPlaceholder')}
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      required
                      aria-required="true"
                      className={inputCls}
                    />
                  </Field>
                  {/* Only when another page handed over a note (the /models picker). */}
                  {form.message && (
                    <Field label={t('quoteNoteLabel')}>
                      <textarea value={form.message} onChange={update('message')} rows={2} className={`${inputCls} resize-none`} />
                    </Field>
                  )}
                  <p className="text-[12px] leading-relaxed text-faint">{t('quoteVinNote')}</p>
                  {status === 'sent' ? (
                    <div role="alert" className="border border-bmw/40 bg-bmw/10 p-4 text-sm text-ink">
                      {sentKind === 'quote' ? t('quoteSent') : t('sentMessage')}
                    </div>
                  ) : (
                    <button type="submit" disabled={status === 'sending'} className="btn-primary w-full disabled:opacity-60">
                      {status === 'sending' ? t('sendingButton') : t('quoteButton')}
                    </button>
                  )}
                  {status === 'error' && (
                    <p role="alert" className="text-sm text-m-red">{errorMsg}</p>
                  )}
                </form>
              ) : (
              <form onSubmit={(e) => void submit(e, 'book')} className="space-y-5 p-6 md:p-8">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label={t('nameOptionalLabel')}>
                    <input
                      value={form.name}
                      onChange={update('name')}
                      placeholder={t('namePlaceholder')}
                      className={inputCls}
                    />
                  </Field>
                  <Field label={t('contactLabel')}>
                    <input
                      value={form.contact}
                      onChange={update('contact')}
                      placeholder={t('contactPlaceholder')}
                      required
                      aria-required="true"
                      className={inputCls}
                    />
                  </Field>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label={t('modelLabel')}>
                    <input
                      value={form.bmw_model}
                      onChange={update('bmw_model')}
                      placeholder={t('modelPlaceholder')}
                      className={inputCls}
                    />
                  </Field>
                  <Field label={t('serviceLabel')}>{serviceSelect()}</Field>
                </div>

                <Field label={t('messageLabel')}>
                  <textarea
                    value={form.message}
                    onChange={update('message')}
                    rows={3}
                    placeholder={t('messagePlaceholder')}
                    className={`${inputCls} resize-none`}
                  />
                </Field>

                <Field label={t('vinOptionalLabel')}>
                  <input
                    value={form.vin}
                    onChange={update('vin')}
                    maxLength={24}
                    autoCapitalize="characters"
                    spellCheck={false}
                    placeholder="e.g. WBA8E9C59GK641749"
                    className={`${inputCls} font-mono uppercase tracking-widest`}
                  />
                </Field>

                {/* Where, before when — the answer changes who travels. */}
                <div className="border border-white/10 bg-graphite-900/60 p-4">
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-bmw" />
                    <span className="label">{t('visitLabel')}</span>
                    <span className="text-[11px] text-bmw">· {t('slotRequiredMark')}</span>
                  </div>
                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    {(
                      [
                        ['mobile', t('visitMobile'), t('visitMobileHint'), true],
                        ['meet', t('visitMeet'), t('visitMeetHint'), true],
                        // Remote: no address and no call-out, only for jobs done over ENET.
                        ['remote', t('visitRemote'), remoteAllowed ? t('visitRemoteHint') : t('visitRemoteUnavailable'), remoteAllowed],
                      ] as const
                    ).map(([id, label, hint, enabled]) => {
                      const active = form.visit_type === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={active}
                          disabled={!enabled}
                          onClick={() => setForm((f) => ({ ...f, visit_type: id }))}
                          className={`border p-3 text-left transition-colors ${
                            !enabled
                              ? 'cursor-not-allowed border-white/5 bg-graphite-800/20 opacity-60'
                              : active
                                ? 'border-bmw bg-bmw/10'
                                : 'border-white/10 bg-graphite-800/40 hover:border-white/25'
                          }`}
                        >
                          <span className="block text-sm text-ink">{label}</span>
                          <span className="mt-1 block text-[12px] leading-relaxed text-muted">{hint}</span>
                        </button>
                      );
                    })}
                  </div>
                  {form.visit_type === 'mobile' && (
                    <div className="mt-3">
                      <Field label={t('visitAddressLabel')}>
                        <input
                          value={form.visit_address}
                          onChange={update('visit_address')}
                          placeholder={t('visitAddressPlaceholder')}
                          className={inputCls}
                        />
                      </Field>
                    </div>
                  )}
                </div>

                <SlotPicker
                  value={{ date: form.slot_date, time: form.slot_time }}
                  onChange={(v) => setForm((f) => ({ ...f, slot_date: v.date, slot_time: v.time }))}
                />

                {status === 'sent' ? (
                  <div role="alert" className="border border-bmw/40 bg-bmw/10 p-4 text-sm text-ink">
                    {sentKind === 'quote' ? t('quoteSent') : t('sentMessage')}
                    {/* The referral deal belongs here, to someone who just chose us —
                        as a banner before that it was scrolled past in six seconds. */}
                    <span className="mt-3 block text-[13px] text-muted">{t('referralAfter')}</span>
                    {trackToken && (
                      <a
                        href={`/b/${trackToken}`}
                        className="mt-3 block font-mono text-xs uppercase tracking-widest text-bmw underline-offset-4 hover:underline"
                      >
                        {t('trackBooking')}
                      </a>
                    )}
                  </div>
                ) : (
                  <>
                    <button
                      type="submit"
                      disabled={status === 'sending'}
                      className="btn-primary w-full disabled:opacity-60"
                    >
                      {status === 'sending' ? t('sendingButton') : t('sendButton')}
                    </button>
                    <button
                      type="button"
                      disabled={status === 'sending'}
                      onClick={(e) => void submit(e, 'consult')}
                      className="btn-ghost mt-3 w-full"
                    >
                      {t('consultButton')}
                    </button>
                  </>
                )}
                {status === 'error' && (
                  <p role="alert" className="text-sm text-m-red">{errorMsg}</p>
                )}

                <div className="flex items-center gap-4 pt-1 text-faint">
                  <a
                    href={`https://instagram.com/${ig}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs transition-colors hover:text-ink"
                  >
                    <Instagram size={14} /> @{ig}
                  </a>
                  <a
                    href={`mailto:${settings.email}`}
                    className="inline-flex items-center gap-1.5 text-xs transition-colors hover:text-ink"
                  >
                    <Mail size={14} /> {settings.email}
                  </a>
                </div>
              </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const inputCls =
  'w-full border border-white/10 bg-graphite-900 px-4 py-3 text-sm text-ink placeholder:text-faint outline-none transition-colors focus:border-bmw';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label mb-2 block">{label}</span>
      {children}
    </label>
  );
}
