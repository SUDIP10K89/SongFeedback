'use client'

import { Authenticated, Unauthenticated, useMutation, useQuery } from 'convex/react'
import { ChangeEvent, useEffect, useRef, useState } from 'react'
import { SignInButton, SignUpButton } from '@clerk/nextjs'
import { api } from '@/convex/_generated/api'
import type { Id } from '@/convex/_generated/dataModel'
import Waveform from '@/components/Waveform'

export default function Home() {
  return (
    <>
      <Authenticated><Library /></Authenticated>
      <Unauthenticated>
        <main className="welcome-layout">
          <section className="welcome-copy-block">
            <p className="eyebrow">A LISTENING TOOL FOR PEOPLE WHO MAKE MUSIC</p>
            <h1>Find the moment.<br /><em>Say what you hear.</em></h1>
            <p className="welcome-description">Hamro Song Feedback keeps feedback attached to the part of the track it is about. Add a mix, play it back, and leave a note with its timestamp.</p>
            <div className="welcome-actions">
              <SignUpButton><button className="button button-primary">Create an account</button></SignUpButton>
              <span>Already have a library?</span>
              <SignInButton><button className="inline-signin">Sign in</button></SignInButton>
            </div>
          </section>
          <aside className="listening-example" aria-label="Example of a timestamped listening note">
            <div className="example-topline"><span>HOW NOTES WORK</span><span>01 / 01</span></div>
            <div className="example-track"><span className="example-track-index">A</span><div><span>DEMO TRACK</span><h2>Night Bus — rough mix</h2></div></div>
            <div className="example-wave" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
            <div className="example-time"><span>01:18</span><span>02:46</span></div>
            <div className="example-note"><span className="example-note-time">01:18</span><p><b>Sam</b>The second vocal comes in a little sharp here. Could we try one more take?</p></div>
            <p className="example-caption">A note stays tied to the exact moment you heard it.</p>
          </aside>
        </main>
      </Unauthenticated>
    </>
  )
}

