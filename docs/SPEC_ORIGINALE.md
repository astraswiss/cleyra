# Cleyra – Phase 1 prompt for Claude Code

Copy everything below the line into Claude Code, in an empty repo.

---

You are starting a new project called **Cleyra**. This is a ready specification (case 4b of my global rules).

**How to apply it with my global rules:**
- Save this whole specification in `docs/SPEC_ORIGINALE.md`.
- Step 1 below lists PRODUCT.md, ROADMAP.md, DECISIONS.md and DATA_MODEL.md: do NOT create them as separate files. Put their content into `CLAUDE.md` (Prodotto, Scope bloccato, Fuori scope, Punti critici, Decisioni già prese, Roadmap) and the data model into `DATABASE.md`. Create `PROGRESS.md` with the empty header.
- Show me the 5–6 line summary, wait for my ok, write the files, then stop.
- Step 2 (the actual Phase 1 build) happens in the NEXT session, not this one.
- Punti critici for this project: database schema + RLS, accept_invite function, auth/onboarding.

Do not build anything outside Phase 1.

## Product context

Cleyra is a simple app for small and medium cleaning companies in Switzerland (1–20 employees).
The first real user is Mirdita Reinigung (owner: Mergim). The owner manages clients, jobs, quotes and invoices. Employees see their assigned jobs and (later) log their hours.

The core principle is **simplicity**: a cleaning company owner with no tech skills must understand the app in 5 minutes. Fewer features, done well. When in doubt, leave it out.

## Tech stack

- Expo (latest SDK), TypeScript, Expo Router
- Runs on iOS, Android and web from one codebase
- Supabase: Auth (email + password), Postgres, Row Level Security
- i18n from day one with i18next / expo-localization. Phase 1 ships German and Italian only; all UI text must go through translation keys (no hardcoded strings). French, Portuguese and Albanian come later.
- Design: minimal, clean, Notion-like. Neutral colors, one accent color, large readable text, generous spacing, no complex menus.

## Step 1 – Create these documentation files first

### `CLAUDE.md` (rules for you, the coding agent)
Include:
- Short product description and the simplicity principle
- Tech stack above
- Folder structure you choose, explained in a few lines
- Working rules:
  - Only build what is in the current phase of `docs/ROADMAP.md`
  - If a feature seems useful but is not in the current phase, add it to the "Ideas / later" list in `docs/ROADMAP.md` instead of building it
  - All UI text via i18n keys
  - Every table has `company_id` and RLS so each company only sees its own data
  - Keep components small and code readable; prefer simple over clever
  - After finishing a task, update the checkboxes in `docs/ROADMAP.md`
  - Explain changes to the developer in simple terms

### `docs/PRODUCT.md`
- What Cleyra is (one sentence): "The app for Swiss cleaning companies: clients, jobs, hours and QR invoices in one app, in your own language."
- Target users: owner (main user) and employees (secondary)
- Roles and permissions (table below)
- Out of scope for the MVP: accounting, payroll, internal chat, client portal, inventory, integrations with other software, AI features

Roles:

| Area | Owner | Employee |
| --- | --- | --- |
| Calendar | All jobs | Only own assigned jobs |
| Clients | Full access | Only name + address of clients in own assigned jobs |
| Jobs | Create, edit, assign | View own assigned jobs |
| Quotes / invoices (later) | Yes | No |
| Settings, invites | Yes | No |

### `docs/ROADMAP.md`
Phases with checkboxes. Mark Phase 1 as current.

- **Phase 1 – Base (current):** auth, onboarding, companies + roles, invites, clients, jobs, calendar
- **Phase 2 – Quotes:** create quote, PDF, send by email (via an email service such as Resend, with Reply-To set to the company email)
- **Phase 3 – QR invoices:** invoice from quote or job, Swiss QR-bill, send by email, recurring invoices
- **Phase 4 – Incoming email:** company email forwarding into the app
- **Phase 5 – Employee hours:** employees log hours per job, owner sees totals
- **Phase 6 – Assistant:** connect the home input bar to an AI assistant (text + voice). It proposes actions as cards (move job, create quote/invoice, add client) and never changes data without the user tapping Confirm.
- **Ideas / later:** empty list to collect ideas

### `docs/DECISIONS.md`
Record these decisions already taken for later phases, so nobody has to rethink them. Do NOT build any of them now:

- **Email (Phase 2 + 4):** a separate email module the app calls (`sendEmail(company, to, subject, body, attachment)`). Default: send via a service like Resend from a Cleyra address, with the company name as sender name and Reply-To = company email (zero setup). Optional: verify the company's own domain via DNS records. Incoming: each company gets an address like `company@in.cleyra.ch`; the company sets up forwarding once; a webhook stores incoming emails. Later: "Sign in with Google / Microsoft" (OAuth) and provider presets with auto-filled IMAP/SMTP for other providers. Never ask users to type SMTP settings manually.
- **Login vs company email:** the login identifies the person; the company email is a company setting. A user's login email and the company email are independent.
- **Invoices and quotes (Phase 2–3):** PDFs are generated by a separate service running Typst on the server (template + JSON data → PDF with Swiss QR-bill). The app only requests the PDF. Customization per company: logo, accent color, footer text, bank details (IBAN), choice of 2–3 fixed layouts. No free drag-and-drop editor. Layout 1 = the current Mirdita Reinigung invoice design.
- **Invoice line items:** generic rows: free multi-line description, quantity, unit (pauschal, Std, Stk, m²), unit price, total. Optional group titles, optional discount, VAT (MWST) can be turned on or off per company. Each company has a service catalog (e.g. "Endreinigung 3.5 Zi – 450.–") to pick rows quickly.
- **Assistant (Phase 6):** the AI model is used via API with tools such as `create_job`, `move_job`, `create_invoice`, `get_last_invoices(client)`, `find_client`. It always shows a draft card and only acts after the user taps Confirm. If a client is ambiguous or missing, it asks. "Like always" = copy the client's last invoice after checking. Chat home: today/tomorrow cards before the first message; once chatting, a small pinned "Today · N jobs" bar that expands the day view; "New chat" returns to the home view. Chats are saved in a "Recent" list in the drawer and auto-deleted after 30 days; real data lives in the app, never only in the chat.
- **Distribution:** start with web + Expo Go / TestFlight / direct Android APK for Mirdita. App Store / Play Store later (no in-app payments; subscriptions sold on the website).

