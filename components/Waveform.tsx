'use client'

import { useMutation, useQuery } from 'convex/react'
import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react'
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
  const [duration, setDuration] = useState(0)
  const [playing, setPlaying] = useState(false)
  const comments = useQuery(api.comments.list, { songId })
  const add = useMutation(api.comments.add)

  useEffect(() => {
    const ws = WaveSurfer.create({
      container: box.current!,
      url,
      height: 80,
      waveColor: '#666666',
      progressColor: '#1ed760',
      cursorColor: '#ffffff',
      barWidth: 2,
      barGap: 3,
      barRadius: 3,
    })
    ws.on('timeupdate', setTime)
    ws.on('ready', setDuration)
    ws.on('play', () => setPlaying(true))
    ws.on('pause', () => setPlaying(false))
    player.current = ws
    return () => ws.destroy()
  }, [url])

  async function post(e: FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    await add({ songId, time, text })
    setText('')
  }

  function seekByKeyboard(e: KeyboardEvent<HTMLDivElement>) {
    if (!player.current) return
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      player.current.setTime(Math.min(time + 5, duration || time + 5))
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      player.current.setTime(Math.max(0, time - 5))
    } else if (e.key === 'Home') {
      e.preventDefault()
      player.current.setTime(0)
    } else if (e.key === 'End' && duration) {
      e.preventDefault()
      player.current.setTime(duration)
    }
  }

  return (
    <div className="player">
      <div ref={box} className="waveform" role="slider" aria-label="Track position" aria-valuemin={0} aria-valuemax={duration || 1} aria-valuenow={Math.min(Math.round(time), duration || 1)} aria-valuetext={format(time)} tabIndex={0} onKeyDown={seekByKeyboard} />
      <div className="player-controls">
        <button className="play-button" aria-label={playing ? 'Pause track' : 'Play track'} onClick={() => player.current?.playPause()}>{playing ? <svg aria-hidden="true" viewBox="0 0 12 14"><path d="M2 1h3v12H2zM7 1h3v12H7z" /></svg> : <svg aria-hidden="true" viewBox="0 0 12 14"><path d="M2 1.5a.7.7 0 0 1 1-.6l8 5.4a.8.8 0 0 1 0 1.4l-8 5.4a.7.7 0 0 1-1-.6z" /></svg>}</button>
        <span className="player-time">{format(time)} <i>/</i> {duration ? format(duration) : '--:--'}</span>
        <span className="player-caption">{playing ? 'NOW PLAYING' : 'LISTEN & LEAVE A NOTE'}</span>
      </div>

      <form onSubmit={post} className="comment-form">
        <input
          className="comment-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => player.current?.pause()}
          placeholder={`Comment at ${format(time)}`}
        />
        <button className="comment-submit" disabled={!text.trim()}>Add note</button>
      </form>

      {comments && comments.length > 0 && <div className="notes-list"><div className="notes-heading"><span>LISTENING NOTES</span><span>{String(comments.length).padStart(2, '0')}</span></div>{[...comments].sort((a, b) => a.time - b.time).map((c) => <button key={c._id} className="note-item" aria-label={`Play note at ${format(c.time)} by ${c.authorName}`} onClick={() => { player.current?.setTime(c.time); player.current?.play() }}><span className="note-time">{format(c.time)}</span><span className="note-body"><b>{c.authorName}</b>{c.text}</span></button>)}</div>}
    </div>
  )
}
