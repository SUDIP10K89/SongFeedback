'use client'

import { Authenticated, Unauthenticated } from 'convex/react'

export default function Home() {
  return (
    <main className="p-8">
      <Authenticated>Convex knows you are logged in.</Authenticated>
      <Unauthenticated>Please sign in.</Unauthenticated>
    </main>
  )
}