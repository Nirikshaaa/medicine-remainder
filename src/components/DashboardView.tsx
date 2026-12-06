import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bell,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  Leaf,
  LogOut,
  Pill,
  Plus,
  RotateCcw,
  SkipForward,
  Sparkles,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { getServiceWorkerRegistration, sendSystemNotification } from '../utils/browserNotifications';
import {
  createUserReminder,
  deleteUserReminder,
  getUserLogs,
  getUserReminders,
  resetAllDemoData,
  setDoseStatus,
  updateUserReminder,
} from '../services/storageService';
import {
  DemoUser,
  DoseActionStatus,
  DoseLog,
  DueAlertItem,
  Reminder,
  ReminderFormValues,
} from '../types';
import {
  formatDateFriendly,
  formatScheduleSummary,
  formatTimeDisplay,
  getGreetingForHour,
  toLocalDateKey,
} from '../utils/dateUtils';
import {
  findDueAlerts,
  getDailyProgress,
  getScheduledDosesForDate,
  getUpcomingScheduleInstances,
} from '../utils/scheduleUtils';
import { BrandLeafMark, EmptyScheduleIllustration } from './BotanicalIllustrations';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import { DueNotificationBanner } from './DueNotificationBanner';
import { BrowserPermissionState, NotificationSettingsCard } from './NotificationSettingsCard';
import { ReminderFormModal } from './ReminderFormModal';
import { SafetyNotice } from './SafetyNotice';
import './DashboardView.css';

interface DashboardViewProps {
  user: DemoUser;
  onSignOut: () => void;
}

interface StatusBanner {
  type: 'success' | 'error' | 'info';
  message: string;
}

