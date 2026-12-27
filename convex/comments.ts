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
    const user = await ctx.auth.getUserIdentity()
    if (!user) throw new Error('Please sign in')
    const song = await ctx.db.get('songs', songId)
    if (!song) return []
    const isSongOwner = song.ownerId === user.tokenIdentifier
    const comments = await ctx.db
      .query('comments')
      .withIndex('by_song', (q) => q.eq('songId', songId))
      .take(200)
    return comments.map(({ authorId, ...comment }) => ({
      ...comment,
      canDelete: isSongOwner || authorId === user.tokenIdentifier,
    }))
  },
})

export const remove = mutation({
  args: { commentId: v.id('comments') },
  handler: async (ctx, { commentId }) => {
    const user = await ctx.auth.getUserIdentity()
    if (!user) throw new Error('Please sign in')
    const comment = await ctx.db.get('comments', commentId)
    if (!comment) throw new Error('Comment not found')
    const song = await ctx.db.get('songs', comment.songId)
    const isAuthor = comment.authorId === user.tokenIdentifier
    const isSongOwner = song?.ownerId === user.tokenIdentifier
    if (!isAuthor && !isSongOwner) {
      throw new Error('You can only delete your own comments or comments on your tracks')
    }
    await ctx.db.delete('comments', commentId)
  },
})
