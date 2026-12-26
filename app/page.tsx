'use client'

import { Authenticated, Unauthenticated, useMutation, useQuery } from 'convex/react'
import { ChangeEvent, useState } from 'react'
import { api } from '@/convex/_generated/api'
import Waveform from '@/components/Waveform'

export default function Home() {
  return (
    <main className="mx-auto max-w-xl p-8">
      <Authenticated><Songs /></Authenticated>
      <Unauthenticated>Please sign in.</Unauthenticated>
    </main>
  )
}

function Songs() {
  const songs = useQuery(api.songs.list)
  const generateUploadUrl = useMutation(api.songs.generateUploadUrl)
  const save = useMutation(api.songs.save)
  const [status, setStatus] = useState('')

  async function upload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setStatus('Uploading...')
    try {
      const url = await generateUploadUrl()
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': file.type },
        body: file,
      })
      if (!res.ok) throw new Error('Upload failed')
      const { storageId } = await res.json()
      await save({ title: file.name, fileId: storageId })
      setStatus('')
    } catch {
      setStatus('Upload failed. Try again.')
    }
  }

  return (
    <>
      <input type="file" accept="audio/*" onChange={upload} />
      <p>{status}</p>
      {songs?.map((song) => (
        <div key={song._id} className="mt-4">
          <p>{song.title}</p>
          {song.url && <Waveform url={song.url} songId={song._id} />}
        </div>
      ))}
    </>
  )
}