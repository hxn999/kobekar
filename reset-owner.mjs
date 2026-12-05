import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { passwordHash } from './worker.mjs';

async function reset() {
  const file = process.env.KOBEKAR_DB || '.kobekar.sqlite';
  if (!existsSync(file)) throw new Error('Database file not found. Run this from the same folder as local.mjs.');
  const handle = process.env.OWNER_HANDLE || 'owner';
  const database = new DatabaseSync(file);
  try {
    const account = database.prepare('SELECT id, disabled FROM users WHERE handle=?').get(handle);
    if (!account) throw new Error('Owner account not found in this database. Check the project folder and owner ID.');
    if (account.disabled) throw new Error('Owner account is disabled.');
    process.stdin.setEncoding('utf8');
    let input = '';
    for await (const chunk of process.stdin) input += chunk;
    const password = Buffer.from(input.trim(), 'base64').toString('utf8');
    if (password.length < 10 || password.length > 128) throw new Error('Use a password of 10 to 128 characters.');
    const salt = randomBytes(32).toString('hex');
    const digest = await passwordHash(password, salt);
    database.exec('BEGIN IMMEDIATE');
    try {
      database.prepare('UPDATE users SET salt=?, password=? WHERE id=?').run(salt, digest, account.id);
      database.prepare('DELETE FROM sessions WHERE user_id=?').run(account.id);
      database.exec('COMMIT');
    } catch (error) {
      database.exec('ROLLBACK');
      throw error;
    }
    console.log('Owner password reset for @' + handle + '.');
  } finally {
    database.close();
  }
}
reset().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
