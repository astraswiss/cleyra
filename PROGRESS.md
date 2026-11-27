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

## Branch attuale
`main`

## Prossimo passo
Fase 1, passo 2: migrazione del database, RLS e `create_company` + test con due aziende.
È un **punto critico** e va fatto con Opus.

## Da ricordare nei prossimi passi
- Prima del passo 3 serve `.env.local` (copia di `.env.example`) con URL e chiave publishable di Supabase.
- Passo 3: decidere se Supabase chiede la conferma email. Il client ora non legge la sessione dai link
  (`detectSessionInUrl: false`).
- Passo 4: il drawer si importa da `expo-router/drawer`; servono `react-native-gesture-handler`,
  `react-native-reanimated` e `react-native-worklets`.
- Passo 10: scrivere il `README.md`; sostituire le icone provvisorie di Expo in `assets/`.

## Idee per dopo
- (vuoto)
