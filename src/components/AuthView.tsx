import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogIn,
  Mail,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { DEMO_ACCOUNTS } from '../data/sampleData';
import { registerDemoUser, signInDemoUser, simulatePasswordReset } from '../services/storageService';
import { DemoUser } from '../types';
import { BrandLeafMark, WelcomeMeadowIllustration } from './BotanicalIllustrations';
import { SafetyNotice } from './SafetyNotice';
import './AuthView.css';

type AuthMode = 'login' | 'signup' | 'forgot';

interface AuthViewProps {
  onAuthenticated: (user: DemoUser) => void;
}

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  general?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const AuthView: React.FC<AuthViewProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrors({});
    setResetMessage(null);
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
  };

  const fillDemoAccount = (demoUser: DemoUser) => {
    setMode('login');
    setEmail(demoUser.email);
    setPassword(demoUser.password);
    setErrors({});
    setResetMessage(null);
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    const trimmedEmail = email.trim();

    if (mode === 'signup') {
      if (!name.trim()) {
        nextErrors.name = 'Please enter a display name for your greeting.';
      } else if (name.trim().length < 2) {
        nextErrors.name = 'Name must be at least 2 characters.';
      }
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Please enter an email address.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email format (for example, name@example.com).';
    }

    if (mode !== 'forgot') {
      if (!password) {
        nextErrors.password = 'Please enter a password.';
      } else if (password.length < 6) {
        nextErrors.password = 'Password must be at least 6 characters.';
      }
    }

    if (mode === 'signup') {
      if (!confirmPassword) {
        nextErrors.confirmPassword = 'Please confirm your password.';
      } else if (confirmPassword !== password) {
        nextErrors.confirmPassword = 'Passwords do not match.';
      }
    }

    return nextErrors;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setResetMessage(null);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    // Brief gentle delay to demonstrate loading state cleanly
    window.setTimeout(() => {
      try {
        if (mode === 'login') {
          const user = signInDemoUser(email, password);
          onAuthenticated(user);
        } else if (mode === 'signup') {
          const user = registerDemoUser(name, email, password);
          onAuthenticated(user);
        } else {
          const result = simulatePasswordReset(email);
          setResetMessage(
            result.found
              ? `Prototype simulation: A password reset link would be sent to ${email.trim()}. For demo accounts, you can sign in using "calm-demo-password".`
              : `Prototype simulation: If ${email.trim()} matched a real account, a reset link would be emailed. No real emails are sent in this browser demo.`,
          );
        }
      } catch (err) {
        setErrors({
          general: err instanceof Error ? err.message : 'Something went wrong. Please try again.',
        });
      } finally {
        setIsSubmitting(false);
      }
    }, 260);
  };

  return (
    <main className="auth-shell">
      <div className="auth-grid">
        {/* Left Calm Welcome Panel */}
        <section className="auth-welcome-panel" aria-label="Welcome to MeadowCare">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div className="auth-brand-row">
                <BrandLeafMark size={38} />
                <span className="auth-brand-name">MeadowCare</span>
              </div>
              <span className="badge badge-lavender">
                <Sparkles size={13} aria-hidden="true" />
                <span>Prototype Demo</span>
              </span>
            </div>

            <div>
              <h1 style={{ fontSize: 'clamp(1.7rem, 3vw, 2.15rem)', marginBottom: '0.6rem' }}>
                A calm space for your daily routine
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.98rem' }}>
                Organize scheduled medicines, track taken or skipped doses, and keep each demo
                account’s schedule private on your device.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <WelcomeMeadowIllustration />
          </div>

          <SafetyNotice compact />
        </section>

        {/* Right Form Card */}
        <section className="card auth-form-card" aria-labelledby="auth-form-title">
          <div>
            <span className="badge badge-sage" style={{ marginBottom: '0.65rem' }}>
              {mode === 'login' && 'Demo Sign-In (Simulated)'}
              {mode === 'signup' && 'Create Local Demo Account'}
              {mode === 'forgot' && 'Simulated Password Reset'}
            </span>
            <h2 id="auth-form-title" style={{ fontSize: '1.55rem', marginBottom: '0.35rem' }}>
              {mode === 'login' && 'Welcome back'}
              {mode === 'signup' && 'Create your private demo space'}
              {mode === 'forgot' && 'Reset demo password'}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              {mode === 'login' &&
                'Sign in to view your private reminder dashboard. Simulated authentication runs locally in your browser.'}
              {mode === 'signup' &&
                'Each demo account keeps its own private schedule in localStorage—no real server or security is implied.'}
              {mode === 'forgot' &&
                'Enter your email to preview the reset flow. No real emails are sent in this prototype.'}
            </p>
          </div>

          {errors.general && (
            <div className="alert alert-error" role="alert">
              <AlertCircle className="alert-icon" size={18} aria-hidden="true" />
              <span>{errors.general}</span>
            </div>
          )}

          {resetMessage && (
            <div className="alert alert-success" role="status">
              <CheckCircle2 className="alert-icon" size={18} aria-hidden="true" />
              <span>{resetMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {mode === 'signup' && (
              <div className="field">
                <label htmlFor="auth-name" className="field-label">
                  <span>Your name</span>
                  <span className="field-required">(Required)</span>
                </label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  className={`input ${errors.name ? 'input-error' : ''}`}
                  placeholder="e.g., Alex Morgan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'auth-name-error' : undefined}
                />
                {errors.name && (
                  <p id="auth-name-error" className="field-error" role="alert">
                    <AlertCircle size={14} aria-hidden="true" />
                    <span>{errors.name}</span>
                  </p>
                )}
              </div>
            )}

            <div className="field">
              <label htmlFor="auth-email" className="field-label">
                <Mail size={15} aria-hidden="true" />
                <span>Email address</span>
                <span className="field-required">(Required)</span>
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                className={`input ${errors.email ? 'input-error' : ''}`}
                placeholder="maya@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'auth-email-error' : undefined}
              />
              {errors.email && (
                <p id="auth-email-error" className="field-error" role="alert">
                  <AlertCircle size={14} aria-hidden="true" />
                  <span>{errors.email}</span>
                </p>
              )}
            </div>

            {mode !== 'forgot' && (
              <div className="field">
                <label htmlFor="auth-password" className="field-label">
                  <KeyRound size={15} aria-hidden="true" />
                  <span>Password</span>
                  <span className="field-required">(Required)</span>
                </label>
                <div className="password-input-wrap">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    className={`input ${errors.password ? 'input-error' : ''}`}
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'auth-password-error' : undefined}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
                    <span>{showPassword ? 'Hide' : 'Show'}</span>
                  </button>
                </div>
                {errors.password && (
                  <p id="auth-password-error" className="field-error" role="alert">
                    <AlertCircle size={14} aria-hidden="true" />
                    <span>{errors.password}</span>
                  </p>
                )}
              </div>
            )}

            {mode === 'signup' && (
              <div className="field">
                <label htmlFor="auth-confirm-password" className="field-label">
                  <KeyRound size={15} aria-hidden="true" />
                  <span>Confirm password</span>
                  <span className="field-required">(Required)</span>
                </label>
                <input
                  id="auth-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`input ${errors.confirmPassword ? 'input-error' : ''}`}
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={errors.confirmPassword ? 'auth-confirm-error' : undefined}
                />
                {errors.confirmPassword && (
                  <p id="auth-confirm-error" className="field-error" role="alert">
                    <AlertCircle size={14} aria-hidden="true" />
                    <span>{errors.confirmPassword}</span>
                  </p>
                )}
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 size={17} className="spin" aria-hidden="true" />
                  <span>Please wait…</span>
                </>
              ) : mode === 'login' ? (
                <>
                  <LogIn size={17} aria-hidden="true" />
                  <span>Sign in to demo dashboard</span>
                </>
              ) : mode === 'signup' ? (
                <>
                  <UserPlus size={17} aria-hidden="true" />
                  <span>Create demo account</span>
                </>
              ) : (
                <>
                  <Mail size={17} aria-hidden="true" />
                  <span>Simulate reset email</span>
                </>
              )}
            </button>
          </form>

          {/* Navigation Links */}
          <div className="auth-footer-links">
            {mode === 'login' && (
              <>
                <button type="button" className="btn-link" onClick={() => switchMode('signup')}>
                  Create a demo account
                </button>
                <button type="button" className="btn-link" onClick={() => switchMode('forgot')}>
                  Forgot password?
                </button>
              </>
            )}

            {mode === 'signup' && (
              <button type="button" className="btn-link" onClick={() => switchMode('login')}>
                <ArrowLeft size={14} aria-hidden="true" style={{ verticalAlign: 'middle', marginRight: 4 }} />
                Already have a demo account? Sign in
              </button>
            )}

            {mode === 'forgot' && (
              <button type="button" className="btn-link" onClick={() => switchMode('login')}>
                <ArrowLeft size={14} aria-hidden="true" style={{ verticalAlign: 'middle', marginRight: 4 }} />
                Back to sign in
              </button>
            )}
          </div>

          {/* Quick Demo Account Switcher */}
          <div className="auth-demo-box">
            <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--sage-900)' }}>
              Quick-fill fictional demo accounts (separate private dashboards):
            </div>
            <div className="auth-demo-accounts">
              {DEMO_ACCOUNTS.map((demo, idx) => (
                <button
                  key={demo.id}
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => fillDemoAccount(demo)}
                >
                  <span>
                    {demo.name} ({idx === 0 ? 'has sample schedule' : 'empty starter'})
                  </span>
                </button>
              ))}
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Demo login only — passwords are checked locally in <code>localStorage</code> and are not
              secured for real accounts.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};
