export type ScheduleFrequency = 'daily' | 'weekly' | 'once';

/** 0 = Sunday, 1 = Monday, ..., 6 = Saturday */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type DoseActionStatus = 'pending' | 'taken' | 'skipped';

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  /** Prototype-only demo password stored locally in browser storage. Never used for real security. */
  password: string;
  createdAt: string;
}

export interface Reminder {
  id: string;
  userId: string;
  medicineName: string;
  dose: string;
  frequency: ScheduleFrequency;
  daysOfWeek: Weekday[];
  /** 24-hour HH:mm strings, e.g. ['08:00', '20:00'] */
  times: string[];
  /** YYYY-MM-DD */
  startDate: string;
  /** YYYY-MM-DD or empty string for ongoing */
  endDate: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReminderFormValues {
  medicineName: string;
  dose: string;
  frequency: ScheduleFrequency;
  daysOfWeek: Weekday[];
  times: string[];
  startDate: string;
  endDate: string;
  notes: string;
}

export interface DoseLog {
  key: string;
  userId: string;
  reminderId: string;
  date: string;
  time: string;
  status: DoseActionStatus;
  updatedAt: string;
}

export interface ScheduledDoseInstance {
  key: string;
  reminder: Reminder;
  date: string;
  time: string;
  status: DoseActionStatus;
  /** Within the active reminder notification window (scheduled time <= now <= scheduled + 30m) */
  isDueNow: boolean;
  /** Scheduled later today after the current time */
  isUpcomingToday: boolean;
  /** Scheduled earlier today before the active due window */
  isEarlierToday: boolean;
}

export interface DueAlertItem {
  key: string;
  reminderId: string;
  medicineName: string;
  dose: string;
  time: string;
  date: string;
  notes: string;
  isSimulated?: boolean;
}
