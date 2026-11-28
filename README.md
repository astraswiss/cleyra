# Cleyra

L'app per le imprese di pulizia svizzere: clienti e lavori in un'unica app, in tedesco o italiano.
Un solo codice per iOS, Android e web (Expo, TypeScript, Supabase).

Documentazione del progetto: [CLAUDE.md](CLAUDE.md) (prodotto e scope), [DATABASE.md](DATABASE.md)
(tabelle e sicurezza), [PROGRESS.md](PROGRESS.md) (stato e prossimi passi).

## Cosa serve

- [Node.js](https://nodejs.org) **22.13 o più recente della serie 22**, oppure **24.3 o successivo**
  (Node 23 e 25 non sono supportati)
- Git
- Un account [Supabase](https://supabase.com) (il piano gratuito basta)
- Per provare sul telefono: l'app **Expo Go** (App Store / Play Store), in una versione che supporta
  l'**SDK 58**

## 1. Scarica il progetto

```bash
git clone https://github.com/astraswiss/cleyra.git
cd cleyra
npm install
```

## 2. Prepara Supabase

### Crea il progetto

Su Supabase crea un nuovo progetto. Nelle impostazioni "Data API" / "Data access":

| Impostazione | Valore |
| --- | --- |
| Data API | attiva |
| Concedi automaticamente l'accesso alle nuove tabelle | **disattivata** |
| Attiva automaticamente la RLS sulle nuove tabelle | attiva |

I permessi sulle tabelle vengono dati esplicitamente dalle migrazioni.

### Accesso con email

In **Authentication** il provider **Email** deve essere attivo. L'app oggi funziona con
**"Confirm email" disattivata**: dopo la registrazione si entra subito. Se la attivi, l'app mostra
"controlla la tua email", ma devi impostare in Supabase il "Site URL" a cui porta il link.

### Esegui le migrazioni

In **SQL Editor → New query** incolla ed esegui i file di [supabase/migrations](supabase/migrations),
**uno alla volta, in ordine di nome** e **una sola volta ciascuno**:

1. `20261127120000_phase1_schema.sql`
2. `20261127230000_split_names_and_addresses.sql`

Ogni esecuzione deve finire con "Success. No rows returned". La seconda migrazione rimuove due
colonne vecchie dopo averne copiato i dati: l'avviso di Supabase è previsto.

### Variabili d'ambiente

Copia il file di esempio:

```bash
cp .env.example .env.local        # Windows (PowerShell): Copy-Item .env.example .env.local
```

e compila `.env.local`:

| Variabile | Dove si trova in Supabase |
| --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | Project Settings → Data API → URL, **senza** `/rest/v1/` finale |
| `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Project Settings → API Keys → chiave `sb_publishable_…` |

```
EXPO_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxx
```

> Tutto ciò che inizia con `EXPO_PUBLIC_` finisce dentro l'app: **mai** mettere qui la chiave segreta
> o la password del database. I file `.env*.local` sono ignorati da git.

## 3. Avvia l'app

### Nel browser

```bash
npm run web
```

Si apre su <http://localhost:8081>.

### Sul telefono (Expo Go)

```bash
npm start
```

Nel terminale compare un codice QR: su **iPhone** inquadralo con la fotocamera, su **Android** dalla
schermata di Expo Go.

- Telefono e computer devono essere sulla **stessa rete Wi-Fi**. Se la rete lo impedisce, usa
  `npx expo start --tunnel`.
- Su iPhone bisogna usare **lo stesso account Expo** nel terminale (`npx expo login`) e in Expo Go.

Dopo aver modificato `.env.local`, riavvia con `npx expo start --clear`.

## 4. Controlli

| Comando | Cosa verifica |
| --- | --- |
| `npm run typecheck` | Tipi TypeScript |
| `npm run check:i18n` | `de.json` e `it.json` hanno le stesse chiavi; nessun testo fisso nelle schermate |
| `npm run test:dates` | Date, fuso `Europe/Zurich`, calendario, orari e durate |
| `npm run test:rls` | Sicurezza del database, su un Postgres locale (non serve Supabase) |
| `npm run test:rls:api` | Sicurezza sul progetto Supabase vero, tramite le API |
| `npx expo-doctor` | Configurazione di Expo |

`test:rls:api` richiede un file `.env.test.local` con la **chiave segreta**
(Project Settings → API Keys → Secret keys):

```
SUPABASE_SECRET_KEY=sb_secret_xxxxxxxx
```

Crea utenti e dati temporanei e alla fine li cancella. Quella chiave scavalca ogni regola di
sicurezza: tienila solo in quel file.

## Struttura delle cartelle

```
app/                    Schermate (Expo Router)
  (auth)/               login e registrazione
  (onboarding)/         benvenuto e creazione dell'azienda
  (app)/(drawer)/       home, calendario, clienti, impostazioni
  (app)/clients, jobs/  schede e moduli
src/
  components/           componenti riutilizzabili
  features/             logica per area (query Supabase e hook)
  lib/                  Supabase, lingue, date e orari
  locales/              de.json, it.json (tutti i testi)
  theme/                colori, spaziature, testo
supabase/migrations/    schema del database, sicurezza e funzioni
scripts/                controlli e test
```

## Problemi comuni

| Problema | Soluzione |
| --- | --- |
| "Missing Supabase settings" | Manca `.env.local` o è incompleto; poi `npx expo start --clear` |
| "permission denied" | Una migrazione non è stata eseguita |
| "already exists" nell'SQL Editor | Quella migrazione era già stata eseguita: passa alla successiva |
| Login o dati non funzionano | Controlla che l'URL non finisca con `/rest/v1/` o `/` |
| Expo Go dice che il progetto non è compatibile | Aggiorna Expo Go (serve l'SDK 58) |
| Il telefono non si collega | Stessa Wi-Fi, oppure `npx expo start --tunnel` |
| `npm audit` segnala vulnerabilità | Non usare `npm audit fix --force`: riporterebbe indietro l'SDK di Expo |