### `docs/DATA_MODEL.md`
Describe the Phase 1 tables (Step 2) with columns and relations, plus a short note on the RLS logic.

## Step 2 – Build Phase 1

### Database (Supabase SQL migration file)

- `companies`: id, name, address, created_at
- `profiles`: id (= auth user id), full_name, language ('de' | 'it'), created_at
- `memberships`: id, company_id, user_id, role ('owner' | 'employee'), created_at (unique per user + company)
- `invites`: id, company_id, code (short, human readable, e.g. 6 characters), created_by, expires_at, used_by, used_at
- `clients`: id, company_id, name, address, phone, email, notes, created_at
- `jobs`: id, company_id, client_id, title, date, start_time, duration_minutes, notes, created_at
- `job_assignees`: job_id, user_id

RLS:
- Users can only access rows of companies they are a member of
- Owners: full read/write on their company's clients, jobs, invites, memberships
- Employees: read only jobs they are assigned to, and only the clients linked to those jobs
- Accepting an invite should go through a secure database function (e.g. `accept_invite(code)`), not direct table writes

### Auth and onboarding

1. Email + password sign up / log in (Supabase Auth)
2. After first login, if the user has no membership, show onboarding:
   - **Welcome screen:** two big buttons: "Create my company" / "I have an invite code"
   - **Company path:** step by step, one question per screen with a progress indicator and "Next" button: full name → company name and address → app language → done. The user becomes `owner` of the new company. Land on an empty calendar with a friendly hint: "Add your first client".
   - **Employee path:** enter invite code (or open an invite link like `cleyra://invite/CODE` or the web equivalent) → show "You are joining **[Company name]**" → confirm → full name → app language → done. The user becomes `employee`. Land on their calendar.
3. Language chosen in onboarding is applied immediately and saved in `profiles`.

### Home screen (chat-style layout)

The long-term vision is a home screen that looks like a chat assistant (similar to the Claude app): the user can type or speak requests like "move Müller to Thursday" or "create the invoice for yesterday's cleaning", and the answers appear as cards with a Confirm button. **The AI part is NOT built in Phase 1**, but the home screen layout must already be prepared for it:

- Top: menu button (opens side drawer) on the left, small avatar/settings button on the right
- Greeting with the user's first name and time of day (e.g. "Buonasera, Mergim" / "Guten Abend, Mergim")
- Below the greeting, shown as cards in a vertical scroll area (like messages in a chat): "Today" with today's jobs, "Tomorrow" with tomorrow's jobs. Each card shows time, client name and address; tap to open the job. Friendly empty state if there are no jobs.
- A button "Open calendar" leading to the full calendar screen
- Bottom: a rounded input bar "Ask Cleyra…" with a microphone icon. In Phase 1 it is visible but disabled, with a small "coming soon" hint. Build it as a separate component so the AI can be connected later without redesigning the screen.
- Floating or prominent "+ New job" action for owners

### Owner features

- **Calendar screen:** day and week view, showing jobs with client name and time. Tap a job to open it. Button to add a job.
- **Clients:** list with search, create, edit, delete (with confirmation).
- **Jobs:** create/edit with client (picker), title, date, start time, duration, notes, assigned employees (multi-select).
- **Settings:** company name and address, language, list of team members, "Invite employee" which generates a code and a shareable link (share sheet on mobile, copy on web).
### Employee features

- Same home layout, showing only their assigned jobs for today and tomorrow
- Calendar with only their assigned jobs
- Job detail: client name, address (tap to open in maps), time, notes
- Settings: name, language, log out

### Navigation

Side drawer menu (opened from the top-left button, like the Claude app), no bottom tabs:
- Owner: Home, Calendar, Clients, Settings
- Employee: Home, Calendar, Settings

On desktop web the drawer can stay open as a sidebar.

### Quality

- Loading and empty states on every screen
- Clear error messages (translated)
- Works well on a small phone screen and on desktop web
- A `README.md` with: how to set up Supabase (env vars, running the migration), how to run the app on phone (Expo Go) and web

## Do NOT build in Phase 1

Quotes, invoices, PDFs, email sending or receiving, employee hours, the AI assistant (only the disabled input bar), payments, notifications, more languages than German and Italian, dark mode, analytics. If you think something is needed, add it to "Ideas / later" in `docs/ROADMAP.md` and tell me.

## When you finish

Give me a short summary in simple words: what you built, how to run it, what I need to set up in Supabase, and anything you were unsure about.