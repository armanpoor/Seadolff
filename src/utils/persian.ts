const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function formatStudyDuration(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  if (safeSeconds < 60) {
    return `${toPersianDigits(safeSeconds)} ثانیه`;
  }
  const totalMinutes = Math.floor(safeSeconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${toPersianDigits(minutes)} دقیقه`;
  }
  if (minutes === 0) {
    return `${toPersianDigits(hours)} ساعت`;
  }
  return `${toPersianDigits(hours)} ساعت و ${toPersianDigits(minutes)} دقیقه`;
}

export function formatPersianDateTime(isoString: string | null): string {
  if (!isoString) return 'ثبت نشده';
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return 'ثبت نشده';
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return toPersianDigits(isoString);
  }
}

export function formatPersianDate(isoString: string | null): string {
  if (!isoString) return 'تعیین نشده';
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return 'تعیین نشده';
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  } catch {
    return toPersianDigits(isoString);
  }
}
