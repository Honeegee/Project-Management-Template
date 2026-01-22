# Pililokal MVP - Setup Guide

Simple step-by-step setup for the Pililokal project management dashboard.

---

## What You Need

- **Node.js 18+** - [Download here](https://nodejs.org/)
- **Docker Desktop** - [Download here](https://www.docker.com/products/docker-desktop/)
- **Git** - [Download here](https://git-scm.com/)

---

## Quick Setup (5 minutes)

### Step 1: Clone & Install

```bash
git clone <repository-url>
cd pililokal-mvp
npm install
```

### Step 2: Start the App

**Windows:**
```bash
dev-local.bat
```

**Mac/Linux:**
```bash
# Start database
docker compose up postgres -d

# Wait for database to be ready (about 10 seconds)
# Then run the app
npx prisma db push && npm run dev:turbo
```

### Step 3: Open the App

Go to **http://localhost:3000** in your browser.

Done! You're ready to use the app.

---

## Setup Options Explained

| Option | Speed | Best For |
|--------|-------|----------|
| **Hybrid Mode** (Recommended) | Fast | Daily development on Windows |
| Full Docker | Slow | Consistent environment, CI/CD |
| Full Local | Fast | Mac/Linux users |

### Option 1: Hybrid Mode (Recommended)

Database runs in Docker, app runs locally. Best hot reload speed.

```bash
# Windows
dev-local.bat

# Mac/Linux
docker compose up postgres -d
npm run dev:turbo
```

### Option 2: Full Docker

Everything runs in Docker. Slower on Windows due to file watching.

```bash
docker-compose --profile dev up
```

### Option 3: Full Local (No Docker)

You need PostgreSQL installed locally.

```bash
# Create database first (see Database Setup below)
cp .env.example .env.local
# Edit .env.local with your database credentials
npx prisma db push
npm run dev:turbo
```

---

## Environment Setup

### Default Credentials (Docker)

When using Docker, these are pre-configured:

| Setting | Value |
|---------|-------|
| Database Host | `localhost` |
| Database Port | `5432` |
| Database Name | `pililokal_db` |
| Username | `pililokal` |
| Password | `pililokal_password` |

### Custom Setup

1. Copy the example file:
   ```bash
   cp .env.example .env.local
   ```

2. Edit `.env.local`:
   ```env
   DATABASE_URL="postgresql://pililokal:pililokal_password@localhost:5432/pililokal_db"
   NEXTAUTH_SECRET="any-random-string-here"
   NEXTAUTH_URL="http://localhost:3000"
   ```

---

## Common Commands

| Command | What it does |
|---------|--------------|
| `npm run dev:turbo` | Start app with Turbopack (fast) |
| `npm run dev` | Start app with Webpack |
| `npm run build` | Build for production |
| `npx prisma studio` | Open database GUI |
| `npx prisma db push` | Update database schema |
| `docker compose up postgres -d` | Start database only |
| `docker compose down` | Stop all containers |

---

## Troubleshooting

### "Database connection failed"

1. Make sure Docker is running
2. Check if postgres container is up:
   ```bash
   docker compose ps
   ```
3. Restart the database:
   ```bash
   docker compose down
   docker compose up postgres -d
   ```

### "Port 3000 already in use"

Something else is using port 3000. Either:
- Close that app, or
- Use a different port: `npm run dev -- --port 3001`

### "Prisma client not generated"

Run:
```bash
npx prisma generate
npx prisma db push
```

### "Module not found"

Reinstall dependencies:
```bash
rm -rf node_modules
npm install
```

### Docker is slow on Windows

Use Hybrid Mode instead of Full Docker:
```bash
dev-local.bat
```

This runs the app locally with native file watching (much faster).

---

## First Time Using the App

1. Open **http://localhost:3000**
2. Click **Sign Up**
3. Create your account (first user becomes admin)
4. Start using the dashboard!

---

## Project Structure

```
pililokal-mvp/
├── src/
│   ├── app/           # Pages and routes
│   ├── components/    # UI components
│   ├── features/      # Feature modules (kanban, clients, etc.)
│   ├── lib/           # Utilities and helpers
│   └── hooks/         # Custom React hooks
├── prisma/            # Database schema
├── public/            # Static files
└── docker-compose.yml # Docker configuration
```

---

## Need Help?

1. Check the troubleshooting section above
2. Look at error messages in the terminal
3. Open an issue on GitHub

---

Happy coding!
