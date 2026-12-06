import React from 'react';
import { HardDrive, ShieldAlert, Stethoscope } from 'lucide-react';

interface SafetyNoticeProps {
  compact?: boolean;
}

export const SafetyNotice: React.FC<SafetyNoticeProps> = ({ compact = false }) => {
  if (compact) {
    return (
      <aside className="alert alert-info" aria-label="Safety and demo privacy notice">
        <ShieldAlert className="alert-icon" size={18} aria-hidden="true" />
        <div style={{ fontSize: '0.84rem', lineHeight: 1.5 }}>
          <strong>Organizational prototype only:</strong> MeadowCare is not a medical device and never
          recommends medicines or doses. Follow your clinician’s or pharmacist’s instructions. Please use
          fictional sample data—everything is stored only in your browser’s <code>localStorage</code>.
        </div>
      </aside>
    );
  }

  return (
    <section
      className="card"
      aria-labelledby="safety-privacy-heading"
      style={{
        padding: '1.35rem 1.5rem',
        backgroundColor: 'var(--cream-50)',
        borderColor: 'var(--border-soft)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.85rem' }}>
        <Stethoscope size={20} color="var(--sage-700)" aria-hidden="true" />
        <h2 id="safety-privacy-heading" style={{ fontSize: '1.15rem' }}>
          Safety, Medical Disclaimer &amp; Demo Privacy
        </h2>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1rem',
          fontSize: '0.9rem',
          color: 'var(--text-secondary)',
        }}
      >
        <div
          style={{
            background: '#ffffff',
            border: '1px solid var(--border-soft)',
            borderRadius: 'var(--radius-md)',
            padding: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600, color: 'var(--sage-900)', marginBottom: '0.35rem' }}>
            <Stethoscope size={16} aria-hidden="true" />
            <span>Not a medical device</span>
          </div>
          <p>
            This website is a personal schedule organizer only. It does not recommend medicines,
            doses, or changes to any treatment plan. Always follow your clinician’s or pharmacist’s
            instructions.
          </p>
        </div>

        <div
          style={{
            background: '#ffffff',
            border: '1px solid var(--border-soft)',
            borderRadius: 'var(--radius-md)',
            padding: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600, color: 'var(--sage-900)', marginBottom: '0.35rem' }}>
            <ShieldAlert size={16} aria-hidden="true" />
            <span>Fictional demo data only</span>
          </div>
          <p>
            Do not enter real personal health information or sensitive medical records in this
            prototype. Pre-loaded entries are fictional sample schedules created for demonstration.
          </p>
        </div>

        <div
          style={{
            background: '#ffffff',
            border: '1px solid var(--border-soft)',
            borderRadius: 'var(--radius-md)',
            padding: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600, color: 'var(--sage-900)', marginBottom: '0.35rem' }}>
            <HardDrive size={16} aria-hidden="true" />
            <span>Local browser storage</span>
          </div>
          <p>
            Account profiles, reminders, and daily dose logs are saved locally in your browser’s{' '}
            <code>localStorage</code> and isolated per demo account. Nothing is sent to a backend
            server, and this prototype login is not real security.
          </p>
        </div>
      </div>
    </section>
  );
};
