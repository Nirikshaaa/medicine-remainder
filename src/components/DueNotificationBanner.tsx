import React from 'react';
import { Bell, BellRing, Check, Clock, SkipForward, X } from 'lucide-react';
import { DueAlertItem } from '../types';
import { formatTimeDisplay } from '../utils/dateUtils';
import { BrowserPermissionState } from './NotificationSettingsCard';
import './DueNotificationBanner.css';

interface DueNotificationBannerProps {
  alerts: DueAlertItem[];
  permission?: BrowserPermissionState;
  onEnableSystemBar?: () => void;
  onMarkTaken: (alert: DueAlertItem) => void;
  onSkip: (alert: DueAlertItem) => void;
  onSnooze: (alert: DueAlertItem) => void;
  onDismiss: (alert: DueAlertItem) => void;
}

export const DueNotificationBanner: React.FC<DueNotificationBannerProps> = ({
  alerts,
  permission,
  onEnableSystemBar,
  onMarkTaken,
  onSkip,
  onSnooze,
  onDismiss,
}) => {
  if (alerts.length === 0) return null;

  return (
    <aside
      className="due-popup-stack"
      aria-label="Due medicine reminder pop-ups"
      aria-live="assertive"
    >
      {alerts.map((alert) => (
        <div
          key={alert.key}
          className="due-popup-card"
          role="region"
          aria-label={`Due reminder: ${alert.medicineName}`}
        >
          <div className="due-popup-top">
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.8rem', flex: 1 }}>
              <span className="due-popup-icon">
                <BellRing size={20} aria-hidden="true" />
              </span>
              <div>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '0.45rem',
                    marginBottom: '0.25rem',
                  }}
                >
                  <span className="badge badge-lavender">
                    {alert.isSimulated ? 'Sample Pop-Up Preview' : 'Time for your medicine'}
                  </span>
                  <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                    {formatTimeDisplay(alert.time)}
                  </span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--sage-900)' }}>
                  {alert.medicineName} — {alert.dose}
                </div>
                {alert.notes && (
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                    {alert.notes}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              className="modal-close-btn"
              onClick={() => onDismiss(alert)}
              aria-label={`Dismiss notification for ${alert.medicineName}`}
              style={{ width: 32, height: 32 }}
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>

          <div className="due-popup-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onMarkTaken(alert)}
            >
              <Check size={15} aria-hidden="true" />
              <span>Mark taken</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onSkip(alert)}
            >
              <SkipForward size={15} aria-hidden="true" />
              <span>Skip</span>
            </button>
            {!alert.isSimulated && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onSnooze(alert)}
              >
                <Clock size={15} aria-hidden="true" />
                <span>Snooze 10m</span>
              </button>
            )}
            {permission === 'default' && onEnableSystemBar && (
              <button
                type="button"
                className="btn btn-lavender btn-sm"
                onClick={onEnableSystemBar}
              >
                <Bell size={14} aria-hidden="true" />
                <span>Allow notification bar</span>
              </button>
            )}
          </div>
        </div>
      ))}
    </aside>
  );
};
