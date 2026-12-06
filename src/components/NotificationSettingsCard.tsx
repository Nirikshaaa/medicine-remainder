import React from 'react';
import { Bell, BellOff, BellRing, CheckCircle2, Info } from 'lucide-react';

export type BrowserPermissionState = NotificationPermission | 'unsupported';

interface NotificationSettingsCardProps {
  permission: BrowserPermissionState;
  onRequestPermission: () => void;
  onPreviewInAppAlert: () => void;
  onTestSystemNotificationBar: () => void;
  hasReminders: boolean;
}

export const NotificationSettingsCard: React.FC<NotificationSettingsCardProps> = ({
  permission,
  onRequestPermission,
  onPreviewInAppAlert,
  onTestSystemNotificationBar,
  hasReminders,
}) => {
  return (
    <section
      className="card"
      aria-labelledby="notification-settings-heading"
      style={{
        padding: '1.25rem 1.35rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.9rem',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <Bell size={19} color="var(--lavender-700)" aria-hidden="true" />
          <h2 id="notification-settings-heading" style={{ fontSize: '1.1rem' }}>
            Notification Bar &amp; Alerts
          </h2>
        </div>

        {permission === 'granted' && (
          <span className="badge badge-success">
            <CheckCircle2 size={13} aria-hidden="true" />
            <span>Notification bar enabled</span>
          </span>
        )}
        {permission === 'default' && (
          <span className="badge badge-cream">
            <Bell size={13} aria-hidden="true" />
            <span>Permission needed</span>
          </span>
        )}
        {permission === 'denied' && (
          <span className="badge badge-warning">
            <BellOff size={13} aria-hidden="true" />
            <span>Blocked in browser</span>
          </span>
        )}
        {permission === 'unsupported' && (
          <span className="badge badge-cream">
            <Info size={13} aria-hidden="true" />
            <span>In-app pop-ups only</span>
          </span>
        )}
      </div>

      <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
        When a reminder is due while this page is open, MeadowCare shows an in-app pop-up and, if
        allowed, sends an alert to your browser or device notification bar.
      </p>

      <div className="alert alert-warning" style={{ padding: '0.75rem 0.9rem', fontSize: '0.84rem' }}>
        <Info className="alert-icon" size={16} aria-hidden="true" />
        <span>
          <strong>Important limitation:</strong> Notification bar alerts require your browser
          permission and <strong>may not work when the website or browser is closed</strong>. Do
          not rely solely on a web prototype for time-critical medicines.
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
        {permission === 'default' && (
          <button type="button" className="btn btn-lavender btn-sm" onClick={onRequestPermission}>
            <Bell size={15} aria-hidden="true" />
            <span>Enable notification bar</span>
          </button>
        )}
        {permission !== 'unsupported' && permission !== 'denied' && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={onTestSystemNotificationBar}
          >
            <BellRing size={15} aria-hidden="true" />
            <span>Send test to notification bar</span>
          </button>
        )}
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onPreviewInAppAlert}
        >
          <BellRing size={15} aria-hidden="true" />
          <span>{hasReminders ? 'Preview in-app pop-up' : 'Preview sample due alert'}</span>
        </button>
      </div>
    </section>
  );
};
