import { mutation, query, QueryCtx } from './_generated/server'
import { v } from 'convex/values'

async function requireUser(ctx: QueryCtx) {
  const user = await ctx.auth.getUserIdentity()
  if (!user) throw new Error('Please sign in')
  return user
}

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireUser(ctx)
    return await ctx.storage.generateUploadUrl()
  },
})

export const save = mutation({
  args: { title: v.string(), fileId: v.id('_storage') },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx)
    await ctx.db.insert('songs', { ...args, ownerId: user.tokenIdentifier })
  },
})

export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireUser(ctx)
    const songs = await ctx.db.query('songs').order('desc').take(50)
    return Promise.all(
      songs.map(async (s) => ({ ...s, url: await ctx.storage.getUrl(s.fileId) })),
    )
  },
})

export const mine = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx)
    const songs = await ctx.db
      .query('songs')
      .withIndex('by_owner', (q) => q.eq('ownerId', user.tokenIdentifier))
      .order('desc')
      .collect()
    return Promise.all(
      songs.map(async (song) => ({ ...song, url: await ctx.storage.getUrl(song.fileId) })),
    )
  },
})

export const remove = mutation({
  args: { songId: v.id('songs') },
  handler: async (ctx, { songId }) => {
    const user = await requireUser(ctx)
    const song = await ctx.db.get('songs', songId)
    if (!song) throw new Error('Track not found')
    if (song.ownerId !== user.tokenIdentifier) {
      throw new Error('You can only delete tracks you uploaded')
    }

    const comments = await ctx.db
      .query('comments')
      .withIndex('by_song', (q) => q.eq('songId', songId))
      .collect()
    for (const comment of comments) {
      await ctx.db.delete('comments', comment._id)
    }

    await ctx.storage.delete(song.fileId)
    await ctx.db.delete('songs', songId)
  },
})
