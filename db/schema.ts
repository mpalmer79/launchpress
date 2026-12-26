import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';
export const workspace = sqliteTable('workspace', {
  owner: text('owner').primaryKey(),
  revision: integer('revision').notNull(),
  modified: text('modified').notNull(),
  payload: text('payload').notNull()
});
export const products = sqliteTable('products', {
 id:text('id').primaryKey(),
 owner:text('owner').notNull(),
 filename:text('filename').notNull(),
 label:text('label').notNull(),
 bytes:integer('bytes').notNull(),
 created:text('created').notNull()
});
// Used only by the passkey sign-in in worker/passkeys.mjs. OpenAI Sites signs people in by itself and leaves these empty.
export const accounts = sqliteTable('accounts', {
 id:text('id').primaryKey(),
 created:integer('created').notNull()
});
export const passkeys = sqliteTable('passkeys', {
 id:text('id').primaryKey(),
 owner:text('owner').notNull(),
 key:text('key').notNull(),
 alg:integer('alg').notNull(),
 counter:integer('counter').notNull(),
 created:integer('created').notNull(),
 used:integer('used').notNull()
},t=>[index('passkeys_owner').on(t.owner)]);
export const sessions = sqliteTable('sessions', {
 id:text('id').primaryKey(),
 owner:text('owner').notNull(),
 created:integer('created').notNull(),
 expires:integer('expires').notNull()
},t=>[index('sessions_owner').on(t.owner)]);
export const codes = sqliteTable('codes', {
 id:text('id').primaryKey(),
 owner:text('owner').notNull()
},t=>[index('codes_owner').on(t.owner)]);
export const challenges = sqliteTable('challenges', {
 id:text('id').primaryKey(),
 kind:text('kind').notNull(),
 owner:text('owner').notNull(),
 expires:integer('expires').notNull()
});
