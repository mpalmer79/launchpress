import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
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
