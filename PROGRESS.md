# Cleyra – Progress

## Cosa è fatto
- Documentazione iniziale: `CLAUDE.md`, `DATABASE.md`, `PROGRESS.md`, `docs/SPEC_ORIGINALE.md`
- **Passo 1 – setup del progetto:**
  - Expo SDK 58 + TypeScript + Expo Router (route in `app/`, il resto in `src/`)
  - Tema (`src/theme/`) e primi componenti `Screen` e `AppText`
  - i18n de/it (`src/lib/i18n.ts`): usa la lingua del dispositivo, altrimenti tedesco
  - Client Supabase (`src/lib/supabase.ts`), non ancora usato da nessuna schermata
  - Schermata di partenza provvisoria (`app/index.tsx`)
  - Verificato: `npm run typecheck`, `npm run check:i18n`, Expo Doctor 20/20, build web/Android/iOS, resa web in de e it
  - **Non ancora provato:** Expo Go su un telefono vero e collegamento a un progetto Supabase vero
- **Passo 2 – database (Opus):**
  - Migrazione `supabase/migrations/20261127120000_phase1_schema.sql`: 5 tabelle, RLS, grant espliciti,
    `create_company`, helper RLS nello schema `private`, trigger che crea il profilo alla registrazione
  - `npm run test:rls`: 52 controlli su Postgres locale (PGlite), tutti passati. Verificato anche che
    il test fallisce se si apre di proposito un buco nella RLS
  - Migrazione applicata al progetto Supabase (SQL Editor, 27.11.2026)
  - `npm run test:rls:api` sul progetto vero: 21 controlli tramite le API pubbliche, tutti passati;
    i dati di prova vengono cancellati alla fine
  - `.env.local` e `.env.test.local` configurati (ignorati da git)

## Branch attuale
`main`

## Prossimo passo
Fase 1, passo 3: auth (registrazione, login, logout) + onboarding del titolare.
È un **punto critico** e va fatto con Opus.

## Da ricordare nei prossimi passi
- Passo 3: onboarding con `supabase.rpc('create_company', { company_name, company_address })`;
  tradurre gli errori `already_member` e `not_authenticated`. Nome e lingua si salvano con
  `update` su `profiles` (non `upsert`: il profilo esiste già grazie al trigger).
- Passo 6: un cliente con lavori non si può cancellare (errore di foreign key): mostrare un messaggio chiaro.
- Passo 3: decidere se Supabase chiede la conferma email. Il client ora non legge la sessione dai link
  (`detectSessionInUrl: false`).
- Passo 4: il drawer si importa da `expo-router/drawer`; servono `react-native-gesture-handler`,
  `react-native-reanimated` e `react-native-worklets`.
- Passo 10: scrivere il `README.md`; sostituire le icone provvisorie di Expo in `assets/`.

## Idee per dopo
- Cambiare i colori, voglio piu uno stile neutro tipo Notion. Accento Nero
