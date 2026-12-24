import { createTreeNode } from '~~/server/repositories/tree_node.repository'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const treeNode = await createTreeNode({
    name: body.name,
    type: body.type,
    position: body.position
  })

  return treeNode
})
