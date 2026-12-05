# kobekar

A website for sending sealed letters that unlock at a chosen time.

## Run on Windows

Install Node.js 24 or later, then run these commands from the project folder in PowerShell.

```powershell
$env:OWNER_HANDLE = 'owner'
$env:OWNER_SETUP = Read-Host 'Choose a private owner setup code'
node local.mjs
```

Open http://127.0.0.1:8787. Sign up as the reserved owner ID using the **মালিকের অ্যাকাউন্ট সেটআপ** field and the code you entered. Choose a separate account password. Use a second browser profile for another account. Letters show Bangladesh time. Refresh the inbox when the envelope is due to open.

The local SQLite database is independent of the hosted D1 database. Use a fresh, long random setup code when deploying. Once the owner account is registered, remove the setup secret. Keep the configured owner handle stable for the lifetime of the database.

## Cloudflare deployment

On your own Cloudflare account, create a D1 database named `kobekar`. Copy `wrangler.example.jsonc` to `wrangler.jsonc`, insert the database ID, and set the owner handle to your chosen reserved ID. Run these commands from the project directory.

```powershell
npx wrangler login
npx wrangler d1 migrations apply kobekar --remote
npx wrangler deploy
npx wrangler secret put OWNER_SETUP
```

Register the owner account on the deployed site using the setup code. Then remove the setup code with `npx wrangler secret delete OWNER_SETUP`. The app keeps sender identity hidden from recipients. The site owner has database access and can review reported letters.

To receive letters from someone without an account, sign in and share the inbox link under **চিঠি পাওয়ার লিংক**. The link points to the recipient's compose form. The recipient needs an account and a guest sender does not. A local link works on the computer running the local server. For friends on other devices, share the link from the deployed site.

Existing local databases are upgraded at startup. For an existing hosted database, apply the new D1 migration before deploying the updated code.
