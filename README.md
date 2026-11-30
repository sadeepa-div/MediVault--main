# Medi_vault

A web app that connects people with pharmacies so they can find and order medicine easily.

- **Frontend:** React 18 + Vite, React Router, Recharts (charts), Lucide icons
- **Backend:** Node.js + Express REST API, JWT login, bcrypt passwords, Multer image uploads
- **Database:** MySQL 8 (schema + seed data in `database/`)

## Features

### Customers
- Search medicine by name, generic name, category or pharmacy; filter by category, city and stock; sort by price
- Each item shows its image, price, availability, shop name and shop contact number
- Medicine details page with description, prescription flag, the pharmacy's address and hours, and a price comparison with other pharmacies that sell the same medicine
- Cart (one cart across many pharmacies; checkout makes one order per pharmacy)
- Payment methods: cash on delivery, card, bank transfer (shows each pharmacy's bank name, account number and account owner name)
- Order history with a status tracker, cancelling pending orders
- Feedback with 1 to 5 stars on medicines, pharmacies and completed orders
- Notifications when an order changes status

### Pharmacy owners
- Sign up with name, email, phone, birthday, ID (NIC) number, address, pharmacy name and pharmacy licence ("valid ID") number. Accounts stay **pending until an admin approves them**.
- Login with username (or email) and password
- Dashboard with sales analysis: revenue, orders, average order, daily revenue chart, best sellers, payment method split
- Shop open/closed toggle
- Order list with item, customer and payment details; confirm, mark ready, complete, reject, mark as paid
- Add, edit and delete medicines with photos
- Inventory with low-stock and out-of-stock alerts and quick restocking
- Read customer feedback with rating breakdown
- Notification alerts for new orders, low stock and new feedback
- Profile: owner photo, name, address, contact number, email, shop photo, shop details, opening hours, and bank account (bank name, account number, account owner name)

### Admin
- Approve or reject pharmacy owner sign-ups after checking their details
- Overall sales analysis for all medicine across all pharmacies: revenue over time, revenue by pharmacy, leaderboard, sales by category, top-selling medicines
- User list

## Deploy with Docker on Linux

Use the Computer Center's approved Docker Engine and Compose plugin. Confirm that your account can use Docker and that SSH local forwarding is enabled. Use Docker Engine 28 or newer for loopback publishing on a shared network. Localhost limits access to the server itself, where other local users can still connect to the app. Access to a shared Docker daemon can also expose container settings and volumes, so use the Computer Center's approved isolation before storing sensitive data. [Docker port publishing](https://docs.docker.com/engine/network/port-publishing/) · [Docker daemon security](https://docs.docker.com/engine/security/)

### Configure and start

From the repository root, create the deployment configuration if `.env` is absent:

```sh
docker compose version
(umask 077; cp -n .env.example .env)
chmod 600 .env
openssl rand -hex 32
openssl rand -hex 32
${EDITOR:-vi} .env
```

Put the two independently generated values in `MEDIVAULT_DB_PASSWORD` and `MEDIVAULT_JWT_SECRET`. Compose requires both values, and the startup checks require 64 hexadecimal characters and distinct secrets. The root `.env` configures Compose. `server/.env` is for running Node directly. Keep both private.

Set `MEDIVAULT_PORT` to an unused host port such as `15000`. Express serves the frontend and API through `127.0.0.1` on that port. MySQL listens on the Compose network. For a new deployment, set a unique `COMPOSE_PROJECT_NAME`, such as `medivault-yourusername`. For an existing deployment, run `docker compose ls` and retain its project name so Compose reuses the existing volumes. Follow the credential migration steps below before recreating containers with a new database password.

```sh
docker compose config --quiet
docker compose up -d --build --wait
docker compose ps
curl -fsS http://127.0.0.1:15000/api/health
curl -fsS -o /dev/null http://127.0.0.1:15000/
```

Substitute your chosen host port in the commands. Both services should show `healthy`, and the API should return `{"ok":true}`. The app health check exercises HTTP and a database query. The database check uses the app's MySQL account and a table created at the end of the schema. To check upload permissions as the app user, run `docker compose exec app sh -ec 'id; ls -ld uploads; test -w uploads'`. The image creates the upload directory for the `node` user, and Docker copies that directory into a fresh named volume. Existing upload volumes retain their ownership. The official MySQL entrypoint initializes the database directory and manages its ownership. [Docker volumes](https://docs.docker.com/engine/storage/volumes/) · [Official MySQL image](https://hub.docker.com/_/mysql)

### Connect from your laptop

Run this on your laptop, using your SSH login and the host port you set on the server:

```sh
ssh -N -o ExitOnForwardFailure=yes -L 127.0.0.1:15000:127.0.0.1:15000 student@computer-center.example.edu
```

Keep the SSH session open and visit `http://127.0.0.1:15000`. If the port is occupied on your laptop, change the first `15000` and use that port in your browser. The second `15000` must match `MEDIVAULT_PORT` on the server.

### Database initialization and demo accounts

MySQL runs the schema on an empty database volume. The schema creates the default administrator `admin` with password `admin123`, even without demo data. For an isolated local install, use those credentials to sign in. On a shared host, start only MySQL with `docker compose up -d --wait db` and use the database console below to replace the default administrator's `password_hash` with a bcrypt hash of a unique password before starting the app. Existing Docker volumes keep their current accounts and passwords because Compose initialization only runs on an empty volume.

To use a separate private administrator, register a dedicated customer account through the app, then use the database console to promote it. Substitute its exact username and sign in again to receive a token with the admin role. You can then reject the default administrator account.

```sh
docker compose exec db env MYSQL_HISTFILE=/dev/null mysql -u medivault -p medi_vault
```

```sql
UPDATE users SET role = 'admin'
WHERE username = 'your-admin-username' AND role = 'customer' AND status = 'approved';
```

For an isolated local demo with a fresh project and volume, use `docker compose -f compose.yaml -f compose.demo.yaml up -d --build --wait`. The demo files run after the schema in filename order. They install sample data, public passwords for privileged and regular accounts, and photo references. The login page retains its demo buttons. Those credentials only work if the database contains matching accounts.

If an existing database came from the original Docker setup, assume it contains the demo accounts. Review `admin`, `cityhealth`, `lifecare`, `wellness`, `greenleaf`, `medplus`, `nimal`, `kasuni`, and `ruwan` before using it on the shared host. Use the database console to set `status = 'rejected'` for confirmed demo accounts, or replace their password hashes with bcrypt hashes of unique passwords if the accounts are still needed. Create a private admin account and rotate the JWT secret so any existing demo tokens stop working. Omitting the demo override affects future initialization only. Existing rows remain in place.

### Update and troubleshoot

For an existing deployment, back up MySQL and uploads before updating. These commands create a private backup directory and read the running containers:

```sh
umask 077
backup_dir=$(mktemp -d ./medivault-backup.XXXXXX)
docker compose exec -T db sh -ec 'MYSQL_PWD="$MYSQL_PASSWORD" mysqldump --single-transaction --no-tablespaces --set-gtid-purged=OFF -u "$MYSQL_USER" "$MYSQL_DATABASE"' > "$backup_dir/database.sql"
docker compose exec -T app tar -C /app/server/uploads -czf - . > "$backup_dir/uploads.tar.gz"
```

Keep the backups outside version control. If migrating from the old password or rotating it, set the new values in `.env` while the old containers are still running. Stop the app with `docker compose stop app`, then open the database console shown above with the **current MySQL password**. Run `ALTER USER 'medivault'@'%' IDENTIFIED BY 'your-new-generated-password';` using the new value from `.env`. Recreate the services afterward. MySQL applies `MYSQL_PASSWORD` only when initializing an empty volume. Changing just the environment value leaves the existing database account password in place. A new JWT secret requires users to sign in again.

```sh
git pull --ff-only
docker compose pull db
docker compose up -d --build --wait
docker compose ps -a
docker compose logs --tail=100 app db
```

If an update requires credential migration, pull the code before applying the `.env` and SQL changes, then resume at `docker compose pull db`. For a port conflict, run `ss -ltn 'sport = :15000'`, choose a free port in `.env`, and rerun `docker compose up -d --wait`. For database health failures, check the MySQL logs and confirm the configured app password matches the existing MySQL account. MySQL initialization logs can include the generated root password. Redact logs before sharing them. If initialization stopped midway, inspect the schema and back up the volume before applying any missing SQL. Startup scripts run only on an empty volume.

If uploads are unwritable, inspect their ownership and the app user's ID with the upload check above. Ask the volume owner or Docker administrator to correct ownership to match that UID and GID. Use `docker compose stop` to stop the services while preserving the containers and volumes. Keep the `mysql-data` and `uploads` volumes during updates and recovery.

## Setup

Use **Node.js 24 LTS** and **MySQL 8**.

### 1. Initialize MySQL

Run these commands in PowerShell from the repository root. MySQL prompts for the password.

```powershell
$mysql = 'C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe'
Get-Service MySQL80
& $mysql --protocol=TCP -h localhost -P 3306 -u root -p --execute="source database/schema.sql"
```

The schema creates missing tables and preserves existing data. For a fresh database, optionally load the bundled demo data once. The seed uses fixed IDs and is intended for an empty database.

```powershell
& $mysql --protocol=TCP -h localhost -P 3306 -u root -p --execute="source database/seed.sql" medi_vault
```

To add the licensed demo packaging photos, run the following after seeding. It fills empty image references for matching products and preserves owner uploads.

```powershell
& $mysql --protocol=TCP -h localhost -P 3306 -u root -p --execute="source database/medicine-images.sql" medi_vault
```

See [Medicine image credits and inventory](client/public/medicine-images/credits.md) for sources and regional packaging details. Vite copies the bundled images into the production build. For container deployments, include the client build and persist the server's `uploads` directory for owner-uploaded images.

### 2. Configure and start the API

```powershell
if (-not (Test-Path server/.env)) { Copy-Item server/.env.example server/.env }
notepad.exe server/.env
npm.cmd ci --prefix server
npm.cmd run server
```

Set the MySQL account details and a private JWT secret in `server/.env`, then save before starting the API. Quote a dotenv value if it contains a literal `#`. The API runs at http://localhost:5000.

### 3. Start the React app

In a second PowerShell terminal from the repository root:

```powershell
npm.cmd ci --prefix client
npm.cmd run client
```

Open http://localhost:5173.

### Demo logins

Use the **Customer**, **Pharmacy owner**, or **Use default admin account** button on the login page, then submit the form.

| Role | Username | Page |
|---|---|---|
| Customer | `nimal` | `/orders` |
| Pharmacy owner | `cityhealth` | `/owner` |
| Admin | `admin` (password `admin123`, created by the schema) | `/admin` |

### Production build

```bash
cd client && npm run build
cd ../server && npm start   # serves the API and the built React app on http://localhost:5000
```

## Project structure

```
database/      schema.sql (tables) and seed.sql (sample data)
server/        Express API
  src/routes/  auth, catalog (public), customer, owner, admin, notifications
  uploads/     uploaded medicine, owner and shop photos
  scripts/     gen_seed.js regenerates seed.sql
client/        React app
  src/pages/           customer pages
  src/pages/owner/     pharmacy owner dashboard
  src/pages/admin/     admin dashboard
  src/components/      shared UI
screenshots/   screenshots of the main pages
```

## Notes and assumptions

- **Card payment is a demo.** No money is charged. Connect a real gateway (for example PayHere or Stripe) before going live.
- **Bank transfer:** "Order details → account number, bank name, owner name" in the requirements was read as the pharmacy's bank account that customers pay into. Owners set it in their profile, customers see it at checkout and on the order, and owners mark the order as paid when the money arrives.
- Prices are in Sri Lankan rupees (Rs.) and the ID number is treated as a NIC number. Both are easy to change.
- Medicines without an uploaded photo show a coloured illustration based on their category.
- Delivery is free. There is no delivery fee or courier tracking yet.
