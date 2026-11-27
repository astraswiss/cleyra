# Cleyra – Progress

## Cosa è fatto
- Documentazione iniziale: `CLAUDE.md`, `DATABASE.md`, `PROGRESS.md`, `docs/SPEC_ORIGINALE.md`
- **Passo 1 – setup del progetto:**
  - Expo SDK 58 + TypeScript + Expo Router (route in `app/`, il resto in `src/`)
  - Tema (`src/theme/`) e componenti di base
  - i18n de/it (`src/lib/i18n.ts`): usa la lingua del dispositivo, altrimenti tedesco
  - Client Supabase (`src/lib/supabase.ts`)
  - Verificato: `npm run typecheck`, `npm run check:i18n`, Expo Doctor 20/20, build web/Android/iOS
- **Passo 2 – database (Opus):**
  - Migrazione `supabase/migrations/20261127120000_phase1_schema.sql`: 5 tabelle, RLS, grant espliciti,
    `create_company`, helper RLS nello schema `private`, trigger che crea il profilo alla registrazione
  - `npm run test:rls`: 52 controlli su Postgres locale (PGlite), tutti passati. Verificato anche che
    il test fallisce se si apre di proposito un buco nella RLS
  - Migrazione applicata al progetto Supabase (SQL Editor, 27.11.2026)
  - `npm run test:rls:api` sul progetto vero: 21 controlli tramite le API pubbliche, tutti passati;
    i dati di prova vengono cancellati alla fine
  - `.env.local` e `.env.test.local` configurati (ignorati da git)
- **Passo 3 – auth e onboarding (Opus):**
  - Registrazione, login, logout (`app/(auth)/`, `src/features/auth/`)
  - Regole di redirect in un solo posto: `src/features/auth/AuthGate.tsx`
    (non loggato → `/login`; senza azienda → `/welcome`; con azienda → `/`)
  - Onboarding `app/(onboarding)/`: benvenuto → nome → azienda → lingua → fatto.
    La lingua cambia subito; nome, lingua e azienda si salvano all'ultimo passo
  - Home provvisoria `app/(app)/index.tsx` con saluto, "Aggiungi il tuo primo cliente" e logout
  - Errori tradotti (`src/lib/errors.ts`), anche per rete assente e password sbagliata
  - Verificato con un test end-to-end nel browser (Edge, schermo 360×640) sul progetto Supabase vero:
    22 controlli passati; registrazione → home in pochi secondi; i dati di prova sono stati cancellati
  - **Non ancora provato:** Expo Go su un telefono vero
- **Stile Notion:** accento nero, grigi caldi neutri, bordi leggeri, angoli piccoli, link sottolineati
  (`src/theme/`, `Button`)
- **Fix:** testo dei campi (`TextField`) centrato in verticale. Verificato sul web; su iOS/Android da
  ricontrollare con Expo Go

## Branch attuale
`main`

## Prossimo passo
Fase 1, passo 4: navigazione con drawer (sidebar su desktop). Non è un punto critico: si può tornare a Sonnet.

## Da ricordare nei prossimi passi
- Passo 4: il drawer si importa da `expo-router/drawer`; servono `react-native-gesture-handler`,
  `react-native-reanimated` e `react-native-worklets`. Il logout della home provvisoria va poi
  spostato nelle impostazioni (passo 9).
- Passo 4/5: il generatore delle route tipizzate elenca la home come `/index` invece di `/`;
  in `AuthGate.tsx` c'è un cast `'/' as Href`. A runtime `/` funziona (verificato).
- Passo 6: un cliente con lavori non si può cancellare (errore di foreign key): mostrare un messaggio chiaro.
- Conferma email: ora è **disattivata** nel progetto Supabase. Se la si attiva, la registrazione mostra
  già "controlla la tua email"; il link di conferma però porta al "Site URL" di Supabase, da configurare.
- Passo 10: scrivere il `README.md`; sostituire le icone provvisorie di Expo in `assets/`.

## Idee per dopo
- **Ragione sociale** dell'azienda (es. "Mirdita Reinigung GmbH") oltre al nome normale ("Mirdita"):
  serve per fatture e preventivi (Fase 2–3). Idea: colonna `legal_name` facoltativa in `companies`,
  si compila nelle impostazioni; se vuota si usa il nome. Nell'onboarding NON si chiede, per restare veloce.
  Tocca il database → punto critico.
- "Password dimenticata?" nel login (reset via email)
- Ricordare l'ultima lingua scelta anche dopo il logout (ora il login torna alla lingua del dispositivo)
