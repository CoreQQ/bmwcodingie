'use client';

import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { saveQuoteHandoff } from '@/lib/quoteHandoff';
import { trackGaEvent } from './GoogleAdsTag';

/**
 * A link to the form on the home page that opens the right form with the
 * service already filled in: "#quote" for the short price form, "#contact"
 * for booking. Without JavaScript it is still a plain link to the form.
 */
export function QuoteLink({
  mode,
  service,
  className,
  children,
}: {
  mode: 'quote' | 'book';
  /** The catalogue service this page is about, if any. */
  service?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={mode === 'quote' ? '/#quote' : '/#contact'}
      className={className}
      onClick={() => {
        saveQuoteHandoff({ mode, ...(service ? { service } : {}) });
        if (mode === 'quote') trackGaEvent('quote_open', { service: service || undefined });
      }}
    >
      {children}
    </Link>
  );
}