function Library() {
  const songs = useQuery(api.songs.list)
  const myUploads = useQuery(api.songs.mine)
  const generateUploadUrl = useMutation(api.songs.generateUploadUrl)
  const save = useMutation(api.songs.save)
  const removeSong = useMutation(api.songs.remove)
  const input = useRef<HTMLInputElement>(null)
  const deleteDialog = useRef<HTMLDialogElement>(null)
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [dragging, setDragging] = useState(false)
  const [view, setView] = useState<'library' | 'mine'>('library')
  const [deletingId, setDeletingId] = useState<Id<'songs'> | null>(null)
  const [pendingDelete, setPendingDelete] = useState<{ id: Id<'songs'>; title: string } | null>(null)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    const dialog = deleteDialog.current
    if (!dialog) return
    if (pendingDelete && !dialog.open) dialog.showModal()
    if (!pendingDelete && dialog.open) dialog.close()
  }, [pendingDelete])

  async function uploadFile(file?: File) {
    if (!file) return
    if (!file.type.startsWith('audio/')) {
      setStatus('Choose an audio file to add a track.')
      return
    }
    setStatus(`Uploading ${file.name}...`)
    try {
      const url = await generateUploadUrl()
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': file.type }, body: file })
      if (!res.ok) throw new Error('Upload failed')
      const { storageId } = await res.json()
      await save({ title: file.name.replace(/\.[^.]+$/, ''), fileId: storageId })
      setStatus('Track added to your library.')
      if (input.current) input.current.value = ''
      window.setTimeout(() => setStatus(''), 3000)
    } catch {
      setStatus('Upload failed. Check your connection and try again.')
    }
  }

  function upload(e: ChangeEvent<HTMLInputElement>) { void uploadFile(e.target.files?.[0]) }
  function requestDelete(songId: Id<'songs'>, title: string) {
    setDeleteError('')
    setPendingDelete({ id: songId, title })
  }

  async function deleteUpload() {
    if (!pendingDelete) return
    setDeletingId(pendingDelete.id)
    setDeleteError('')
    setStatus('')
    try {
      await removeSong({ songId: pendingDelete.id })
      setStatus('Track deleted.')
      setPendingDelete(null)
    } catch {
      setDeleteError('The track could not be deleted. Please try again.')
    } finally {
      setDeletingId(null)
    }
  }
  const visibleSongs = view === 'mine' ? myUploads : songs
  const filtered = visibleSongs?.filter((song) => song.title.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="workspace">
      <aside className="sidebar">
        <p className="sidebar-label">YOUR SPACE</p>
        <nav className="sidebar-nav" aria-label="Workspace">
          <button type="button" className={`sidebar-link${view === 'library' ? ' active' : ''}`} aria-current={view === 'library' ? 'page' : undefined} onClick={() => { setView('library'); setSearch('') }}>Library</button>
          <button type="button" className={`sidebar-link${view === 'mine' ? ' active' : ''}`} aria-current={view === 'mine' ? 'page' : undefined} onClick={() => { setView('mine'); setSearch('') }}>My uploads</button>
          <a className="sidebar-link" href="#add-track">Add a track</a>
        </nav>
        <p className="sidebar-foot">{visibleSongs ? `${visibleSongs.length} ${visibleSongs.length === 1 ? 'track' : 'tracks'}` : 'Loading library'}</p>
      </aside>
      <main className="library-shell">
      <section className="library-heading">
        <div><p className="eyebrow">{view === 'mine' ? 'UPLOADED BY YOU' : 'YOUR WORKSPACE'}</p><h1>{view === 'mine' ? 'My uploads' : 'Library'}</h1></div>
        <p className="library-description">{view === 'mine' ? 'The tracks you have added to Hamro Song Feedback.' : 'Listen back. Leave a note at the moment it matters.'}</p>
      </section>

      <section id="add-track" className={`upload-strip${dragging ? ' is-dragging' : ''}`} onDragOver={(e) => { e.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)} onDrop={(e) => { e.preventDefault(); setDragging(false); void uploadFile(e.dataTransfer.files[0]) }}>
        <div className="upload-copy"><span className="upload-rule" aria-hidden="true" /><div><h2>Add a track</h2><p>Drop an audio file here, or choose one from your device.</p></div></div>
        <input ref={input} className="file-input" id="audio-upload" type="file" accept="audio/*" onChange={upload} />
        <label className="button button-primary upload-button" htmlFor="audio-upload">Choose audio</label>
        <p className="upload-hint">MP3, WAV, M4A</p>
      </section>
      <p className={`upload-status${status.includes('failed') || status.includes('Choose an audio') ? ' status-error' : ''}`} role="status">{status}</p>

      <section className="tracks-section" id="tracks" aria-labelledby="tracks-title">
        <div className="tracks-heading"><div className="tracks-title"><h2 id="tracks-title">{view === 'mine' ? 'Your uploads' : 'Tracks'}</h2><span className="track-count">{visibleSongs ? String(visibleSongs.length).padStart(2, '0') : '--'}</span></div>
          {visibleSongs && visibleSongs.length > 0 && <label className="search-box"><span className="search-label">Filter</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Track name" aria-label="Filter tracks by name" /></label>}
        </div>
        {visibleSongs === undefined ? <div className="loading-state"><span className="loader" /> Loading {view === 'mine' ? 'your uploads' : 'your tracks'}...</div> : visibleSongs.length === 0 ? <div className="empty-state"><p className="empty-index">{view === 'mine' ? 'NO UPLOADS YET' : 'NO TRACKS YET'}</p><h3>{view === 'mine' ? 'Your uploads will show up here.' : 'Start with a mix or a demo.'}</h3><p>{view === 'mine' ? 'Add a track and it will be saved to your personal uploads.' : 'Choose an audio file above. Your listening notes will live with the track.'}</p></div> : filtered?.length === 0 ? <div className="empty-state compact"><h3>No matching tracks.</h3><p>Try a different title.</p></div> : <div className="track-list">{filtered?.map((song, index) => <article className="track-entry" key={song._id}><div className="track-meta"><span className="track-number">{String(index + 1).padStart(2, '0')}</span><h3>{song.title}</h3>{view === 'mine' && <button type="button" className="delete-track" aria-label={deletingId === song._id ? `Deleting ${song.title}` : `Delete ${song.title}`} title={`Delete ${song.title}`} disabled={deletingId === song._id} onClick={() => requestDelete(song._id, song.title)}>{deletingId === song._id ? <span className="delete-progress">...</span> : <svg aria-hidden="true" viewBox="0 0 16 16"><path d="M2.5 4.5h11M6 4.5V3h4v1.5m2.5 0-.6 9h-6.8l-.6-9M6.5 7v4m3-4v4" /></svg>}</button>}</div>{song.url ? <Waveform url={song.url} songId={song._id} /> : <p className="track-processing">Preparing audio...</p>}</article>)}</div>}
      </section>
      <footer className="page-footer"><span>HAMRO SONG FEEDBACK</span><span>Feedback, kept in time.</span></footer>
      </main>
      <dialog ref={deleteDialog} className="delete-dialog" aria-labelledby="delete-dialog-title" aria-describedby="delete-dialog-description" onCancel={(event) => { event.preventDefault(); if (!deletingId) setPendingDelete(null) }} onClick={(event) => { if (event.target === deleteDialog.current && !deletingId) setPendingDelete(null) }}>
        <p className="delete-dialog-kicker">MY UPLOADS</p>
        <h2 id="delete-dialog-title">Delete this track?</h2>
        <p className="delete-dialog-copy" id="delete-dialog-description">You are about to delete <strong>{pendingDelete?.title}</strong>. Its listening notes and audio file will also be removed. This cannot be undone.</p>
        {deleteError && <p className="delete-dialog-error" role="alert">{deleteError}</p>}
        <div className="delete-dialog-actions"><button type="button" className="delete-cancel" autoFocus disabled={!!deletingId} onClick={() => setPendingDelete(null)}>Cancel</button><button type="button" className="delete-confirm" disabled={!!deletingId} onClick={() => void deleteUpload()}>{deletingId ? 'Deleting...' : 'Delete track'}</button></div>
      </dialog>
    </div>
  )
}
