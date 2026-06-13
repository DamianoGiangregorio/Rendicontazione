# Rendicontazione Corsi

App completa per rendicontare corsi di formazione: gestione commesse, ore, fatturazione e sincronizzazione Google Calendar.

## Stack

- **Backend**: Node.js + Express + Prisma ORM
- **Database**: SQLite (sviluppo) → PostgreSQL (produzione)
- **Auth**: Google OAuth 2.0 (Passport.js)
- **Google Calendar**: googleapis SDK
- **Frontend**: React + Vite + TailwindCSS
- **Session**: express-session + connect-sqlite3

## Struttura

```
rendicontazione/
├── backend/
│   ├── src/
│   │   ├── routes/         # corsi, fatture, eventi, auth, calendar
│   │   ├── middleware/      # auth guard
│   │   └── app.js          # entry point
│   ├── prisma/
│   │   └── schema.prisma
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # UI riutilizzabili
│   │   ├── pages/          # Dashboard, Corsi, Fatture, Calendario
│   │   ├── hooks/          # useCorsi, useFatture, useCalendar
│   │   └── lib/            # api client, helpers
│   └── package.json
└── docker-compose.yml      # per produzione con PostgreSQL
```

## Setup rapido

### 1. Google OAuth — crea le credenziali

1. Vai su https://console.cloud.google.com
2. Crea un nuovo progetto
3. Abilita **Google Calendar API** e **Google+ API**
4. Credenziali → Crea credenziali → ID client OAuth 2.0
5. Tipo: **Applicazione web**
6. URI di reindirizzamento autorizzati: `http://localhost:3001/auth/google/callback`
7. Copia **Client ID** e **Client Secret**

### 2. Configura le variabili d'ambiente

```bash
cp backend/.env.example backend/.env
# Modifica backend/.env con le tue credenziali Google
```

### 3. Installa e avvia

```bash
# Backend
cd backend
npm install
npx prisma migrate dev --name init
npm run dev

# Frontend (nuovo terminale)
cd frontend
npm install
npm run dev
```

L'app sarà disponibile su **http://localhost:5173**
Il backend gira su **http://localhost:3001**

## Variabili d'ambiente (backend/.env)

```env
DATABASE_URL="file:./dev.db"
GOOGLE_CLIENT_ID=il_tuo_client_id
GOOGLE_CLIENT_SECRET=il_tuo_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3001/auth/google/callback
SESSION_SECRET=una_stringa_segreta_lunga
FRONTEND_URL=http://localhost:5173
```

## Deploy in produzione

```bash
# Con Docker
docker-compose up -d
```

Aggiorna `DATABASE_URL` con l'URL PostgreSQL e cambia `FRONTEND_URL` con il dominio reale.
