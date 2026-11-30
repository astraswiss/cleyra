# Cleyra

> Specifica originale completa: `docs/SPEC_ORIGINALE.md`.
> Nota: la specifica descrive la Fase 1 con i dipendenti. Lo scope è stato poi
> ridotto: **Fase 1 = solo titolare**, dipendenti e inviti spostati in **Fase 1.5**.
> In caso di conflitto vale questo file.

## Prodotto

**Cleyra è l'app per le imprese di pulizia svizzere: clienti, lavori, ore e fatture QR in un'unica app, nella propria lingua.**

- **Per chi:** piccole e medie imprese di pulizia in Svizzera (1–20 dipendenti).
  Primo utente reale: Mirdita Reinigung (titolare: Mergim).
- **Utenti:** il titolare (utente principale) e i dipendenti (secondari, dalla Fase 1.5).
- **Principio guida: semplicità.** Un titolare senza competenze tecniche deve capire
  l'app in 5 minuti. Poche funzioni, fatte bene. Nel dubbio, si lascia fuori.
- **Design:** minimale e pulito, sul modello dell'app Claude (dal 30.11.2026, sostituisce lo stile
  Notion). Regole nella sezione "Design".

### Ruoli e permessi (obiettivo finale)

| Area | Titolare (owner) | Dipendente (employee) |
| --- | --- | --- |
| Calendario | Tutti i lavori | Solo i lavori assegnati a lui |
| Clienti | Accesso completo | Solo nome + indirizzo dei clienti dei suoi lavori |
| Lavori | Crea, modifica, assegna | Vede i lavori assegnati a lui |
| Preventivi / fatture (più avanti) | Sì | No |
| Impostazioni, inviti | Sì | No |

Nella **Fase 1** esiste solo il titolare. La colonna "Dipendente" arriva nella **Fase 1.5**.

## Design (regole dell'interfaccia)

Modello: l'app Claude per iPhone. Si riprendono forme, spazi e comportamento, **non** il suo logo,
le illustrazioni, i font o l'arancione. Testo grande e leggibile, spazi generosi, nessun menu complicato.

- **Un solo posto:** colori, raggi, ombre, misure e font stanno in `src/theme/`. Nelle schermate
  niente colori o misure inventate sul momento.
- **Colori:** sfondo bianco caldo, elementi bianchi sopra, **nero unico accento**; rosso solo per
  eliminare.
- **Font:** con le grazie (Source Serif 4) solo per saluto e titoli grandi (`variant="title"`);
  tutto il resto font di sistema.
- **Icone:** solo il componente `Icon` (linee sottili).
- **Barre:** galleggiano sopra il contenuto, che scorre e sfuma sotto, anche sotto l'orologio.
  Si usano solo `Screen` e `TopBar`.
- **In alto:** `RoundButton` (menu o indietro) a sinistra, titolo piccolo al centro, al massimo
  un'azione a destra.
- **In basso:** l'azione principale (aggiungi, modifica) è una sola per schermata, `FloatingAction`
  (pillola scura a destra). La ricerca è un bottone tondo a sinistra che apre `SearchBar` sopra la tastiera, con la X.
- **Liste lunghe:** righe piatte (`ListRow` con icona), senza riquadro.
- **Gruppi brevi** (un giorno, impostazioni, una scelta): riquadro bianco arrotondato (`ListGroup`)
  con linee sottili, sotto un'etichetta piccola grigia (`Section`). Un testo da solo: `GroupNote`.
- **Moduli:** i campi che vanno insieme stanno in un `ListGroup` (etichetta piccola sopra il valore,
  riga grigia quando si scrive). "Salva" ed "Elimina" restano in fondo al modulo.
- **Finestre:** per scegliere qualcosa `Sheet` (pannello dal basso con la X; al centro sul computer);
  per confermare `ConfirmDialog` (due bottoni grigi affiancati, "Elimina" in rosso).
- **Menu laterale:** voci con icona; sul telefono ha "Nuovo lavoro" in basso e si apre scorrendo
  verso destra da qualsiasi punto delle schermate principali.
- **Bottoni:** a pillola; principale nero, secondario bianco con bordo.
- **Stati vuoti:** `EmptyState` (centrato, titolo grande, testo grigio).
- **Computer:** contenuto in una colonna centrata (720), barra di scorrimento sul bordo della
  finestra. Login, onboarding e messaggi: colonna stretta e centrata (`Screen narrow`).

## Stack

