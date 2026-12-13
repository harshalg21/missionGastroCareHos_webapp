/**
 * Normalizes UI time slot strings (e.g. "03:00 PM", "3:30 PM", "15:00")
 * into canonical 24-hour "HH:MM" strings (or "ONLINE_TBD") for consistent DB uniqueness.
 */
export function normalizeSlotTime(raw: string): string {
  const trimmed = raw.trim();
  if (/coordinator/i.test(trimmed) || trimmed.toUpperCase() === 'ONLINE_TBD') {
    return 'ONLINE_TBD';
  }

  // Already 24h HH:MM
  const match24 = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(trimmed);
  if (match24) {
    return `${match24[1].padStart(2, '0')}:${match24[2]}`;
  }

  // 12h AM/PM format e.g. "03:30 PM"
  const match12 = /^(0?[1-9]|1[0-2]):([0-5]\d)\s*(AM|PM)$/i.exec(trimmed);
  if (match12) {
    let hours = parseInt(match12[1], 10);
    const minutes = match12[2];
    const period = match12[3].toUpperCase();
    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;
    return `${String(hours).padStart(2, '0')}:${minutes}`;
  }

  return trimmed;
}

/**
 * Formats canonical 24h "HH:MM" slot into patient-friendly 12h "hh:mm AM/PM".
 */
export function formatSlotDisplay(canonical: string): string {
  if (canonical === 'ONLINE_TBD') return 'Timing to be decided (Coordinator Call)';
  const match = /^(\d{2}):(\d{2})$/.exec(canonical);
  if (!match) return canonical;
  const h = parseInt(match[1], 10);
  const m = match[2];
  const period = h >= 12 ? 'PM' : 'AM';
  const displayHour = h % 12 === 0 ? 12 : h % 12;
  return `${String(displayHour).padStart(2, '0')}:${m} ${period}`;
}
