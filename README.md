# kobekar

A website for sending sealed letters that unlock at a chosen time.

## What it does

- **Sealed letters with a living countdown.** The inbox features the next envelope to open with a ticking clock. Each sealed letter has its own page with a countdown and a progress bar, and it reloads itself the moment the letter unlocks.
- **An opening ceremony.** The first time a letter is opened, the wax seal cracks, the flap lifts and the letter rises out of the envelope. Tap to skip. Reduced-motion users see the letter straight away.
- **Letters to your future self.** Enter your own ID (or tap **ভবিষ্যতের আমি**) as the recipient.
- **Stationery.** Four papers and four wax-seal colours, an optional hint written on the envelope, and a live preview while you write.
- **Quick times.** One-tap presets for 1 hour, tomorrow 8 am, 1 week, 1 month, 1 year, or the next Pohela Boishakh.
- **Sent box with receipts.** See every letter you sent, whether it is still sealed, when it was opened, and the recipient's emoji reaction.
- **Anonymous replies.** A recipient can reply to an account sender's letter without learning who wrote it. Replies can go back and forth.
- **Inbox tools.** Filters (ready / sealed / read), a "new" badge, archive, report, and copy or share for the guest link.
- **Settings.** Change your password, sign out of other devices, and switch between the night theme and the dawn theme.
- **Owner dashboard.** Site totals, a report queue (dismiss, delete the letter, or disable the sender), account list with join dates and password reset, and a page listing every letter with sender and recipient, sealed ones included. Users are told this on the signup and compose pages. Passwords are stored only as hashes and cannot be viewed.

The site works fully without JavaScript. The small script at `/app.js` (in `client.mjs`) only adds the live clocks, presets, preview, copy/share and the skip gesture. The design brief is in `PRODUCT.md`.

## Run on Windows

Install Node.js 22.13 or later, then run these commands from the project folder in PowerShell.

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

Register the owner account on the deployed site using the setup code. Then remove the setup code with `npx wrangler secret delete OWNER_SETUP`. The app keeps sender identity hidden from recipients. The site owner can read every letter and see who sent it, and the app says so to users.

To receive letters from someone without an account, sign in and share the inbox link under **চিঠি পাওয়ার লিংক**. The link points to the recipient's compose form. The recipient needs an account and a guest sender does not. A local link works on the computer running the local server. For friends on other devices, share the link from the deployed site.

Existing local databases are upgraded at startup. For an existing hosted database, apply the new D1 migrations (`0003_ceremony.sql` adds read receipts, stationery, hints, reactions, replies and archiving) before deploying the updated code:

```powershell
npx wrangler d1 migrations apply kobekar --remote
npx wrangler deploy
```

The pages load the Hind Siliguri and Tiro Bangla fonts from Google Fonts. The Content-Security-Policy allows only those two hosts beyond the site itself.
