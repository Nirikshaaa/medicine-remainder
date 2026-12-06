import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Clock,
  FileText,
  Loader2,
  Pill,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { Reminder, ReminderFormValues, ScheduleFrequency, Weekday } from '../types';
import { WEEKDAY_LABELS, toLocalDateKey } from '../utils/dateUtils';
import './Modal.css';

interface ReminderFormModalProps {
  isOpen: boolean;
  editingReminder: Reminder | null;
  onClose: () => void;
  onSave: (values: ReminderFormValues) => Promise<void> | void;
}

interface FormErrors {
  medicineName?: string;
  dose?: string;
  daysOfWeek?: string;
  times?: string;
  startDate?: string;
  endDate?: string;
}

export const ReminderFormModal: React.FC<ReminderFormModalProps> = ({
  isOpen,
  editingReminder,
  onClose,
  onSave,
}) => {
  const today = toLocalDateKey();
  const [medicineName, setMedicineName] = useState('');
  const [dose, setDose] = useState('');
  const [frequency, setFrequency] = useState<ScheduleFrequency>('daily');
  const [daysOfWeek, setDaysOfWeek] = useState<Weekday[]>([1, 3, 5]);
  const [times, setTimes] = useState<string[]>(['08:00']);
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSaving, setIsSaving] = useState(false);

  const firstInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editingReminder) {
      setMedicineName(editingReminder.medicineName);
      setDose(editingReminder.dose);
      setFrequency(editingReminder.frequency);
      setDaysOfWeek(
        editingReminder.daysOfWeek.length > 0 ? editingReminder.daysOfWeek : [1, 3, 5],
      );
      setTimes(editingReminder.times.length > 0 ? editingReminder.times : ['08:00']);
      setStartDate(editingReminder.startDate);
      setEndDate(editingReminder.endDate);
      setNotes(editingReminder.notes);
    } else {
      setMedicineName('');
      setDose('');
      setFrequency('daily');
      setDaysOfWeek([1, 3, 5]);
      setTimes(['08:00']);
      setStartDate(toLocalDateKey());
      setEndDate('');
      setNotes('');
    }
    setErrors({});
    setIsSaving(false);

    const timer = window.setTimeout(() => {
      firstInputRef.current?.focus();
    }, 20);

    return () => window.clearTimeout(timer);
  }, [isOpen, editingReminder]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleWeekday = (day: Weekday) => {
    setDaysOfWeek((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort((a, b) => a - b),
    );
  };

  const updateTimeAt = (index: number, value: string) => {
    setTimes((prev) => prev.map((t, idx) => (idx === index ? value : t)));
  };

  const addTimeSlot = () => {
    if (times.length >= 4) return;
    setTimes((prev) => [...prev, '20:00']);
  };

  const removeTimeSlot = (index: number) => {
    if (times.length <= 1) return;
    setTimes((prev) => prev.filter((_, idx) => idx !== index));
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};

    if (!medicineName.trim()) {
      next.medicineName = 'Please enter a medicine or label name.';
    }
    if (!dose.trim()) {
      next.dose = 'Please enter the dose as instructed by your clinician or pharmacist.';
    }
    if (frequency === 'weekly' && daysOfWeek.length === 0) {
      next.daysOfWeek = 'Select at least one day of the week.';
    }
    if (times.some((t) => !t)) {
      next.times = 'Every reminder time slot must have a valid time.';
    }
    if (!startDate) {
      next.startDate = 'Please choose a start date.';
    }
    if (frequency !== 'once' && endDate && startDate && endDate < startDate) {
      next.endDate = 'End date must be on or after the start date.';
    }

    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSaving(true);
    try {
      await onSave({
        medicineName: medicineName.trim(),
        dose: dose.trim(),
        frequency,
        daysOfWeek: frequency === 'weekly' ? daysOfWeek : [],
        times,
        startDate,
        endDate: frequency === 'once' ? startDate : endDate,
        notes: notes.trim(),
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reminder-modal-title"
      >
        <div className="modal-header">
          <div>
            <span className="badge badge-sage" style={{ marginBottom: '0.45rem' }}>
              {editingReminder ? 'Edit Schedule' : 'New Schedule'}
            </span>
            <h2 id="reminder-modal-title" style={{ fontSize: '1.4rem' }}>
              {editingReminder ? 'Edit medicine reminder' : 'Add a medicine reminder'}
            </h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close reminder form"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
          Enter the schedule given by your clinician or pharmacist. For this browser prototype,
          please use fictional sample labels rather than real personal medical details.
        </p>

        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-row-2">
            <div className="field">
              <label htmlFor="rem-medicine-name" className="field-label">
                <Pill size={15} aria-hidden="true" />
                <span>Medicine name</span>
                <span className="field-required">(Required)</span>
              </label>
              <input
                ref={firstInputRef}
                id="rem-medicine-name"
                type="text"
                className={`input ${errors.medicineName ? 'input-error' : ''}`}
                placeholder="e.g., Sample Morning Tablet"
                value={medicineName}
                onChange={(e) => setMedicineName(e.target.value)}
                aria-invalid={Boolean(errors.medicineName)}
                aria-describedby={errors.medicineName ? 'rem-name-error' : undefined}
              />
              {errors.medicineName && (
                <p id="rem-name-error" className="field-error" role="alert">
                  <AlertCircle size={14} aria-hidden="true" />
                  <span>{errors.medicineName}</span>
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="rem-dose" className="field-label">
                <span>Dose</span>
                <span className="field-required">(Required)</span>
              </label>
              <input
                id="rem-dose"
                type="text"
                className={`input ${errors.dose ? 'input-error' : ''}`}
                placeholder="e.g., 1 tablet or 5 mL"
                value={dose}
                onChange={(e) => setDose(e.target.value)}
                aria-invalid={Boolean(errors.dose)}
                aria-describedby={errors.dose ? 'rem-dose-error' : undefined}
              />
              {errors.dose && (
                <p id="rem-dose-error" className="field-error" role="alert">
                  <AlertCircle size={14} aria-hidden="true" />
                  <span>{errors.dose}</span>
                </p>
              )}
            </div>
          </div>

          <div className="field">
            <label htmlFor="rem-frequency" className="field-label">
              <Calendar size={15} aria-hidden="true" />
              <span>Schedule frequency</span>
            </label>
            <select
              id="rem-frequency"
              className="select"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as ScheduleFrequency)}
            >
              <option value="daily">Every day</option>
              <option value="weekly">Specific days of the week</option>
              <option value="once">One-time reminder</option>
            </select>
          </div>

          {frequency === 'weekly' && (
            <div className="field">
              <span className="field-label" id="weekday-group-label">
                <span>Days of the week</span>
                <span className="field-required">(Choose at least one)</span>
              </span>
              <div className="weekday-grid" role="group" aria-labelledby="weekday-group-label">
                {WEEKDAY_LABELS.map((day) => {
                  const selected = daysOfWeek.includes(day.value);
                  return (
                    <button
                      key={day.value}
                      type="button"
                      className="weekday-chip"
                      aria-pressed={selected}
                      aria-label={day.full}
                      onClick={() => toggleWeekday(day.value)}
                    >
                      {day.short}
                    </button>
                  );
                })}
              </div>
              {errors.daysOfWeek && (
                <p className="field-error" role="alert">
                  <AlertCircle size={14} aria-hidden="true" />
                  <span>{errors.daysOfWeek}</span>
                </p>
              )}
            </div>
          )}

          <div className="field">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
              <label htmlFor="rem-time-0" className="field-label">
                <Clock size={15} aria-hidden="true" />
                <span>Reminder time{times.length > 1 ? 's' : ''}</span>
              </label>
              {times.length < 4 && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={addTimeSlot}
                >
                  <Plus size={14} aria-hidden="true" />
                  <span>Add time</span>
                </button>
              )}
            </div>

            <div className="time-list">
              {times.map((timeValue, index) => (
                <div key={index} className="time-item-row">
                  <label htmlFor={`rem-time-${index}`} className="sr-only">
                    Reminder time {index + 1}
                  </label>
                  <input
                    id={`rem-time-${index}`}
                    type="time"
                    className={`input ${errors.times ? 'input-error' : ''}`}
                    value={timeValue}
                    onChange={(e) => updateTimeAt(index, e.target.value)}
                  />
                  {times.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-danger-soft btn-sm"
                      onClick={() => removeTimeSlot(index)}
                      aria-label={`Remove time slot ${index + 1}`}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
            {errors.times && (
              <p className="field-error" role="alert">
                <AlertCircle size={14} aria-hidden="true" />
                <span>{errors.times}</span>
              </p>
            )}
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="rem-start-date" className="field-label">
                <span>{frequency === 'once' ? 'Reminder date' : 'Start date'}</span>
                <span className="field-required">(Required)</span>
              </label>
              <input
                id="rem-start-date"
                type="date"
                className={`input ${errors.startDate ? 'input-error' : ''}`}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                aria-invalid={Boolean(errors.startDate)}
                aria-describedby={errors.startDate ? 'rem-start-error' : undefined}
              />
              {errors.startDate && (
                <p id="rem-start-error" className="field-error" role="alert">
                  <AlertCircle size={14} aria-hidden="true" />
                  <span>{errors.startDate}</span>
                </p>
              )}
            </div>

            {frequency !== 'once' && (
              <div className="field">
                <label htmlFor="rem-end-date" className="field-label">
                  <span>End date (optional)</span>
                </label>
                <input
                  id="rem-end-date"
                  type="date"
                  className={`input ${errors.endDate ? 'input-error' : ''}`}
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(e) => setEndDate(e.target.value)}
                  aria-invalid={Boolean(errors.endDate)}
                  aria-describedby={errors.endDate ? 'rem-end-error' : 'rem-end-hint'}
                />
                {errors.endDate ? (
                  <p id="rem-end-error" className="field-error" role="alert">
                    <AlertCircle size={14} aria-hidden="true" />
                    <span>{errors.endDate}</span>
                  </p>
                ) : (
                  <span id="rem-end-hint" className="field-hint">
                    Leave blank if ongoing.
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="field">
            <label htmlFor="rem-notes" className="field-label">
              <FileText size={15} aria-hidden="true" />
              <span>Optional notes</span>
            </label>
            <textarea
              id="rem-notes"
              className="textarea"
              placeholder="e.g., Take with food or water (avoid entering sensitive health details)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={240}
            />
            <span className="field-hint">{notes.length}/240 characters</span>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              <X size={16} aria-hidden="true" />
              <span>Cancel</span>
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 size={16} className="spin" aria-hidden="true" />
                  <span>Saving…</span>
                </>
              ) : (
                <>
                  <Save size={16} aria-hidden="true" />
                  <span>{editingReminder ? 'Save changes' : 'Add reminder'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
