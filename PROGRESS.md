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

- **Passo 4 – navigazione:**
  - `app/(app)/_layout.tsx` = Stack con dentro il drawer `app/(app)/(drawer)/` (Home, Calendario,
    Clienti, Impostazioni)
  - Telefono: pulsante menu in alto a sinistra (`MenuButton`). Web da 900px di larghezza: sidebar
    sempre aperta (`useHasSidebar`, `sidebarBreakpoint` in `src/theme/`)
  - Calendario, Clienti e Impostazioni sono schermate provvisorie "In arrivo"
  - Verificato nel browser (360×640 e 1280×800, anche ridimensionando): 21 controlli di navigazione
    passati, test di registrazione/onboarding ancora verde
  - **Non ancora provato:** menu e gesti su Expo Go

- **Passo 5 – home in stile chat:**
  - Menu e avatar in alto, saluto con ora svizzera, card "Oggi" e "Domani", invito al primo cliente,
    "Apri calendario", in basso "+ Nuovo lavoro" e `AskBar` disattivata
  - Date e orari in `src/lib/dates.ts` (Europe/Zurich, senza `Intl`): `npm run test:dates`
  - I lavori si ricaricano ogni volta che la home torna visibile (`src/lib/useFocusQuery.ts`)
  - `jobs/new` e `jobs/[id]` sono schermate provvisorie (passo 7)
  - Il logout è stato spostato nelle Impostazioni (provvisorie)
  - Verificato nel browser con lavori veri nel database (26 controlli), anche con browser in un altro
    fuso orario e senza rete; test di navigazione e onboarding ancora verdi
  - Provata dal titolare del progetto sul telefono (27.11.2026): feedback positivo

- **Passo 6 – clienti:**
  - Lista con ricerca (ignora maiuscole e accenti; trova nome, indirizzo, telefono anche senza spazi,
    email), `app/(app)/(drawer)/clients.tsx`
  - Nuovo / modifica in `app/(app)/clients/`, logica in `src/features/clients/`
  - Eliminazione con conferma (`ConfirmDialog`); un cliente con lavori non si può eliminare e
    compare un messaggio chiaro
  - La lista carica tutti i clienti anche oltre le 1000 righe per richiesta di Supabase
  - Verificato nel browser sul database vero; test dei passi precedenti ancora verdi
