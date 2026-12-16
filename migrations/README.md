# Database migrations

The files here prepare the database. The service applies the missing ones when it starts, before it listens. [`../src/db/migrationFiles.ts`](../src/db/migrationFiles.ts) finds them and [`../src/db/dbMigrator.ts`](../src/db/dbMigrator.ts) applies them.

- A file is a JSON list of MongoDB database commands, run in order.
- Files ending in `.json` are applied in name order, so each name starts with the next number, written with four digits: `0002-what-it-does.json`.
- When several instances start at once, one migrates and the others wait.
- Migrations have their own connection, so the query time limit in the settings does not apply to them.

## Rules for this folder

- **Every command must be safe to run twice.** The database runs without transactions: a file that stops half way runs again from the start.
- **Never edit or rename a file that was merged.** It already ran and will not run again. Add a new one.
- **Forward only.** There are no down migrations.
- **Add first, remove later.** While a new version starts, the previous one is still running against the same database.