function readNotificationPermission(): BrowserPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return window.Notification.permission;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ user, onSignOut }) => {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [logs, setLogs] = useState<DoseLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [now, setNow] = useState<Date>(() => new Date());

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [deletingReminder, setDeletingReminder] = useState<Reminder | null>(null);

  const [banner, setBanner] = useState<StatusBanner | null>(null);
  const [snoozedUntil, setSnoozedUntil] = useState<Record<string, number>>({});
  const [simulatedAlert, setSimulatedAlert] = useState<DueAlertItem | null>(null);
  const [notifPermission, setNotifPermission] = useState<BrowserPermissionState>(
    readNotificationPermission,
  );
  const [sentBrowserNotifKeys, setSentBrowserNotifKeys] = useState<Record<string, boolean>>({});
  const [isNotifTrayOpen, setIsNotifTrayOpen] = useState(false);

  const loadAccountData = useCallback(() => {
    setIsLoading(true);
    try {
      const userReminders = getUserReminders(user.id);
      const userLogs = getUserLogs(user.id);
      setReminders(userReminders);
      setLogs(userLogs);
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to load your local reminders.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadAccountData();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [loadAccountData]);

  // Check clock every second and update immediately when the minute rolls over or a snooze expires
  useEffect(() => {
    const interval = window.setInterval(() => {
      const current = new Date();
      setNow((prev) => {
        const minuteChanged =
          current.getMinutes() !== prev.getMinutes() ||
          current.getHours() !== prev.getHours() ||
          current.getDate() !== prev.getDate();

        const snoozeExpired = Object.values(snoozedUntil).some(
          (untilTs) => prev.getTime() < untilTs && current.getTime() >= untilTs,
        );

        return minuteChanged || snoozeExpired ? current : prev;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [snoozedUntil]);

  const todayKey = toLocalDateKey(now);
  const todayFormatted = now.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  const greeting = getGreetingForHour(now.getHours());

  const todayDoses = useMemo(
    () => getScheduledDosesForDate(reminders, logs, todayKey, now),
    [reminders, logs, todayKey, now],
  );

  const dailyProgress = useMemo(() => getDailyProgress(todayDoses), [todayDoses]);

  const upcomingDoses = useMemo(
    () => getUpcomingScheduleInstances(reminders, logs, now, 3),
    [reminders, logs, now],
  );

  const activeDueAlerts = useMemo(() => {
    const live = findDueAlerts(reminders, logs, snoozedUntil, now);
    return simulatedAlert ? [simulatedAlert, ...live] : live;
  }, [reminders, logs, snoozedUntil, now, simulatedAlert]);

  // Update browser tab title when a reminder pop-up is active
  useEffect(() => {
    if (activeDueAlerts.length > 0) {
      document.title = `(${activeDueAlerts.length} due) MeadowCare`;
    } else {
      document.title = 'MeadowCare — Calm Medicine Reminder Prototype';
    }
    return () => {
      document.title = 'MeadowCare — Calm Medicine Reminder Prototype';
    };
  }, [activeDueAlerts.length]);

  // Register lightweight service worker so system notification bar alerts work reliably
  useEffect(() => {
    if (notifPermission === 'granted') {
      void getServiceWorkerRegistration();
    }
  }, [notifPermission]);

  // Fire system/browser notification bar alert when permission is granted
  useEffect(() => {
    if (notifPermission !== 'granted') return;

    for (const alert of activeDueAlerts) {
      if (sentBrowserNotifKeys[alert.key]) continue;
      setSentBrowserNotifKeys((prev) => ({ ...prev, [alert.key]: true }));
      void sendSystemNotification(`Time for medicine: ${alert.medicineName}`, {
        body: `${alert.dose} scheduled for ${formatTimeDisplay(alert.time)}.`,
        tag: alert.key,
        requireInteraction: true,
      });
    }
  }, [activeDueAlerts, notifPermission, sentBrowserNotifKeys]);

  const handleDoseStatusChange = (
    reminderId: string,
    date: string,
    time: string,
    status: DoseActionStatus,
    medicineName: string,
  ) => {
    try {
      const updatedLogs = setDoseStatus(user.id, reminderId, date, time, status);
      setLogs(updatedLogs);

      if (status === 'taken') {
        setBanner({ type: 'success', message: `Marked "${medicineName}" as taken.` });
      } else if (status === 'skipped') {
        setBanner({ type: 'info', message: `Marked "${medicineName}" as skipped for today.` });
      } else {
        setBanner({ type: 'info', message: `Reset "${medicineName}" back to pending.` });
      }
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Could not update dose status.',
      });
    }
  };

  const handleSaveReminder = (values: ReminderFormValues) => {
    try {
      if (editingReminder) {
        const updated = updateUserReminder(user.id, editingReminder.id, values);
        setReminders((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
        setBanner({
          type: 'success',
          message: `Updated "${updated.medicineName}" in your schedule.`,
        });
      } else {
        const created = createUserReminder(user.id, values);
        setReminders((prev) => [...prev, created]);
        setBanner({
          type: 'success',
          message: `Added "${created.medicineName}" to your schedule.`,
        });
      }
      setNow(new Date());
      setIsFormOpen(false);
      setEditingReminder(null);
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to save reminder.',
      });
    }
  };

  const handleConfirmDelete = (reminder: Reminder) => {
    try {
      deleteUserReminder(user.id, reminder.id);
      setReminders((prev) => prev.filter((r) => r.id !== reminder.id));
      setLogs((prev) => prev.filter((l) => l.reminderId !== reminder.id));
      setDeletingReminder(null);
      setBanner({
        type: 'success',
        message: `Deleted "${reminder.medicineName}" from your schedule.`,
      });
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Could not delete reminder.',
      });
    }
  };

  const handleRequestNotificationPermission = async (): Promise<BrowserPermissionState> => {
    if (!('Notification' in window)) {
      setNotifPermission('unsupported');
      return 'unsupported';
    }
    try {
      const result = await window.Notification.requestPermission();
      setNotifPermission(result);
      if (result === 'granted') {
        await getServiceWorkerRegistration();
        setBanner({
          type: 'success',
          message: 'Notification bar alerts enabled while this website is open.',
        });
      } else if (result === 'denied') {
        setBanner({
          type: 'info',
          message:
            'Browser notifications were blocked. In-app pop-ups will still appear while this page is open.',
        });
      }
      return result;
    } catch {
      setBanner({
        type: 'error',
        message: 'Could not request browser notification permission.',
      });
      return notifPermission;
    }
  };

  const handleTestSystemNotificationBar = async () => {
    let permissionState = notifPermission;
    if (permissionState === 'default') {
      permissionState = await handleRequestNotificationPermission();
    }

    if (permissionState !== 'granted') {
      return;
    }

    const first = reminders[0];
    const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes(),
    ).padStart(2, '0')}`;
    const sampleName = first ? first.medicineName : 'Sample Morning Supplement';
    const sampleDose = first ? first.dose : '1 tablet (fictional sample)';
    const sampleTime = first?.times[0] ?? currentHHMM;

    const result = await sendSystemNotification(`Medicine reminder: ${sampleName}`, {
      body: `${sampleDose} scheduled for ${formatTimeDisplay(sampleTime)}.`,
      tag: `test-bar-${Date.now()}`,
      requireInteraction: true,
    });

    if (result.sent) {
      setBanner({
        type: 'success',
        message:
          'Sent a test notification to your browser/device notification bar. (Check your system tray if Do Not Disturb is active.)',
      });
    } else {
      setBanner({
        type: 'error',
        message:
          'Could not display a system notification bar alert in this browser context. In-app pop-ups remain active.',
      });
    }
  };

  const handlePreviewInAppAlert = () => {
    const first = reminders[0];
    const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes(),
    ).padStart(2, '0')}`;
    setSimulatedAlert({
      key: `sim-${Date.now()}`,
      reminderId: first?.id ?? 'sample-preview',
      medicineName: first ? first.medicineName : 'Sample Morning Supplement',
      dose: first ? first.dose : '1 tablet (fictional sample)',
      time: first?.times[0] ?? currentHHMM,
      date: todayKey,
      notes:
        first?.notes ||
        'This previews how an in-app due reminder looks while the website is open.',
      isSimulated: true,
    });
  };

  const handleAlertTaken = (alert: DueAlertItem) => {
    if (alert.isSimulated) {
      setSimulatedAlert(null);
      setBanner({
        type: 'success',
        message: `Sample preview marked as taken (${alert.medicineName}).`,
      });
      return;
    }
    handleDoseStatusChange(alert.reminderId, alert.date, alert.time, 'taken', alert.medicineName);
  };

  const handleAlertSkip = (alert: DueAlertItem) => {
    if (alert.isSimulated) {
      setSimulatedAlert(null);
      setBanner({
        type: 'info',
        message: `Sample preview marked as skipped (${alert.medicineName}).`,
      });
      return;
    }
    handleDoseStatusChange(alert.reminderId, alert.date, alert.time, 'skipped', alert.medicineName);
  };

  const handleAlertSnooze = (alert: DueAlertItem) => {
    setSnoozedUntil((prev) => ({
      ...prev,
      [alert.key]: Date.now() + 10 * 60 * 1000,
    }));
    setBanner({
      type: 'info',
      message: `Snoozed "${alert.medicineName}" reminder for 10 minutes.`,
    });
  };

  const handleAlertDismiss = (alert: DueAlertItem) => {
    if (alert.isSimulated) {
      setSimulatedAlert(null);
      return;
    }
    setSnoozedUntil((prev) => ({
      ...prev,
      [alert.key]: Date.now() + 60 * 60 * 1000,
    }));
  };

  const handleResetDemo = () => {
    resetAllDemoData();
    onSignOut();
  };

  return (
    <div className="dash-page">
      {/* Top Bar */}
      <header className="dash-header">
        <div className="container dash-header-inner">
          <div className="dash-brand">
            <BrandLeafMark size={34} />
            <div>
              <div className="dash-brand-title">MeadowCare</div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                Private prototype dashboard
              </div>
            </div>
            <span className="badge badge-lavender">
              <Sparkles size={12} aria-hidden="true" />
              <span>Demo Mode</span>
            </span>
          </div>

          <div className="dash-header-actions">
            <span className="badge badge-sage">
              <UserCheck size={13} aria-hidden="true" />
              <span>{user.name}</span>
            </span>

            <div className="notif-bell-wrap">
              <button
                type="button"
                className="btn btn-lavender btn-sm"
                aria-expanded={isNotifTrayOpen}
                aria-haspopup="true"
                onClick={() => setIsNotifTrayOpen((prev) => !prev)}
              >
                <Bell size={15} aria-hidden="true" />
                <span>Notifications</span>
                {activeDueAlerts.length > 0 && (
                  <span className="notif-count-dot">{activeDueAlerts.length}</span>
                )}
              </button>

              {isNotifTrayOpen && (
                <div className="notif-tray" role="region" aria-label="Notification center">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: '0.94rem', color: 'var(--sage-900)' }}>
                      Notifications
                    </strong>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ minHeight: 28, padding: '0.15rem 0.5rem' }}
                      onClick={() => setIsNotifTrayOpen(false)}
                    >
                      <X size={14} aria-hidden="true" />
                      <span>Close</span>
                    </button>
                  </div>

                  {activeDueAlerts.length === 0 ? (
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      No medicines are due right now.
                      {upcomingDoses[0]
                        ? ` Next up: ${upcomingDoses[0].reminder.medicineName} at ${formatTimeDisplay(upcomingDoses[0].time)}.`
                        : ''}
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {activeDueAlerts.map((alert) => (
                        <div
                          key={alert.key}
                          style={{
                            padding: '0.6rem 0.75rem',
                            borderRadius: 'var(--radius-sm)',
                            backgroundColor: 'var(--lavender-50)',
                            border: '1px solid var(--lavender-200)',
                            fontSize: '0.85rem',
                          }}
                        >
                          <strong>{alert.medicineName}</strong> ({alert.dose}) —{' '}
                          {formatTimeDisplay(alert.time)}
                        </div>
                      ))}
                    </div>
                  )}

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    {notifPermission !== 'unsupported' && notifPermission !== 'denied' && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          setIsNotifTrayOpen(false);
                          void handleTestSystemNotificationBar();
                        }}
                      >
                        <Bell size={14} aria-hidden="true" />
                        <span>Send to notification bar</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setIsNotifTrayOpen(false);
                        handlePreviewInAppAlert();
                      }}
                    >
                      <span>Preview pop-up</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setEditingReminder(null);
                setIsFormOpen(true);
              }}
            >
              <Plus size={16} aria-hidden="true" />
              <span>Add reminder</span>
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onSignOut}>
              <LogOut size={15} aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="container dash-main">
        {/* Status Toast / Feedback Banner */}
        {banner && (
          <div
            className={`alert ${
              banner.type === 'success'
                ? 'alert-success'
                : banner.type === 'error'
                  ? 'alert-error'
                  : 'alert-info'
            }`}
            role="status"
            style={{ justifyContent: 'space-between', alignItems: 'center' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              {banner.type === 'success' ? (
                <CheckCircle2 size={18} aria-hidden="true" />
              ) : (
                <AlertCircle size={18} aria-hidden="true" />
              )}
              <span>{banner.message}</span>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setBanner(null)}
              aria-label="Dismiss status message"
              style={{ minHeight: 30, padding: '0.2rem 0.5rem' }}
            >
              <X size={14} aria-hidden="true" />
              <span>Close</span>
            </button>
          </div>
        )}

        {/* Due In-App Notification Banner */}
        <DueNotificationBanner
          alerts={activeDueAlerts}
          permission={notifPermission}
          onEnableSystemBar={() => {
            void handleRequestNotificationPermission();
          }}
          onMarkTaken={handleAlertTaken}
          onSkip={handleAlertSkip}
          onSnooze={handleAlertSnooze}
          onDismiss={handleAlertDismiss}
        />

        {/* Greeting & Daily Progress Summary */}
        <section className="card hero-summary-card" aria-labelledby="greeting-heading">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--sage-700)', fontSize: '0.88rem', fontWeight: 600 }}>
              <Leaf size={16} aria-hidden="true" />
              <span>{todayFormatted}</span>
            </div>
            <h1 id="greeting-heading" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.1rem)' }}>
              {greeting}, {user.name}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: 520 }}>
              Here is your personal schedule for today. Follow your clinician’s or pharmacist’s
              instructions for every dose.
            </p>
          </div>

          <div className="progress-box" aria-label="Today's progress summary">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem' }}>
              <span style={{ fontWeight: 700, color: 'var(--sage-900)', fontSize: '0.96rem' }}>
                Today’s progress
              </span>
              <span style={{ fontWeight: 700, color: 'var(--sage-700)', fontSize: '0.92rem' }}>
                {dailyProgress.total === 0
                  ? 'No doses today'
                  : `${dailyProgress.completedCount} of ${dailyProgress.total} logged (${dailyProgress.percentComplete}%)`}
              </span>
            </div>

            <div
              className="progress-track"
              role="progressbar"
              aria-label="Daily medicine schedule progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={dailyProgress.percentComplete}
            >
              <div
                className="progress-fill"
                style={{ width: `${dailyProgress.percentComplete}%` }}
              />
            </div>

            <div className="progress-stats-row">
              <span className="badge badge-success">
                <Check size={13} aria-hidden="true" />
                <span>Taken: {dailyProgress.taken}</span>
              </span>
              <span className="badge badge-lavender">
                <SkipForward size={13} aria-hidden="true" />
                <span>Skipped: {dailyProgress.skipped}</span>
              </span>
              <span className="badge badge-cream">
                <Clock size={13} aria-hidden="true" />
                <span>Remaining: {dailyProgress.remaining}</span>
              </span>
            </div>
          </div>
        </section>

        {/* Loading State */}
        {isLoading ? (
          <section className="card section-card" aria-label="Loading your reminders">
            <div className="skeleton" style={{ height: 26, width: '40%' }} />
            <div className="skeleton" style={{ height: 76, width: '100%' }} />
            <div className="skeleton" style={{ height: 76, width: '100%' }} />
          </section>
        ) : (
          /* Active Dashboard Grid (also keeps notifications visible in empty state) */
          <div className="dash-grid">
            {/* Main Column */}
            <div className="dash-column">
              {reminders.length === 0 ? (
                <section className="card empty-state-card" aria-labelledby="empty-state-heading">
                  <EmptyScheduleIllustration />
                  <h2 id="empty-state-heading" style={{ fontSize: '1.45rem' }}>
                    No medicine reminders yet
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', maxWidth: 460 }}>
                    Your personal schedule is currently empty. Add your first reminder with its
                    name, dose, and schedule time to start organizing your day.
                  </p>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '0.65rem',
                      justifyContent: 'center',
                    }}
                  >
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        setEditingReminder(null);
                        setIsFormOpen(true);
                      }}
                    >
                      <Plus size={17} aria-hidden="true" />
                      <span>Add your first reminder</span>
                    </button>
                  </div>
                </section>
              ) : (
                <>
                  {/* Today's Scheduled Medicines */}
                  <section className="card section-card" aria-labelledby="today-heading">
                <div className="section-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                    <Pill size={20} color="var(--sage-700)" aria-hidden="true" />
                    <h2 id="today-heading" style={{ fontSize: '1.25rem' }}>
                      Today’s scheduled medicines
                    </h2>
                  </div>
                  <span className="badge badge-sage">{todayDoses.length} scheduled</span>
                </div>

                {todayDoses.length === 0 ? (
                  <div className="alert alert-info">
                    <CalendarClock className="alert-icon" size={18} aria-hidden="true" />
                    <span>
                      Nothing is scheduled for today based on your active reminders. Check your
                      upcoming list or add a new reminder.
                    </span>
                  </div>
                ) : (
                  <div className="dose-list">
                    {todayDoses.map((dose) => {
                      const rowClass =
                        dose.status === 'taken'
                          ? 'dose-item dose-item-taken'
                          : dose.status === 'skipped'
                            ? 'dose-item dose-item-skipped'
                            : dose.isDueNow
                              ? 'dose-item dose-item-due'
                              : 'dose-item';

                      return (
                        <article key={dose.key} className={rowClass}>
                          <div className="dose-meta">
                            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
                              <span className="dose-time-pill">
                                <Clock size={14} aria-hidden="true" />
                                <span>{formatTimeDisplay(dose.time)}</span>
                              </span>
                              {dose.status === 'taken' && (
                                <span className="badge badge-success">
                                  <Check size={12} aria-hidden="true" />
                                  <span>Taken</span>
                                </span>
                              )}
                              {dose.status === 'skipped' && (
                                <span className="badge badge-lavender">
                                  <SkipForward size={12} aria-hidden="true" />
                                  <span>Skipped</span>
                                </span>
                              )}
                              {dose.status === 'pending' && dose.isDueNow && (
                                <span className="badge badge-lavender">Due now</span>
                              )}
                              {dose.status === 'pending' && !dose.isDueNow && (
                                <span className="badge badge-cream">
                                  {dose.isUpcomingToday ? 'Upcoming' : 'Pending'}
                                </span>
                              )}
                            </div>

                            <h3 style={{ fontSize: '1.08rem', fontFamily: 'var(--font-sans)' }}>
                              {dose.reminder.medicineName}
                            </h3>
                            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                              Dose: {dose.reminder.dose}
                            </div>
                            {dose.reminder.notes && (
                              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                                {dose.reminder.notes}
                              </p>
                            )}
                          </div>

                          <div className="dose-actions">
                            {dose.status !== 'taken' && (
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() =>
                                  handleDoseStatusChange(
                                    dose.reminder.id,
                                    dose.date,
                                    dose.time,
                                    'taken',
                                    dose.reminder.medicineName,
                                  )
                                }
                              >
                                <Check size={15} aria-hidden="true" />
                                <span>Mark taken</span>
                              </button>
                            )}
                            {dose.status !== 'skipped' && (
                              <button
                                type="button"
                                className="btn btn-lavender btn-sm"
                                onClick={() =>
                                  handleDoseStatusChange(
                                    dose.reminder.id,
                                    dose.date,
                                    dose.time,
                                    'skipped',
                                    dose.reminder.medicineName,
                                  )
                                }
                              >
                                <SkipForward size={15} aria-hidden="true" />
                                <span>Skip</span>
                              </button>
                            )}
                            {dose.status !== 'pending' && (
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() =>
                                  handleDoseStatusChange(
                                    dose.reminder.id,
                                    dose.date,
                                    dose.time,
                                    'pending',
                                    dose.reminder.medicineName,
                                  )
                                }
                              >
                                <RotateCcw size={14} aria-hidden="true" />
                                <span>Undo</span>
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* All Saved Reminders (Edit / Delete Management) */}
              <section className="card section-card" aria-labelledby="all-reminders-heading">
                <div className="section-header">
                  <div>
                    <h2 id="all-reminders-heading" style={{ fontSize: '1.2rem' }}>
                      Your saved reminders
                    </h2>
                    <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                      Edit schedules, update notes, or remove reminders you no longer need.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setEditingReminder(null);
                      setIsFormOpen(true);
                    }}
                  >
                    <Plus size={15} aria-hidden="true" />
                    <span>New reminder</span>
                  </button>
                </div>

                <div className="dose-list">
                  {reminders.map((rem) => (
                    <article key={rem.id} className="schedule-row">
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1, minWidth: 210 }}>
                        <h3 style={{ fontSize: '1.05rem', fontFamily: 'var(--font-sans)' }}>
                          {rem.medicineName}
                        </h3>
                        <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                          {rem.dose} • {formatScheduleSummary(rem)}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          Starts {formatDateFriendly(rem.startDate)}
                          {rem.endDate && rem.frequency !== 'once'
                            ? ` • Ends ${formatDateFriendly(rem.endDate)}`
                            : rem.frequency !== 'once'
                              ? ' • Ongoing'
                              : ''}
                        </div>
                        {rem.notes && (
                          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                            Note: {rem.notes}
                          </p>
                        )}
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            setEditingReminder(rem);
                            setIsFormOpen(true);
                          }}
                        >
                          <Edit3 size={14} aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-soft btn-sm"
                          onClick={() => setDeletingReminder(rem)}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
                </>
              )}
            </div>

            {/* Side Column */}
            <div className="dash-column">
              {/* Upcoming Reminders */}
              <section className="card section-card" aria-labelledby="upcoming-heading">
                <div className="section-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <CalendarClock size={19} color="var(--sage-700)" aria-hidden="true" />
                    <h2 id="upcoming-heading" style={{ fontSize: '1.15rem' }}>
                      Upcoming reminders
                    </h2>
                  </div>
                </div>

                {upcomingDoses.length === 0 ? (
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    All scheduled doses for the next few days are already logged or none are
                    scheduled.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    {upcomingDoses.map((item) => (
                      <div key={item.key} className="upcoming-item">
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                          <span style={{ fontWeight: 600, fontSize: '0.94rem', color: 'var(--sage-900)' }}>
                            {item.reminder.medicineName}
                          </span>
                          <span style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                            {item.reminder.dose}
                          </span>
                        </div>
                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--sage-700)' }}>
                            {formatTimeDisplay(item.time)}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {item.date === todayKey ? 'Today' : formatDateFriendly(item.date)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Notification Settings & Disclosure */}
              <NotificationSettingsCard
                permission={notifPermission}
                onRequestPermission={() => {
                  void handleRequestNotificationPermission();
                }}
                onPreviewInAppAlert={handlePreviewInAppAlert}
                onTestSystemNotificationBar={() => {
                  void handleTestSystemNotificationBar();
                }}
                hasReminders={reminders.length > 0}
              />
            </div>
          </div>
        )}

        {/* Safety, Medical Disclaimer & Privacy Footer */}
        <SafetyNotice />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', padding: '0.25rem 0.25rem' }}>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Signed in locally as <strong>{user.email}</strong>. Other demo accounts on this device
            cannot view your reminders.
          </p>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleResetDemo}>
            <RotateCcw size={14} aria-hidden="true" />
            <span>Reset sample demo data</span>
          </button>
        </div>
      </main>

      {/* Add / Edit Modal */}
      <ReminderFormModal
        isOpen={isFormOpen}
        editingReminder={editingReminder}
        onClose={() => {
          setIsFormOpen(false);
          setEditingReminder(null);
        }}
        onSave={handleSaveReminder}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        reminder={deletingReminder}
        onCancel={() => setDeletingReminder(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};
