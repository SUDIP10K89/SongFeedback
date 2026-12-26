'use client'

import { useMutation, useQuery } from 'convex/react'
import { FormEvent, useEffect, useRef, useState } from 'react'
import WaveSurfer from 'wavesurfer.js'
import { api } from '@/convex/_generated/api'
import type { Id } from '@/convex/_generated/dataModel'

function format(t: number) {
  return `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`
}

export default function Waveform({ url, songId }: { url: string; songId: Id<'songs'> }) {
  const box = useRef<HTMLDivElement>(null)
  const player = useRef<WaveSurfer | null>(null)
  const [time, setTime] = useState(0)
  const [text, setText] = useState('')
  const comments = useQuery(api.comments.list, { songId })
  const add = useMutation(api.comments.add)

  useEffect(() => {
    const ws = WaveSurfer.create({
      container: box.current!,
      url,
      height: 80,
      waveColor: '#999',
      progressColor: '#6c47ff',
    })
    ws.on('timeupdate', setTime)
    player.current = ws
    return () => ws.destroy()
  }, [url])

  async function post(e: FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    await add({ songId, time, text })
    setText('')
  }

  return (
    <div>
      <div ref={box} />
      <button className="rounded border px-3 py-1" onClick={() => player.current?.playPause()}>
        Play / Pause
      </button>
      <span className="ml-3">{format(time)}</span>

      <form onSubmit={post} className="mt-2 flex gap-2">
        <input
          className="flex-1 rounded border px-2"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => player.current?.pause()}
          placeholder={`Comment at ${format(time)}`}
        />
        <button className="rounded border px-3 py-1">Post</button>
      </form>

      {comments?.map((c) => (
        <button
          key={c._id}
          className="mt-1 block text-left"
          onClick={() => player.current?.setTime(c.time)}
        >
          <b>{format(c.time)}</b> {c.authorName}: {c.text}
        </button>
      ))}
    </div>
  )
}