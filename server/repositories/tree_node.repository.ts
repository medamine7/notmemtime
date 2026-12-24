import { eq } from 'drizzle-orm'
import { db } from '../db'
import type { NewTreeNode } from '../db/schema'
import { treeNodes } from '../db/schema'

// Create
export function createTreeNode(treeNode: NewTreeNode) {
  return db.insert(treeNodes).values(treeNode).returning()
}

// Read (by id)
export function findTreeNodeById(id: string) {
  return db.select().from(treeNodes).where(eq(treeNodes.id, id))
}

// Update (by id)
export function updateTreeNode(id: string, treeNode: Partial<NewTreeNode>) {
  return db.update(treeNodes).set(treeNode).where(eq(treeNodes.id, id)).returning()
}

// Delete (by id)
export function deleteTreeNode(id: string) {
  return db.delete(treeNodes).where(eq(treeNodes.id, id))
}
