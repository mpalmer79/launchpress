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
// Used only by worker/billing.mjs: payment pages someone opened, and the plans that came from them.
export const checkouts = sqliteTable('checkouts', {
 id:text('id').primaryKey(),
 owner:text('owner').notNull(),
 created:integer('created').notNull()
},t=>[index('checkouts_owner').on(t.owner)]);
export const plans = sqliteTable('plans', {
 id:text('id').primaryKey(),
 owner:text('owner').notNull(),
 customer:text('customer').notNull(),
 status:text('status').notNull(),
 until:integer('until').notNull(),
 stopping:integer('stopping').notNull(),
 changed:integer('changed').notNull(),
 checked:integer('checked').notNull(),
 tried:integer('tried').notNull()
},t=>[index('plans_owner').on(t.owner)]);
// Used only by worker/limits.mjs: counters for new accounts and for photo and file requests. Rows go once their time is over.
export const usage = sqliteTable('usage', {
 id:text('id').primaryKey(),
 n:integer('n').notNull(),
 until:integer('until').notNull()
});