- **Expo** (ultimo SDK), **TypeScript**, **Expo Router**: un solo codice per iOS, Android e web
- **Supabase:** Auth (email + password), Postgres e Row Level Security (RLS)
- **i18n** fin dal primo giorno con `i18next` + `expo-localization`.
  Fase 1: solo **tedesco (de)** e **italiano (it)**. Francese, portoghese e albanese arrivano più avanti.
- Fuso orario di riferimento: `Europe/Zurich`

### Struttura delle cartelle

```
app/                    Route di Expo Router (una cartella per area)
  (auth)/               login, registrazione
  (onboarding)/         benvenuto + passi "crea azienda"
  (app)/                area principale con menu laterale (drawer):
                        home, calendar, clients, jobs, settings
src/
  components/           componenti UI piccoli e riutilizzabili (JobCard, AskBar, Button…)
  features/             logica per area: auth, company, clients, jobs (query Supabase + hook)
  lib/                  client Supabase, setup i18n, funzioni per date/orari
  locales/              de.json, it.json (TUTTI i testi dell'interfaccia)
  theme/                colori, spaziature, tipografia
supabase/migrations/    file SQL delle migrazioni (schema + RLS + funzioni)
```

- Le **route** (`app/`) contengono solo lo schermo. Logica e accesso ai dati stanno in `src/features/`.
- I **componenti** devono restare piccoli: se un file supera ~150 righe, va diviso.

## Scope bloccato dell'MVP — Fase 1 (attuale): solo titolare

**Database** (dettagli in `DATABASE.md`)
- [x] Migrazione con `companies`, `profiles`, `memberships` (ruolo `owner`/`employee` già presente), `clients`, `jobs`
- [x] RLS su tutte le tabelle: ogni azienda vede solo i propri dati, solo l'owner scrive
- [x] Funzione sicura `create_company(company_name, company_address)`: crea l'azienda e rende l'utente `owner` in un solo passaggio

**Auth e onboarding**
- [x] Registrazione e login con email + password (Supabase Auth), logout
- [x] Al primo login senza membership si apre l'onboarding. Schermata di benvenuto con il pulsante grande "Crea la mia azienda" (il secondo pulsante "Ho un codice invito" arriva nella Fase 1.5).
- [x] Percorso azienda: una domanda per schermata con indicatore di avanzamento e pulsante "Avanti". I passi sono: nome completo → nome e indirizzo dell'azienda → lingua dell'app → fatto.
- [x] Alla fine l'utente diventa `owner` e arriva sulla home vuota con l'invito "Aggiungi il tuo primo cliente"
- [x] La lingua scelta si applica subito e viene salvata in `profiles`

