import { defineSchema, defineTable } from "convex/server";
import {v} from 'convex/values'

export default defineSchema({
    songs: defineTable({
        title: v.string(),
        fileId : v.id('_storage'),
        ownerId : v.string(),
    }).index('by_owner', ['ownerId']),
    comments: defineTable({
    songId: v.id('songs'),
    time: v.number(),
    text: v.string(),
    authorName: v.string(),
    authorId: v.string(),
  }).index('by_song', ['songId', 'time']),
})
