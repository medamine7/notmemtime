import { foreignKey, integer, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core'
import crypto from 'node:crypto'

export const sessions = sqliteTable('sessions', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull()
})

export const connections = sqliteTable(
  'connections',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    sessionId: text('session_id')
      .notNull()
      .references(() => sessions.id, { onDelete: 'cascade' }),
    provider: text('provider').notNull(),
    externalUserId: text('external_user_id').notNull(),
    accessToken: text('access_token').notNull(),
    refreshToken: text('refresh_token').notNull(),
    expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull()
  },
  (table) => [unique().on(table.sessionId, table.provider)]
)

export const treeNodes = sqliteTable(
  'tree_nodes',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    parentId: text('parent_id'),
    name: text('name').notNull(),
    type: text('type').notNull(),
    position: integer('position').notNull().default(0)
  },
  (table) => [
    foreignKey({
      columns: [table.parentId],
      foreignColumns: [table.id]
    }).onDelete('cascade')
  ]
)

export type Session = typeof sessions.$inferSelect
export type NewSession = typeof sessions.$inferInsert

export type Connection = typeof connections.$inferSelect
export type NewConnection = typeof connections.$inferInsert

export type TreeNode = typeof treeNodes.$inferSelect
export type NewTreeNode = typeof treeNodes.$inferInsert