**Home (layout stile chat, pronto per l'AI futura)**
- [x] In alto: pulsante menu (apre il drawer) a sinistra, avatar/impostazioni a destra
- [x] Saluto con nome e momento della giornata ("Buonasera, Mergim" / "Guten Abend, Mergim")
- [x] Card a scorrimento verticale, come messaggi in chat: "Oggi" e "Domani" con i lavori. Ogni card mostra ora, nome cliente e indirizzo. Toccandola si apre il lavoro. Se non ci sono lavori compare un messaggio vuoto amichevole.
- [x] Pulsante "Apri calendario"
- [x] In basso: la barra arrotondata "Chiedi a Cleyra…" con l'icona del microfono, **disattivata** e con il suggerimento "in arrivo". Va scritta come componente separato (`AskBar`).
- [x] Azione ben visibile "+ Nuovo lavoro"

**Funzioni del titolare**
- [x] **Calendario:** vista del mese con tutti i giorni (un cerchio grigio segna i giorni con lavori) e sotto i lavori del giorno scelto, con nome cliente e ora. Toccando un lavoro si apre. C'è un pulsante per aggiungere un lavoro, che parte dal giorno scelto. (Cambiato il 28.11.2026: la vista mese + giorno sostituisce le viste giorno e settimana.)
- [x] **Clienti:** lista con ricerca, creazione, modifica ed eliminazione (con conferma)
- [x] **Lavori:** creazione e modifica con cliente (picker), titolo, data, ora di inizio, durata e note. Il dettaglio mostra l'indirizzo, che si apre nelle mappe. Eliminazione con conferma (aggiunta il 28.11.2026, serve anche per poter eliminare un cliente).
- [x] **Impostazioni:** nome e indirizzo dell'azienda, nome del titolare, lingua, logout

**Navigazione**
- [x] Menu laterale (drawer) aperto dal pulsante in alto a sinistra, senza tab in basso: Home, Calendario, Clienti, Impostazioni
- [x] Su web desktop il drawer resta aperto come sidebar

**Qualità**
- [x] Stati di caricamento e stati vuoti in ogni schermata
- [x] Messaggi di errore chiari e tradotti
- [x] Funziona bene su un telefono piccolo e su web desktop
- [x] `README.md`: setup di Supabase (variabili d'ambiente, come eseguire la migrazione), come avviare l'app su telefono (Expo Go) e su web

## Definizione di "fatto" (Fase 1)

La Fase 1 è finita quando:
1. Un nuovo utente si registra, completa l'onboarding in meno di 2 minuti e arriva sulla home come `owner`.
2. Il titolare può creare, modificare, cercare ed eliminare clienti, e creare e modificare lavori che compaiono nella home (Oggi/Domani) e nel calendario (mese e giorno).
3. **Test RLS con due aziende:** l'utente dell'azienda A non può leggere né modificare nessun dato dell'azienda B, né dall'app né con chiamate dirette all'API Supabase.
4. Un utente senza membership non può scriversi da solo una membership. L'unica strada per diventare owner è `create_company`.
5. Nel codice non ci sono testi dell'interfaccia scritti fissi: `de.json` e `it.json` hanno le stesse chiavi e cambiando lingua cambia tutta l'interfaccia.
6. L'app gira su Expo Go (iOS o Android) e su web, e ogni schermata è usabile sia su un telefono piccolo sia su desktop.
7. Seguendo il `README.md`, una persona nuova riesce ad avviare il progetto da zero.

## Ordine di lavoro

1. Setup del progetto Expo + TypeScript + Expo Router, tema, i18n (de/it) e client Supabase
2. **[critico]** Migrazione del database: tabelle, RLS e `create_company` + test RLS con due aziende
3. **[critico]** Auth (registrazione, login, logout) + onboarding del titolare
4. Navigazione con drawer (sidebar su desktop)
5. Home in stile chat con `AskBar` disattivata
6. Clienti (lista, ricerca, CRUD)
7. Lavori (creazione, modifica, dettaglio)
8. Calendario (vista mese con i lavori del giorno scelto)
9. Impostazioni
10. Passata di qualità (stati vuoti e di caricamento, errori, schermi piccoli e desktop) + `README.md`

## Fuori scope

**Non si costruisce nella Fase 1:**
- Inviti, onboarding del dipendente, vista del dipendente, lista dei membri del team e assegnazione dei dipendenti ai lavori (→ **Fase 1.5**)
- Preventivi, fatture, PDF, invio o ricezione di email, ore dei dipendenti, assistente AI (c'è solo la barra disattivata), pagamenti, notifiche, lingue oltre a de/it, dark mode, analytics

**Fuori dall'MVP in generale:** contabilità, buste paga, chat interna, portale clienti, magazzino, integrazioni con altri software.

## Punti critici (serve Opus o attenzione extra)

- **Schema del database + RLS**: ogni errore qui fa vedere dati di un'azienda a un'altra
- **`create_company`** (Fase 1) e **`accept_invite(code)`** (Fase 1.5): sono funzioni `security definer` che creano membership, quindi vanno scritte con molta cura
- **Auth e onboarding**: redirect corretti (non loggato → login; loggato senza membership → onboarding; con membership → home)
- **Fase 1.5:** policy RLS per il dipendente (solo i lavori assegnati e solo nome e indirizzo dei clienti di quei lavori)

## Decisioni già prese (da non rimettere in discussione)

**Non costruire nessuna di queste ora.**

- **Membership e ruoli:** `memberships.role` ha `owner` | `employee` già dalla Fase 1, anche se nella Fase 1 esiste solo `owner`. Così nella Fase 1.5 non si rifà niente.
- **Email (Fasi 2 + 4):** c'è un modulo email separato che l'app chiama con `sendEmail(company, to, subject, body, attachment)`.
  - **Invio, di default:** passa da un servizio tipo Resend, da un indirizzo Cleyra. Come mittente si vede il nome dell'azienda e il Reply-To è l'email dell'azienda, quindi non serve nessuna configurazione. In via opzionale l'azienda può verificare il proprio dominio con record DNS.
  - **Ricezione:** ogni azienda ha un indirizzo tipo `company@in.cleyra.ch` e imposta l'inoltro una volta sola. Un webhook salva le email in arrivo.
  - **Più avanti:** "Accedi con Google / Microsoft" (OAuth) e preset per gli altri provider con IMAP/SMTP compilati in automatico. **Non chiedere mai all'utente di scrivere a mano le impostazioni SMTP.**
- **Login ed email aziendale sono indipendenti:** il login identifica la persona, mentre l'email aziendale è un'impostazione dell'azienda.
- **Fatture e preventivi (Fasi 2–3):**
  - **Generazione PDF:** i PDF li genera un servizio separato che usa Typst sul server (template + dati JSON → PDF con QR-bill svizzera). L'app chiede solo il PDF.
  - **Personalizzazione per azienda:** logo, colore d'accento, testo del piè di pagina, dati bancari (IBAN) e la scelta tra 2–3 layout fissi. Nessun editor libero drag-and-drop.
  - **Layout 1** = il design attuale della fattura di Mirdita Reinigung.
- **Righe della fattura:** righe generiche con descrizione libera su più righe, quantità, unità (pauschal, Std, Stk, m²), prezzo unitario e totale. Titoli di gruppo e sconto sono opzionali. L'IVA (MWST) si attiva o disattiva per azienda. Ogni azienda ha un catalogo servizi (es. "Endreinigung 3.5 Zi – 450.–") per scegliere le righe velocemente.
- **Assistente (Fase 6):**
  - **Modello e strumenti:** il modello AI si usa via API con strumenti come `create_job`, `move_job`, `create_invoice`, `get_last_invoices(client)` e `find_client`.
  - **Conferma:** mostra sempre una card di bozza e agisce solo dopo che l'utente tocca Conferma. Se un cliente è ambiguo o non esiste, chiede. "Come sempre" vuol dire copiare l'ultima fattura del cliente dopo averla controllata.
  - **Home della chat:** prima del primo messaggio mostra le card di oggi e domani. Durante la chat compare una piccola barra fissa "Oggi · N lavori" che si espande nella vista del giorno. "Nuova chat" riporta alla home.
  - **Cronologia:** le chat finiscono nella lista "Recenti" del drawer e vengono cancellate dopo 30 giorni. I dati veri stanno sempre nell'app, mai solo nella chat.
- **Distribuzione:** si parte con web + Expo Go / TestFlight / APK Android diretto per Mirdita. App Store e Play Store arrivano più avanti, senza pagamenti in-app (gli abbonamenti si vendono sul sito).

## Roadmap dopo l'MVP

- **Fase 1.5 – Dipendenti:**
  - tabelle `invites` e `job_assignees`
  - funzione `accept_invite(code)`
  - onboarding del dipendente (codice o link `cleyra://invite/CODE` / equivalente web → "Stai entrando in **[Azienda]**" → conferma → nome → lingua)
  - "Invita dipendente" nelle impostazioni (codice + link condivisibile: share sheet su mobile, copia su web) e lista dei membri del team
  - assegnazione dei dipendenti ai lavori (selezione multipla)
  - vista del dipendente: home, calendario e dettaglio lavoro solo con i lavori assegnati; impostazioni con nome, lingua e logout; menu con Home, Calendario e Impostazioni
  - RLS per il dipendente
- **Fase 2 – Preventivi:** creazione del preventivo, PDF, invio via email (Resend, Reply-To = email aziendale)
- **Fase 3 – Fatture QR:** fattura da preventivo o da lavoro, QR-bill svizzera, invio via email, fatture ricorrenti
- **Fase 4 – Email in arrivo:** inoltro dell'email aziendale dentro l'app
- **Fase 5 – Ore dei dipendenti:** i dipendenti registrano le ore per lavoro, il titolare vede i totali
- **Fase 6 – Assistente:** la barra della home si collega a un assistente AI (testo + voce). Propone azioni come card e non cambia mai i dati senza Conferma.

**Idee per dopo:** stanno in `PROGRESS.md`, sezione "Idee per dopo".

## Regole di lavoro

- Costruisci **solo** quello che c'è nella fase attuale (sopra: Fase 1).
- Se una funzione sembra utile ma non è nella fase attuale, **non costruirla**: aggiungila a "Idee per dopo" in `PROGRESS.md` e dimmelo.
- **Tutti i testi dell'interfaccia passano dalle chiavi i18n** (`src/locales/de.json`, `it.json`). Niente stringhe scritte fisse.
- **Ogni tabella con dati aziendali ha `company_id` e RLS**, così ogni azienda vede solo i propri dati.
- Le membership non si scrivono mai direttamente dal client: si passa solo da funzioni sicure del database.
- Componenti piccoli e codice leggibile: meglio semplice che furbo.
- Il codice e i nomi tecnici (tabelle, funzioni, chiavi i18n) sono in inglese.
- A fine task aggiorna le checkbox qui sopra e `PROGRESS.md`.
- Spiega le modifiche allo sviluppatore in parole semplici.
