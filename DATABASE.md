# Cleyra – Database

Supabase Postgres. Tutte le migrazioni stanno in `supabase/migrations/`.
Regola base: **ogni azienda vede solo i propri dati**. Tutte le tabelle con dati
aziendali hanno `company_id` e Row Level Security (RLS) attiva.

**Impostazioni del progetto Supabase (Data access):**
- Data API: attiva
- "Grant API access to new tables automatically": **disattiva**
- "Enable RLS on new tables automatically": attiva

Di conseguenza ogni migrazione deve dare i permessi in modo esplicito: `grant select, insert, update, delete` sulle tabelle solo al ruolo `authenticated` (mai ad `anon`) e `grant execute` sulle funzioni solo ad `authenticated`. Senza questi grant l'app riceve "permission denied".

## Fase 1 (attuale)

### `companies`
| Colonna | Tipo | Note |
| --- | --- | --- |
| id | uuid PK | default `gen_random_uuid()` |
| name | text not null | nome normale dell'azienda (es. "Mirdita") |
| street | text | via e numero |
| postal_code | text | NPA / PLZ (max 10) |
| city | text | località / Ort |
| created_at | timestamptz | default `now()` |

### `profiles`
| Colonna | Tipo | Note |
| --- | --- | --- |
| id | uuid PK | = `auth.users.id` (FK, on delete cascade) |
| full_name | text | |
| language | text not null | `'de'` \| `'it'` (check), default `'de'` |
| created_at | timestamptz | default `now()` |

Il profilo è personale, cioè non appartiene a un'azienda, quindi qui non c'è `company_id`.

### `memberships`
| Colonna | Tipo | Note |
| --- | --- | --- |
| id | uuid PK | |
| company_id | uuid not null | FK → companies, on delete cascade |
| user_id | uuid not null | FK → auth.users, on delete cascade |
| role | text not null | `'owner'` \| `'employee'` (check) |
| created_at | timestamptz | default `now()` |

- Vincolo `unique (company_id, user_id)`.
- Il ruolo `employee` esiste già, ma viene usato solo dalla Fase 1.5.

### `clients`
| Colonna | Tipo | Note |
| --- | --- | --- |
| id | uuid PK | |
| company_id | uuid not null | FK → companies, on delete cascade |
| contact_name | text | persona: nome e cognome ("Name") |
| company_name | text | ditta del cliente ("Firma") |
| display_name | text, **generata** | `company_name` se c'è, altrimenti `contact_name`. Si usa per liste e ordinamento; non si scrive mai |
| street | text | via e numero |
| postal_code | text | NPA / PLZ (max 10) |
| city | text | località / Ort |
| phone | text | |
| email | text | |
| notes | text | |
| created_at | timestamptz | default `now()` |

- Vincolo: serve **almeno uno** tra `contact_name` e `company_name` (non vuoti). Tutto il resto è facoltativo.
- Indice su `(company_id, display_name)` per la lista ordinata.

### `jobs`
| Colonna | Tipo | Note |
| --- | --- | --- |
| id | uuid PK | |
| company_id | uuid not null | FK → companies, on delete cascade |
| client_id | uuid not null | FK composta `(client_id, company_id)` → `clients (id, company_id)` |
| title | text not null | |
| date | date not null | data locale (Europe/Zurich) |
| start_time | time | ora locale |
| duration_minutes | int | check > 0 |
| notes | text | |
| created_at | timestamptz | default `now()` |

- Indice su `(company_id, date)` per la home e il calendario.
- Il cliente deve essere della stessa azienda del lavoro: lo garantisce la FK composta
  (per questo `clients` ha anche `unique (id, company_id)`).
