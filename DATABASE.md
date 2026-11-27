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
| name | text not null | |
| address | text | |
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
| name | text not null | |
| address | text | |
| phone | text | |
| email | text | |
| notes | text | |
| created_at | timestamptz | default `now()` |

### `jobs`
| Colonna | Tipo | Note |
| --- | --- | --- |
| id | uuid PK | |
| company_id | uuid not null | FK → companies, on delete cascade |
| client_id | uuid not null | FK → clients (on delete restrict: chiedere prima di cancellare un cliente che ha lavori) |
| title | text not null | |
| date | date not null | data locale (Europe/Zurich) |
| start_time | time | ora locale |
| duration_minutes | int | check > 0 |
| notes | text | |
| created_at | timestamptz | default `now()` |

- Indice su `(company_id, date)` per la home e il calendario.
- Il `client_id` deve appartenere alla stessa `company_id`. Va controllato con un vincolo o un trigger.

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

- **`create_company(name, address)`** (Fase 1)
  - Fallisce se l'utente non è autenticato o ha già una membership.
  - Crea la riga in `companies` e la membership `owner` per `auth.uid()`.
  - Restituisce l'id dell'azienda.
- **`accept_invite(code)`** (Fase 1.5)
  - Controlla che il codice esista, non sia scaduto e non sia già stato usato.
  - Crea la membership `employee` e segna l'invito come usato (`used_by`, `used_at`), tutto nella stessa transazione.
- **Funzioni di supporto per la RLS**, anche queste `security definer` per evitare la ricorsione sulle policy di `memberships`:
  - `is_member(company_id)`: l'utente fa parte di quell'azienda.
  - `is_owner(company_id)`: l'utente è owner di quell'azienda.

Il profilo viene creato da un trigger su `auth.users` quando l'utente si registra, oppure con un upsert durante l'onboarding.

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
