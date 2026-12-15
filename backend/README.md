# Pixeltech backend

Run `Start-Pixeltech.ps1` from PowerShell to start the local MySQL instance, API and Vite development server. Saving frontend edits updates the site at port `4173`. Run `npm.cmd start` in `backend` to compile and start the TypeScript API when running it on its own.

- Public site: `http://127.0.0.1:4173/`
- Private admin: `http://127.0.0.1:4173/admin/`
- API: `http://127.0.0.1:3001/api`

## MySQL Workbench

Use Standard TCP/IP, host `127.0.0.1`, port `3307`, username `pixeltech_local`, and default schema `pixeltech web`. The connection password is the `DB_PASSWORD` value in `backend/.env` on this PC. Open `database/workbench.sql` to see feedback and enquiries.

## Edit the project

- `src/feedback.ts` handles reviews and moderation.
- `src/messages.ts` validates and stores enquiries.
- `src/admin.ts` handles private sign-in and sessions.
- `database/schema.sql` defines the MySQL tables.
- `frontend/src/components/admin/admin.ts` and `admin.css` control the dashboard.

This setup uses the local Windows loopback interface. The web admin password hash is in `.env`, and the database files are under `.local/mysql`.