- **Nome/ditta e indirizzi divisi (Opus, 28.11.2026):**
  - Cliente: "Nome e cognome" e "Azienda" (almeno uno dei due), via, NPA e località separati;
    tutto il resto facoltativo. Lista e home mostrano l'azienda se c'è, sotto la persona
  - Anche l'indirizzo dell'azienda del titolare (onboarding) è diviso in via, NPA e località
  - Migrazione `20261127230000_split_names_and_addresses.sql`, applicata al progetto Supabase;
    i dati esistenti sono stati spostati (nome → `contact_name`, indirizzo → `street`)
  - Test RLS locali (63) e via API passati; test nel browser di clienti, onboarding, home e menu passati
  - Provato dal titolare sul telefono: funziona
  - Da fare al passo 9: nelle impostazioni completare NPA e località dell'azienda
    (ora c'è solo la via, spostata dal vecchio campo unico)

- **Passo 7 – lavori:**
  - `jobs/new`, `jobs/[id]` (dettaglio) e `jobs/[id]/edit`; logica in `src/features/jobs/`
  - Obbligatori: cliente, titolo, data (parte da oggi). Facoltativi: ora, durata, note
  - Cliente scelto da una lista con ricerca, con "+ Nuovo cliente" senza perdere il modulo
  - Data con calendario proprio (`MonthGrid`, uguale su telefono e web); ora scritta a mano ("830" →
    08:30); durata in ore ("1,5", "1:30" o pulsanti rapidi), `src/lib/time.ts`
  - Indirizzo nel dettaglio: apre Apple Maps su iPhone, Google Maps altrove
  - Eliminazione con conferma (aggiunta su richiesta); `DeleteAction` usato anche per i clienti
  - Verificato nel browser sul database vero (45 controlli) e test precedenti ancora verdi
  - Provato dal titolare sul telefono (28.11.2026): funziona tutto
  - Aggiunti orari rapidi 07:00 / 13:00 / 18:00 (`TimeField`); il campo resta vuoto di default,
    scelta voluta per non salvare orari sbagliati in aziende con turni diversi

- **Passo 8 – calendario:**
  - Vista mese + giorno (scelta dal titolare al posto di giorno/settimana): puntino sui giorni con
    lavori, sotto i lavori del giorno scelto, "Oggi", "+ Nuovo lavoro" che parte dal giorno scelto
  - `app/(app)/(drawer)/calendar.tsx`, `src/features/calendar/useCalendar.ts`; il calendario
    `MonthGrid` è lo stesso usato per scegliere la data nel modulo lavoro
  - I lavori si caricano a pagine, anche oltre 1000 in un mese
  - Verificato nel browser sul database vero (27 controlli) e test precedenti ancora verdi
  - Provato dal titolare sul telefono: i puntini davano fastidio. Ora **niente puntini**: i giorni con
    lavori hanno un cerchio grigio (numero in grassetto), il selezionato è nero, oggi ha il bordo; più
    spazio tra le righe

- **Passo 9 – impostazioni:**
  - Nome e indirizzo dell'azienda (via, NPA, località) e nome del titolare, salvati insieme;
    obbligatori solo i due nomi
  - Lingua: si applica e si salva subito; se il salvataggio fallisce torna quella di prima
  - Logout in fondo; `src/features/settings/`
  - Corretti due difetti: (1) un ricaricamento fallito del profilo non porta più alla schermata di
    errore; (2) una risposta lenta e vecchia non riporta più l'app alla lingua precedente
    (`AuthProvider`). Sul web ora la lingua/il giorno selezionato è segnalato ai lettori di schermo
  - Verificato nel browser sul database vero (30 controlli), anche senza rete; tutti i test
    precedenti ancora verdi
  - **Non ancora provato:** sul telefono

- **Passo 10 – qualità e README (28.11.2026):**
  - Android: i campi in basso non restano più coperti dalla tastiera (`behavior="padding"`), da
    ricontrollare su un telefono Android
  - Pagine "non trovata" e di errore tradotte al posto di quelle inglesi di Expo
    (`app/+not-found.tsx`, `CrashScreen`); sul web la pagina dichiara la lingua giusta
  - `npm run check:i18n` ora fallisce anche se c'è testo fisso in una schermata
  - Testo segnaposto della ricerca clienti accorciato (veniva tagliato)
  - `README.md` scritto e provato da una cartella vuota (installazione, controlli, web, telefono)
  - Tutte le schermate controllate in de e it a 320×568 e 1280×800: niente che esce dallo schermo,
    nessun testo nell'altra lingua

- **Nuovo stile come l'app Claude (30.11.2026, richiesta del titolare):**
  - Regole in `CLAUDE.md`, sezione "Design" (sostituiscono lo stile Notion); colori, raggi, ombra e
    font con le grazie in `src/theme/`, icone a linee sottili
  - Barre che galleggiano (`Screen`, `TopBar`): il contenuto scorre e sfuma sotto, anche sotto
    l'orologio. Bottoni tondi in alto, azione principale a pillola scura in basso
  - Clienti: ricerca dal bottone con la lente in basso. Moduli e impostazioni a gruppi. Nuovi pannelli
    di scelta, finestra di conferma e menu laterale (con "Nuovo lavoro")
  - Il menu si apre scorrendo da tutto lo schermo (solo nell'app sul telefono)
  - Verificato nel browser con dati finti (da 320 a 1280 px), anche aprendo menu, pannelli, conferma e
    onboarding; build iOS, Android e web ok, Expo Doctor 20/20
  - Approvato dal titolare e unito a `main`

- **Controllo generale (30.11.2026, richiesta del titolare):**
  - Tutte le funzioni provate nel browser sul database vero (23 passaggi: accesso, onboarding,
    clienti, lavori, calendario, impostazioni, lingua, senza rete, telefono e computer) con un account
    di prova poi cancellato. Test RLS locali e via API passati
  - Corretti, sul computer: barra di scorrimento clienti in mezzo allo schermo e barre coperte dalla
    sfumatura; login e onboarding troppo larghi
  - Corretti anche: toccando l'etichetta di un campo ora si scrive; le icone non vengono più lette
    dagli screen reader e si caricano prima della prima schermata
  - `useHasSidebar` rinominato in `useIsDesktop`
  - `npm audit`: 3 segnalazioni medie negli strumenti di Expo; non si corregge (riporterebbe indietro
    l'SDK, vedi README)

## Definizione di "fatto" della Fase 1 – stato

| # | Punto | Stato |
| --- | --- | --- |
| 1 | Registrazione e onboarding in meno di 2 minuti, arrivo come `owner` | ok nel browser (test automatico: non misura il tempo di una persona) |
| 2 | Clienti (crea, modifica, cerca, elimina) e lavori in home e calendario | ok, riprovato il 30.11 |
| 3 | Test RLS con due aziende, anche via API | ok (63 controlli locali, 21 via API) |
| 4 | Nessuna membership scritta dal client; owner solo con `create_company` | ok |
| 5 | Nessun testo fisso, de/it con le stesse chiavi, tutta l'interfaccia cambia | ok |
| 6 | Expo Go e web; schermate usabili su telefono piccolo e desktop | ok: web provato (30.11), Expo Go provato dal titolare |
| 7 | Una persona nuova avvia il progetto seguendo il `README.md` | provato da cartella vuota; **non** con un progetto Supabase nuovo né da un'altra persona |

## Branch attuale
`main`

## Prossimo passo
La Fase 1 è conclusa. Prima di iniziare la fase successiva:
1. Decidere l'ordine: Fase 1.5 (dipendenti) come da roadmap, oppure prima preventivi, fatture ed
   email (sono le funzioni con cui Mergim potrà provare l'app).
2. Pianificare la fase scelta con Opus (punto critico).

Rimandato:
- Mergim prova l'app quando ci saranno email e fatture (scelta del titolare, 30.11.2026): ora non
  avrebbe abbastanza da provare
- Alla fine: icona di Cleyra in `assets/` al posto di quelle provvisorie di Expo (serve il logo)

## Da ricordare nei prossimi passi
- Conferma email: ora è **disattivata** nel progetto Supabase. Se la si attiva, la registrazione mostra
  già "controlla la tua email"; il link di conferma però porta al "Site URL" di Supabase, da configurare.
- Fase 1.5 (dipendenti, inviti, RLS del dipendente) è un **punto critico**: usare Opus.
- I test end-to-end nel browser usati durante lo sviluppo non sono nel progetto.

## Idee per dopo
- Sul computer il menu laterale sparisce aprendo un cliente o un lavoro: tenerlo sempre visibile
- Salvare nel progetto i test automatici nel browser (ora si riscrivono ogni volta)
- Trascinare verso il basso per aggiornare (home, calendario, clienti), solo nell'app sul telefono
- **Ragione sociale** dell'azienda (es. "Mirdita Reinigung GmbH") oltre al nome normale ("Mirdita"):
  serve per fatture e preventivi (Fase 2–3). Idea: colonna `legal_name` facoltativa in `companies`,
  si compila nelle impostazioni; se vuota si usa il nome. Nell'onboarding NON si chiede, per restare veloce.
  Tocca il database → punto critico.
- "Password dimenticata?" nel login (reset via email)
- Ricordare l'ultima lingua scelta anche dopo il logout (ora il login torna alla lingua del dispositivo)
- Dalla scheda cliente: chiamare il numero, scrivere un'email, aprire l'indirizzo nelle mappe
- Avvisare se si esce da un modulo con modifiche non salvate
- Orario di inizio abituale scelto da ogni azienda nelle impostazioni, già compilato nei nuovi lavori
  (serve una colonna in `companies` → punto critico)
- **Rivedere l'aspetto del calendario** (28.11.2026): così com'è non convince del tutto il titolare,
  si tiene per ora. Già provati: puntini nel riquadro (soffocati), puntino sotto un cerchio, cerchio
  grigio senza puntini (attuale). Tenere conto che su telefoni piccoli i lavori del giorno stanno sotto
  il mese e si vedono scorrendo (`src/components/MonthGrid.tsx`)
