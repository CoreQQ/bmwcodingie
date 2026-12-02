// What another page hands to the form on the home page (Contact.tsx) when it
// sends the visitor there: the service they were reading about, their car,
// and which form to open. sessionStorage, because it is a separate page load.

export const QUOTE_HANDOFF_KEY = 'bmw_quote_handoff';

export type QuoteHandoff = {
  bmw_model?: string;
  service?: string;
  message?: string;
  /** 'quote' opens the short price form, 'book' the booking form. */
  mode?: 'quote' | 'book';
};

/** Store the handoff; never throws (storage can be blocked). */
export function saveQuoteHandoff(h: QuoteHandoff): void {
  try {
    sessionStorage.setItem(QUOTE_HANDOFF_KEY, JSON.stringify(h));
  } catch {
    // private mode / blocked storage: the form simply opens empty
  }
}
