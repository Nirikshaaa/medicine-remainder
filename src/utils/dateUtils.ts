import { Reminder, Weekday } from '../types';

export const WEEKDAY_LABELS: { value: Weekday; short: string; full: string }[] = [
  { value: 0, short: 'Sun', full: 'Sunday' },
  { value: 1, short: 'Mon', full: 'Monday' },
  { value: 2, short: 'Tue', full: 'Tuesday' },
  { value: 3, short: 'Wed', full: 'Wednesday' },
  { value: 4, short: 'Thu', full: 'Thursday' },
  { value: 5, short: 'Fri', full: 'Friday' },
  { value: 6, short: 'Sat', full: 'Saturday' },
];

export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToDateKey(dateKey: string, offsetDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + offsetDays);
  return toLocalDateKey(date);
}

export function toTimeMinutes(time24: string): number {
  const [h, m] = time24.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

export function formatTimeDisplay(time24: string): string {
  const [hRaw, mRaw] = time24.split(':').map(Number);
  if (Number.isNaN(hRaw) || Number.isNaN(mRaw)) return time24;
  const period = hRaw >= 12 ? 'PM' : 'AM';
  const hour12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
  return `${hour12}:${String(mRaw).padStart(2, '0')} ${period}`;
}

export function formatDateFriendly(dateKey: string): string {
  if (!dateKey) return '';
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getGreetingForHour(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function isReminderActiveOnDate(reminder: Reminder, dateKey: string): boolean {
  if (dateKey < reminder.startDate) return false;
  if (reminder.endDate && dateKey > reminder.endDate) return false;

  if (reminder.frequency === 'once') {
    return dateKey === reminder.startDate;
  }

  if (reminder.frequency === 'weekly') {
    const [y, m, d] = dateKey.split('-').map(Number);
    const weekday = new Date(y, m - 1, d).getDay() as Weekday;
    return reminder.daysOfWeek.includes(weekday);
  }

  return true;
}

export function formatScheduleSummary(reminder: Reminder): string {
  const formattedTimes = [...reminder.times]
    .sort((a, b) => toTimeMinutes(a) - toTimeMinutes(b))
    .map(formatTimeDisplay)
    .join(', ');

  if (reminder.frequency === 'once') {
    return `Once on ${formatDateFriendly(reminder.startDate)} at ${formattedTimes}`;
  }

  if (reminder.frequency === 'weekly') {
    const dayNames = WEEKDAY_LABELS.filter((d) => reminder.daysOfWeek.includes(d.value))
      .map((d) => d.short)
      .join(', ');
    return `${dayNames || 'Selected days'} at ${formattedTimes}`;
  }

  return `Every day at ${formattedTimes}`;
}
