import { describe, expect, it } from 'vitest';
import { Reminder } from '../types';
import { findDueAlerts, getDailyProgress, getScheduledDosesForDate } from './scheduleUtils';

const baseReminder: Reminder = {
  id: 'rem-1',
  userId: 'user-1',
  medicineName: 'Sample Supplement',
  dose: '1 tablet',
  frequency: 'daily',
  daysOfWeek: [],
  times: ['08:00', '20:00'],
  startDate: '2026-12-01',
  endDate: '2026-12-31',
  notes: 'With water',
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
};

describe('scheduleUtils', () => {
  it('computes scheduled doses and daily progress accurately', () => {
    const now = new Date(2026, 11, 6, 10, 0, 0);
    const logs = [
      {
        key: 'rem-1__2026-12-06__08:00',
        userId: 'user-1',
        reminderId: 'rem-1',
        date: '2026-12-06',
        time: '08:00',
        status: 'taken' as const,
        updatedAt: '2026-12-06T08:05:00.000Z',
      },
    ];

    const doses = getScheduledDosesForDate([baseReminder], logs, '2026-12-06', now);
    expect(doses).toHaveLength(2);
    expect(doses[0].status).toBe('taken');
    expect(doses[1].status).toBe('pending');
    expect(doses[1].isUpcomingToday).toBe(true);

    const progress = getDailyProgress(doses);
    expect(progress).toEqual({
      total: 2,
      taken: 1,
      skipped: 0,
      remaining: 1,
      completedCount: 1,
      percentComplete: 50,
    });
  });

  it('triggers due alerts within the 30-minute window unless snoozed', () => {
    const now = new Date(2026, 11, 6, 8, 10, 0);
    const alerts = findDueAlerts([baseReminder], [], {}, now);
    expect(alerts).toHaveLength(1);
    expect(alerts[0].time).toBe('08:00');

    const snoozed = findDueAlerts(
      [baseReminder],
      [],
      { 'rem-1__2026-12-06__08:00': now.getTime() + 60_000 },
      now,
    );
    expect(snoozed).toHaveLength(0);
  });

  it('respects weekly weekday schedules', () => {
    // 2026-12-06 is Sunday (0)
    const weeklyReminder: Reminder = {
      ...baseReminder,
      frequency: 'weekly',
      daysOfWeek: [1, 3], // Monday & Wednesday only
      times: ['09:00'],
    };

    const sundayDoses = getScheduledDosesForDate([weeklyReminder], [], '2026-12-06');
    expect(sundayDoses).toHaveLength(0);

    const mondayDoses = getScheduledDosesForDate([weeklyReminder], [], '2026-12-07');
    expect(mondayDoses).toHaveLength(1);
  });
});
