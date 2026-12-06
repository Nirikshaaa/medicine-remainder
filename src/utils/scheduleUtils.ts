import { DoseActionStatus, DoseLog, DueAlertItem, Reminder, ScheduledDoseInstance } from '../types';
import { addDaysToDateKey, isReminderActiveOnDate, toLocalDateKey, toTimeMinutes } from './dateUtils';

export interface DailyProgressSummary {
  total: number;
  taken: number;
  skipped: number;
  remaining: number;
  completedCount: number;
  percentComplete: number;
}

export function buildDoseKey(reminderId: string, date: string, time: string): string {
  return `${reminderId}__${date}__${time}`;
}

export function getScheduledDosesForDate(
  reminders: Reminder[],
  logs: DoseLog[],
  dateKey: string,
  now: Date = new Date(),
): ScheduledDoseInstance[] {
  const todayKey = toLocalDateKey(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const logMap = new Map<string, DoseActionStatus>();

  for (const log of logs) {
    if (log.date === dateKey) {
      logMap.set(log.key, log.status);
    }
  }

  const instances: ScheduledDoseInstance[] = [];

  for (const reminder of reminders) {
    if (!isReminderActiveOnDate(reminder, dateKey)) continue;

    for (const time of reminder.times) {
      const key = buildDoseKey(reminder.id, dateKey, time);
      const status = logMap.get(key) ?? 'pending';
      const doseMinutes = toTimeMinutes(time);
      const isToday = dateKey === todayKey;

      const isDueNow =
        isToday && status === 'pending' && nowMinutes >= doseMinutes && nowMinutes <= doseMinutes + 30;
      const isUpcomingToday = isToday && doseMinutes > nowMinutes;
      const isEarlierToday = isToday && doseMinutes + 30 < nowMinutes;

      instances.push({
        key,
        reminder,
        date: dateKey,
        time,
        status,
        isDueNow,
        isUpcomingToday,
        isEarlierToday,
      });
    }
  }

  return instances.sort((a, b) => {
    const diff = toTimeMinutes(a.time) - toTimeMinutes(b.time);
    if (diff !== 0) return diff;
    return a.reminder.medicineName.localeCompare(b.reminder.medicineName);
  });
}

export function getDailyProgress(instances: ScheduledDoseInstance[]): DailyProgressSummary {
  const total = instances.length;
  const taken = instances.filter((i) => i.status === 'taken').length;
  const skipped = instances.filter((i) => i.status === 'skipped').length;
  const remaining = instances.filter((i) => i.status === 'pending').length;
  const completedCount = taken + skipped;
  const percentComplete = total === 0 ? 0 : Math.round((completedCount / total) * 100);

  return {
    total,
    taken,
    skipped,
    remaining,
    completedCount,
    percentComplete,
  };
}

export function getUpcomingScheduleInstances(
  reminders: Reminder[],
  logs: DoseLog[],
  now: Date = new Date(),
  daysAhead: number = 3,
): ScheduledDoseInstance[] {
  const todayKey = toLocalDateKey(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const upcoming: ScheduledDoseInstance[] = [];

  for (let offset = 0; offset <= daysAhead; offset += 1) {
    const dateKey = addDaysToDateKey(todayKey, offset);
    const dayInstances = getScheduledDosesForDate(reminders, logs, dateKey, now);

    for (const inst of dayInstances) {
      if (offset === 0) {
        if (toTimeMinutes(inst.time) > nowMinutes && inst.status === 'pending') {
          upcoming.push(inst);
        }
      } else if (inst.status === 'pending') {
        upcoming.push(inst);
      }
    }
  }

  return upcoming.slice(0, 6);
}

export function findDueAlerts(
  reminders: Reminder[],
  logs: DoseLog[],
  dismissedOrSnoozedUntil: Record<string, number>,
  now: Date = new Date(),
): DueAlertItem[] {
  const todayKey = toLocalDateKey(now);
  const todayInstances = getScheduledDosesForDate(reminders, logs, todayKey, now);
  const currentTs = now.getTime();

  return todayInstances
    .filter((inst) => {
      if (!inst.isDueNow) return false;
      const snoozeUntil = dismissedOrSnoozedUntil[inst.key];
      if (snoozeUntil && currentTs < snoozeUntil) return false;
      return true;
    })
    .map((inst) => ({
      key: inst.key,
      reminderId: inst.reminder.id,
      medicineName: inst.reminder.medicineName,
      dose: inst.reminder.dose,
      time: inst.time,
      date: inst.date,
      notes: inst.reminder.notes,
    }));
}
