import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import worker from './worker.mjs';

const database = new DatabaseSync(process.env.KOBEKAR_DB || '.kobekar.sqlite');
database.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;');
const migrations = new URL('./migrations/', import.meta.url);
database.exec('CREATE TABLE IF NOT EXISTS local_migrations (name TEXT PRIMARY KEY)');
const applied = database.prepare('SELECT 1 FROM local_migrations WHERE name=?');
const record = database.prepare('INSERT INTO local_migrations(name) VALUES(?)');
for (const name of readdirSync(migrations).filter(name => name.endsWith('.sql')).sort()) {
  database.exec('BEGIN IMMEDIATE');
  try {
    if (!applied.get(name)) {
      database.exec(readFileSync(new URL(name, migrations), 'utf8'));
      record.run(name);
    }
    database.exec('COMMIT');
  } catch (error) {
    database.exec('ROLLBACK');
    throw error;
  }
}
const env = {
  OWNER_HANDLE: process.env.OWNER_HANDLE,
  OWNER_SETUP: process.env.OWNER_SETUP,
  DB: {
    prepare(query) {
      const statement = database.prepare(query);
      return { bind(...values) {
        return {
          first: async () => statement.get(...values) ?? null,
          all: async () => ({results:statement.all(...values)}),
          run: async () => statement.run(...values),
        };
      }};
    },
  },
};
const port = Number(process.env.PORT || 8787);
const origin = 'http://127.0.0.1:' + port;
createServer(async (incoming,outgoing) => {
  try {
    const method = incoming.method;
    const request = new Request(origin + incoming.url, {
      method, headers: incoming.headers,
      ...(method === 'GET' || method === 'HEAD' ? {} : {body:Readable.toWeb(incoming),duplex:'half'}),
    });
    const response = await worker.fetch(request,env);
    outgoing.writeHead(response.status,Object.fromEntries(response.headers));
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    outgoing.writeHead(500);
    outgoing.end('Local request failed.');
  }
}).listen(port,'127.0.0.1',() => console.log('kobekar: ' + origin));
