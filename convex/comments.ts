import { mutation, query } from './_generated/server'
import { v } from 'convex/values'

export const add = mutation({
  args: { songId: v.id('songs'), time: v.number(), text: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.auth.getUserIdentity()
    if (!user) throw new Error('Please sign in')
    const text = args.text.trim()
    if (!text) throw new Error('Comment is empty')
    await ctx.db.insert('comments', {
      ...args,
      text,
      authorName: user.name ?? 'Anonymous',
      authorId: user.tokenIdentifier,
    })
  },
})

export const list = query({
  args: { songId: v.id('songs') },
  handler: async (ctx, { songId }) => {
    if (!(await ctx.auth.getUserIdentity())) throw new Error('Please sign in')
    return await ctx.db
      .query('comments')
      .withIndex('by_song', (q) => q.eq('songId', songId))
      .take(200)
  },
})