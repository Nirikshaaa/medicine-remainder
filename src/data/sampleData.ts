import { DemoUser, DoseLog, Reminder } from '../types';
import { addDaysToDateKey, toLocalDateKey } from '../utils/dateUtils';

export const DEMO_ACCOUNTS: DemoUser[] = [
  {
    id: 'demo-maya',
    name: 'Maya Lin',
    email: 'maya@example.com',
    password: 'calm-demo-password',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'demo-jordan',
    name: 'Jordan Rivera',
    email: 'jordan@example.com',
    password: 'calm-demo-password',
    createdAt: '2026-01-12T10:30:00.000Z',
  },
];

export function buildInitialSampleReminders(referenceDate: Date = new Date()): Reminder[] {
  const today = toLocalDateKey(referenceDate);
  const startPast = addDaysToDateKey(today, -7);
  const nextMonth = addDaysToDateKey(today, 30);
  const tomorrow = addDaysToDateKey(today, 1);

  return [
    {
      id: 'sample-rem-1',
      userId: 'demo-maya',
      medicineName: 'Sample Morning Supplement A',
      dose: '1 tablet (fictional sample)',
      frequency: 'daily',
      daysOfWeek: [],
      times: ['08:00'],
      startDate: startPast,
      endDate: '',
      notes: 'Fictional demo entry — follow your own clinician’s or pharmacist’s instructions.',
      createdAt: '2026-01-10T09:05:00.000Z',
      updatedAt: '2026-01-10T09:05:00.000Z',
    },
    {
      id: 'sample-rem-2',
      userId: 'demo-maya',
      medicineName: 'Sample Midday Tablet B',
      dose: '1 capsule (fictional sample)',
      frequency: 'daily',
      daysOfWeek: [],
      times: ['13:00'],
      startDate: startPast,
      endDate: nextMonth,
      notes: 'Take with a glass of water after lunch (sample note).',
      createdAt: '2026-01-10T09:10:00.000Z',
      updatedAt: '2026-01-10T09:10:00.000Z',
    },
    {
      id: 'sample-rem-3',
      userId: 'demo-maya',
      medicineName: 'Sample Evening Capsule C',
      dose: '2 capsules (fictional sample)',
      frequency: 'daily',
      daysOfWeek: [],
      times: ['20:30'],
      startDate: startPast,
      endDate: '',
      notes: 'Evening routine reminder (fictional sample).',
      createdAt: '2026-01-10T09:12:00.000Z',
      updatedAt: '2026-01-10T09:12:00.000Z',
    },
    {
      id: 'sample-rem-4',
      userId: 'demo-maya',
      medicineName: 'Sample Weekly Care Drops D',
      dose: '1 drop per eye (fictional sample)',
      frequency: 'weekly',
      daysOfWeek: [0, 3, 6],
      times: ['09:30'],
      startDate: startPast,
      endDate: nextMonth,
      notes: 'Scheduled for Sunday, Wednesday, and Saturday.',
      createdAt: '2026-01-11T11:00:00.000Z',
      updatedAt: '2026-01-11T11:00:00.000Z',
    },
    {
      id: 'sample-rem-5',
      userId: 'demo-maya',
      medicineName: 'Sample Tomorrow Refill Check E',
      dose: '1 dose (fictional sample)',
      frequency: 'once',
      daysOfWeek: [],
      times: ['10:00'],
      startDate: tomorrow,
      endDate: tomorrow,
      notes: 'One-time upcoming sample reminder.',
      createdAt: '2026-01-11T11:15:00.000Z',
      updatedAt: '2026-01-11T11:15:00.000Z',
    },
  ];
}

export function buildInitialSampleLogs(referenceDate: Date = new Date()): DoseLog[] {
  const today = toLocalDateKey(referenceDate);
  return [
    {
      key: `sample-rem-1__${today}__08:00`,
      userId: 'demo-maya',
      reminderId: 'sample-rem-1',
      date: today,
      time: '08:00',
      status: 'taken',
      updatedAt: new Date().toISOString(),
    },
  ];
}
