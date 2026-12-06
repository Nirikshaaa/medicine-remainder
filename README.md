# MeadowCare — Medicine Reminder Prototype

A calm, welcoming, responsive medicine schedule organizer built with React, TypeScript, and Vite. Designed with soft sage green, warm cream, and muted lavender tones, gentle botanical SVG illustrations, accessible forms, and clear safety disclosures.

> **Important Safety & Privacy Notice:**
> MeadowCare is a **front-end organizational prototype**, **not a medical device**. It never recommends medicines, doses, or changes to a treatment plan. Always follow your clinician’s or pharmacist’s instructions. Do **not** enter real personal health information—all sample entries are fictional and all data is stored locally in your browser’s `localStorage`.

---

## Setup & Run Instructions

1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Start the development server**
   ```bash
   npm run dev
   ```
3. **Run unit & UI tests**
   ```bash
   npm test
   ```
4. **Create a production build**
   ```bash
   npm run build
   ```

*(On Windows PowerShell with restricted script policies, use `npm.cmd` instead of `npm`.)*

---

## Project Structure

```text
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── App.tsx                         # Auth vs. Dashboard router
    ├── App.test.tsx                    # End-to-end UI tests (Vitest + Testing Library)
    ├── main.tsx                        # App entry point & global stylesheet imports
    ├── types.ts                        # TypeScript interfaces for users, reminders, logs
    ├── data/
    │   └── sampleData.ts               # Fictional demo accounts & sample schedules
    ├── services/
    │   └── storageService.ts           # Per-account browser localStorage persistence
    ├── styles/
    │   ├── tokens.css                  # Sage, cream, lavender design tokens
    │   └── global.css                  # Accessible typography, cards, forms, alerts
    ├── utils/
    │   ├── dateUtils.ts                # Date formatting, greetings, schedule summaries
    │   ├── scheduleUtils.ts            # Daily instances, progress, upcoming, due alerts
    │   └── scheduleUtils.test.ts       # Unit tests for schedule calculations
    └── components/
        ├── AuthView.tsx / .css         # Demo login, sign-up, and forgot-password views
        ├── BotanicalIllustrations.tsx  # Custom calm botanical SVG illustrations
        ├── ConfirmDeleteModal.tsx      # Accessible delete confirmation dialog
        ├── DashboardView.tsx / .css    # Private user dashboard, today's doses, schedule
        ├── DueNotificationBanner.tsx   # In-app banner when reminders are due
        ├── Modal.css                   # Shared accessible dialog styles
        ├── NotificationSettingsCard.tsx# Permission status & background-notification disclosure
        ├── ReminderFormModal.tsx       # Add/edit reminder form with full validation
        └── SafetyNotice.tsx            # Medical disclaimer & localStorage privacy card
```

---

## Demo Accounts

On the sign-in screen, two quick-fill demo accounts are provided:
- **Maya Lin (`maya@example.com`)**: Pre-loaded with fictional sample daily, weekly, and one-time reminders.
- **Jordan Rivera (`jordan@example.com`)**: Empty starter account so you can immediately view the empty state and add reminders from scratch.

---

## Prototype vs. Fully Working Features

### Fully Working (Client-Side)
- **Private per-account dashboards:** Reminders and daily taken/skipped logs are scoped by user ID in `localStorage` so switching accounts isolates each user's schedule.
- **Add, edit, and delete reminders:** Full validation for medicine name, dose, frequency (`Every day`, `Specific days of the week`, `One-time reminder`), multiple reminder times, start/end dates, and optional notes, plus delete confirmation dialog.
- **Today's schedule & daily progress:** Real-time filtering for today, taken/skipped/undo toggles, live progress bar, and upcoming reminders for the next few days.
- **In-app due reminders & browser notification opt-in:** Checks every 15 seconds while open to display a due reminder banner with *Mark taken*, *Skip*, *Snooze 10m*, and *Dismiss* actions, plus an instant *Preview due reminder alert* button.
- **Accessible UI states:** Keyboard navigation, labeled inputs, loading skeletons, validation errors, empty state, and success feedback.

### Simulated / Prototype-Only
- **Authentication & password reset:** Sign-in, sign-up, and "Forgot password?" are simulated locally in browser `localStorage`. Passwords are not hashed or protected by a backend auth service, and no real reset emails are sent.
- **Background notifications:** Without a backend push server or service worker push subscription, browser notifications **require explicit permission and will not fire when the website or browser is closed**.