- La FK è `on delete no action`: un cliente che ha ancora lavori **non si può cancellare**
  (l'app deve chiedere di cancellare prima i lavori), ma cancellare un'intera azienda
  elimina a cascata clienti e lavori. Con `restrict` questa cascata fallirebbe.
- Limiti di lunghezza sui testi (nomi 200, via 500, NPA 10, località 100, note 5000 caratteri) e
  `duration_minutes` tra 1 e 1440.

### Relazioni
```
auth.users 1─1 profiles
auth.users 1─n memberships n─1 companies
companies  1─n clients 1─n jobs
companies  1─n jobs
```

## Fase 1.5 (non costruire ora)

### `invites`
id, company_id, code (6 caratteri leggibili, unique, senza caratteri ambigui come 0/O/1/I),
created_by (FK auth.users), expires_at, used_by, used_at.

### `job_assignees`
job_id (FK → jobs, cascade), user_id (FK → auth.users), **company_id** (aggiunto
rispetto alla specifica, per rispettare la regola "ogni tabella ha company_id" e
semplificare la RLS). PK `(job_id, user_id)`.

## Funzioni del database

Sono funzioni `security definer` con `search_path` fisso. Sono **l'unico modo** per creare membership.

Migrazioni, in ordine:
1. `supabase/migrations/20261127120000_phase1_schema.sql`: schema iniziale.
2. `supabase/migrations/20261127230000_split_names_and_addresses.sql`: nome/ditta dei clienti e
   indirizzi divisi in via, NPA e località. I dati esistenti passano in `contact_name` e `street`.

- **`create_company(company_name, company_street, company_postal_code, company_city)`** (Fase 1)
  - Dall'app: `supabase.rpc('create_company', { company_name, company_street, company_postal_code, company_city })`.
    I campi dell'indirizzo sono facoltativi.
  - Fallisce se l'utente non è autenticato (`not_authenticated`) o ha già una membership
    (`already_member`). Un lock per utente impedisce che due chiamate in parallelo creino due aziende.
  - Crea la riga in `companies` e la membership `owner` per `auth.uid()`.
  - Restituisce l'id dell'azienda.
- **`accept_invite(code)`** (Fase 1.5)
  - Controlla che il codice esista, non sia scaduto e non sia già stato usato.
  - Crea la membership `employee` e segna l'invito come usato (`used_by`, `used_at`), tutto nella stessa transazione.
- **Funzioni di supporto per la RLS**, anche queste `security definer` per evitare la ricorsione sulle policy di `memberships`.
  Stanno nello schema `private`, che la Data API non espone:
  - `private.is_member(company_id)`: l'utente fa parte di quell'azienda.
  - `private.is_owner(company_id)`: l'utente è owner di quell'azienda.

Il profilo viene creato dal trigger `on_auth_user_created` su `auth.users` quando l'utente
si registra (prende `full_name` e `language` dai metadati della registrazione, se ci sono).
L'app non crea profili: li legge e li aggiorna (`update`, non `upsert`).

## Permessi (grant)

- `anon` (non loggato): **nessun** accesso a tabelle o funzioni.
- `authenticated`: `select` dove serve; `insert`/`delete` solo su `clients` e `jobs`;
  `update` **solo su colonne precise** (mai `id`, `company_id`, `created_at`, `display_name`);
  su `memberships` solo `select`; `execute` solo su `create_company` e sugli helper RLS.
- `service_role` (chiave segreta, solo server e script): tutto, e ignora la RLS.

## Regole RLS

| Tabella | Lettura | Scrittura |
| --- | --- | --- |
| profiles | il proprio profilo; (1.5) i profili dei colleghi della stessa azienda | solo il proprio profilo |
| companies | i membri dell'azienda | update: solo l'owner · insert: solo tramite `create_company` |
| memberships | le proprie membership; l'owner vede quelle della sua azienda | **nessuna scrittura diretta** (solo funzioni) |
| clients | l'owner della company · (1.5) il dipendente, solo i clienti dei lavori a lui assegnati | solo l'owner |
| jobs | l'owner della company · (1.5) il dipendente, solo i lavori a lui assegnati | solo l'owner |
| invites (1.5) | l'owner | l'owner crea e cancella; l'uso passa solo da `accept_invite` |
| job_assignees (1.5) | l'owner; il dipendente vede le proprie righe | solo l'owner |

**Fase 1.5, limite per il dipendente:** sui clienti deve vedere solo nome e indirizzo.
Con la RLS si limitano le righe, non le colonne, quindi servirà una view o una funzione
che esponga solo quei due campi. La decisione va presa all'inizio della Fase 1.5.

**Test obbligatorio:** due aziende, A e B. Si verifica che l'utente di A non possa
leggere né modificare nulla di B (select, insert, update e delete su ogni tabella), e
che un utente senza membership non possa inserirsi da solo in `memberships`.

- `npm run test:rls`: esegue le migrazioni vere su un Postgres locale (PGlite) con una copia
  minima di `auth` di Supabase, e prova oltre 50 attacchi. Non serve nessun progetto.
- `npm run test:rls:api`: stessi controlli principali contro il progetto Supabase vero,
  tramite le API pubbliche. Crea 3 utenti temporanei e alla fine cancella tutto.
  Serve `SUPABASE_SECRET_KEY` in `.env.test.local`.
- Ogni nuova migrazione che tocca tabelle o policy deve far passare entrambi.
