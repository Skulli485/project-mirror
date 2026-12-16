// Auftrag 015 – S4: local-only consent record (C-GLB-03, REQ-GLB-04).
// Project Mirror loads no analytics, ads or other trackers and sets no cookies. The notice only
// remembers the visitor's answer in this browser (localStorage); nothing is transmitted.

export const CONSENT_STORAGE_KEY = 'mirror-consent';
export const CONSENT_VERSION = 1;

export type ConsentChoice = 'accepted' | 'declined';

export interface ConsentRecord {
  version: typeof CONSENT_VERSION;
  choice: ConsentChoice;
  savedAt: string;
}

export const isConsentChoice = (value: unknown): value is ConsentChoice =>
  value === 'accepted' || value === 'declined';

export function parseConsent(raw: string | null | undefined): ConsentRecord | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object') return null;
    const record = value as Partial<ConsentRecord>;
    if (record.version !== CONSENT_VERSION || !isConsentChoice(record.choice)) return null;
    if (typeof record.savedAt !== 'string' || Number.isNaN(Date.parse(record.savedAt))) return null;
    return { version: CONSENT_VERSION, choice: record.choice, savedAt: record.savedAt };
  } catch {
    return null;
  }
}

export function serializeConsent(choice: ConsentChoice, now = new Date()): string {
  const record: ConsentRecord = {
    version: CONSENT_VERSION,
    choice,
    savedAt: now.toISOString(),
  };
  return JSON.stringify(record);
}
