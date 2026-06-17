const MONTHS_GENITIVE = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function formatPrice(price: string | number): string {
  return `EUR ${Number(price).toFixed(2)}`;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

// ISO timestamps from the API carry the salon timezone offset. We read the
// wall-clock parts directly so the displayed time matches what was booked,
// regardless of the device's timezone.
function parseIso(iso: string) {
  const [date, time = ''] = iso.split('T');
  const [year, month, day] = date.split('-').map(Number);
  const [hour = '00', minute = '00'] = time.split(':');
  return { year, month, day, hour, minute };
}

export function formatTime(iso: string): string {
  const { hour, minute } = parseIso(iso);
  return `${hour}:${minute}`;
}

export function formatDate(iso: string): string {
  const { year, month, day } = parseIso(iso);
  return `${MONTHS_GENITIVE[month - 1]} ${day}, ${year}`;
}

export function formatDateTime(iso: string): string {
  return `${formatDate(iso)}, ${formatTime(iso)}`;
}

export type DayOption = {
  date: string;
  weekday: string;
  day: number;
  month: string;
};

export function buildDays(count: number): DayOption[] {
  const days: DayOption[] = [];
  const today = new Date();

  for (let i = 0; i < count; i += 1) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    const month = `${d.getMonth() + 1}`.padStart(2, '0');
    const day = `${d.getDate()}`.padStart(2, '0');

    days.push({
      date: `${d.getFullYear()}-${month}-${day}`,
      weekday: WEEKDAYS_SHORT[d.getDay()],
      day: d.getDate(),
      month: MONTHS_SHORT[d.getMonth()],
    });
  }

  return days;
}
