import { DEMO_ACCOUNTS, buildInitialSampleLogs, buildInitialSampleReminders } from '../data/sampleData';
import { DemoUser, DoseActionStatus, DoseLog, Reminder, ReminderFormValues } from '../types';

const STORAGE_KEYS = {
  users: 'meadowcare.prototype.users.v1',
  sessionUserId: 'meadowcare.prototype.sessionUserId.v1',
  reminders: 'meadowcare.prototype.reminders.v1',
  logs: 'meadowcare.prototype.logs.v1',
  seeded: 'meadowcare.prototype.seeded.v1',
};

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new Error('Could not save changes to your browser storage. Check available storage space.');
  }
}

export function ensureSeededStorage(): void {
  const alreadySeeded = window.localStorage.getItem(STORAGE_KEYS.seeded);
  if (alreadySeeded) return;

  safeWriteJson(STORAGE_KEYS.users, DEMO_ACCOUNTS);
  safeWriteJson(STORAGE_KEYS.reminders, buildInitialSampleReminders());
  safeWriteJson(STORAGE_KEYS.logs, buildInitialSampleLogs());
  window.localStorage.setItem(STORAGE_KEYS.seeded, 'true');
}

export function getUsers(): DemoUser[] {
  ensureSeededStorage();
  return safeReadJson<DemoUser[]>(STORAGE_KEYS.users, DEMO_ACCOUNTS);
}

export function getCurrentSessionUser(): DemoUser | null {
  ensureSeededStorage();
  const userId = window.localStorage.getItem(STORAGE_KEYS.sessionUserId);
  if (!userId) return null;
  const users = getUsers();
  return users.find((u) => u.id === userId) ?? null;
}

export function signInDemoUser(email: string, password: string): DemoUser {
  ensureSeededStorage();
  const normalized = email.trim().toLowerCase();
  const users = getUsers();
  const found = users.find((u) => u.email.toLowerCase() === normalized);
  if (!found || found.password !== password) {
    throw new Error('The email or password did not match any local demo account.');
  }
  window.localStorage.setItem(STORAGE_KEYS.sessionUserId, found.id);
  return found;
}

export function registerDemoUser(name: string, email: string, password: string): DemoUser {
  ensureSeededStorage();
  const normalized = email.trim().toLowerCase();
  const users = getUsers();

  if (users.some((u) => u.email.toLowerCase() === normalized)) {
    throw new Error('A demo account with this email already exists on this browser.');
  }

  const newUser: DemoUser = {
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: name.trim(),
    email: normalized,
    password,
    createdAt: new Date().toISOString(),
  };

  safeWriteJson(STORAGE_KEYS.users, [...users, newUser]);
  window.localStorage.setItem(STORAGE_KEYS.sessionUserId, newUser.id);
  return newUser;
}

export function signOutDemoUser(): void {
  window.localStorage.removeItem(STORAGE_KEYS.sessionUserId);
}

export function simulatePasswordReset(email: string): { found: boolean } {
  ensureSeededStorage();
  const normalized = email.trim().toLowerCase();
  const users = getUsers();
  return {
    found: users.some((u) => u.email.toLowerCase() === normalized),
  };
}

export function getUserReminders(userId: string): Reminder[] {
  ensureSeededStorage();
  const all = safeReadJson<Reminder[]>(STORAGE_KEYS.reminders, []);
  return all.filter((item) => item.userId === userId);
}

export function createUserReminder(userId: string, values: ReminderFormValues): Reminder {
  ensureSeededStorage();
  const all = safeReadJson<Reminder[]>(STORAGE_KEYS.reminders, []);
  const now = new Date().toISOString();
  const reminder: Reminder = {
    id: `rem-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    userId,
    medicineName: values.medicineName.trim(),
    dose: values.dose.trim(),
    frequency: values.frequency,
    daysOfWeek: values.frequency === 'weekly' ? [...values.daysOfWeek] : [],
    times: [...new Set(values.times)].sort(),
    startDate: values.startDate,
    endDate: values.endDate,
    notes: values.notes.trim(),
    createdAt: now,
    updatedAt: now,
  };
  safeWriteJson(STORAGE_KEYS.reminders, [...all, reminder]);
  return reminder;
}

export function updateUserReminder(
  userId: string,
  reminderId: string,
  values: ReminderFormValues,
): Reminder {
  ensureSeededStorage();
  const all = safeReadJson<Reminder[]>(STORAGE_KEYS.reminders, []);
  const index = all.findIndex((item) => item.id === reminderId && item.userId === userId);
  if (index === -1) {
    throw new Error('Could not find that reminder in your account.');
  }

  const updated: Reminder = {
    ...all[index],
    medicineName: values.medicineName.trim(),
    dose: values.dose.trim(),
    frequency: values.frequency,
    daysOfWeek: values.frequency === 'weekly' ? [...values.daysOfWeek] : [],
    times: [...new Set(values.times)].sort(),
    startDate: values.startDate,
    endDate: values.endDate,
    notes: values.notes.trim(),
    updatedAt: new Date().toISOString(),
  };

  const next = [...all];
  next[index] = updated;
  safeWriteJson(STORAGE_KEYS.reminders, next);
  return updated;
}

export function deleteUserReminder(userId: string, reminderId: string): void {
  ensureSeededStorage();
  const all = safeReadJson<Reminder[]>(STORAGE_KEYS.reminders, []);
  const next = all.filter((item) => !(item.id === reminderId && item.userId === userId));
  safeWriteJson(STORAGE_KEYS.reminders, next);

  const logs = safeReadJson<DoseLog[]>(STORAGE_KEYS.logs, []);
  const nextLogs = logs.filter((log) => !(log.reminderId === reminderId && log.userId === userId));
  safeWriteJson(STORAGE_KEYS.logs, nextLogs);
}

export function getUserLogs(userId: string): DoseLog[] {
  ensureSeededStorage();
  const all = safeReadJson<DoseLog[]>(STORAGE_KEYS.logs, []);
  return all.filter((log) => log.userId === userId);
}

export function setDoseStatus(
  userId: string,
  reminderId: string,
  date: string,
  time: string,
  status: DoseActionStatus,
): DoseLog[] {
  ensureSeededStorage();
  const all = safeReadJson<DoseLog[]>(STORAGE_KEYS.logs, []);
  const key = `${reminderId}__${date}__${time}`;
  const filtered = all.filter((log) => !(log.key === key && log.userId === userId));

  if (status !== 'pending') {
    filtered.push({
      key,
      userId,
      reminderId,
      date,
      time,
      status,
      updatedAt: new Date().toISOString(),
    });
  }

  safeWriteJson(STORAGE_KEYS.logs, filtered);
  return filtered.filter((log) => log.userId === userId);
}

export function resetAllDemoData(): void {
  window.localStorage.removeItem(STORAGE_KEYS.users);
  window.localStorage.removeItem(STORAGE_KEYS.sessionUserId);
  window.localStorage.removeItem(STORAGE_KEYS.reminders);
  window.localStorage.removeItem(STORAGE_KEYS.logs);
  window.localStorage.removeItem(STORAGE_KEYS.seeded);
  ensureSeededStorage();
}
