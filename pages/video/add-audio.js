import { useState, useRef } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

export default function AddAudioToVideo() {
  const [video, setVideo] = useState(null)
  const [audio, setAudio] = useState(null)
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const videoRef = useRef()

  const onVideo = ([f]) => { setVideo(f); setResult(null); if (videoRef.current) videoRef.current.src = URL.createObjectURL(f) }
  const onAudio = ([f]) => { setAudio(f); setResult(null) }

  const process = async () => {
    if (!video || !audio) return
    setError(''); setResult(null); setStatus('Preparing video…'); setProgress(15)
    try {
      const videoUrl = URL.createObjectURL(video)
      const audioUrl = URL.createObjectURL(audio)
      const vid = document.createElement('video')
      vid.src = videoUrl; vid.muted = true
      await new Promise(res => { vid.onloadedmetadata = res })

      const ctx = new AudioContext()
      const audioBuf = await ctx.decodeAudioData(await audio.arrayBuffer())
      const source = ctx.createBufferSource()
      source.buffer = audioBuf

      const dest = ctx.createMediaStreamDestination()
      source.connect(dest)

      const videoStream = vid.captureStream ? vid.captureStream() : vid.mozCaptureStream()
      const combined = new MediaStream([
        ...videoStream.getVideoTracks(),
        ...dest.stream.getAudioTracks()
      ])

      const recorder = new MediaRecorder(combined, { mimeType: 'video/webm' })
      const chunks = []
      recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data) }

      recorder.start(100)
      source.start(0)
      vid.play()
      setStatus('Processing…'); setProgress(30)

      const duration = vid.duration * 1000
      await new Promise((res) => {
        const start = Date.now()
        const interval = setInterval(() => {
          const elapsed = Date.now() - start
          setProgress(30 + Math.min(60, Math.round((elapsed / duration) * 60)))
          if (elapsed >= duration + 500) { clearInterval(interval); res() }
        }, 200)
        vid.onended = () => { clearInterval(interval); res() }
      })

      recorder.stop(); source.stop()
      await new Promise(res => setTimeout(res, 500))
      setProgress(95); setStatus('Saving…')
      const blob = new Blob(chunks, { type: 'video/webm' })
      setResult({ url: URL.createObjectURL(blob), name: 'video-with-audio.webm' })
      setProgress(100); setStatus('Done!')
    } catch (e) { setError('Error: ' + e.message) }
  }

  return (
    <ToolLayout title="Add Audio to Video" category="Video Tools" subtitle="Replace or add an audio track to any video file — all in the browser." color="var(--accent)">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <p style={{ fontSize: 12, color: 'var(--text-dim)', marginBottom: 8 }}>1. Video file</p>
          {!video
            ? <DropZone accept="video/*" icon="🎬" label="Drop video" formats="MP4 · WebM" onFiles={onVideo} />
            : <div className={s.fileItem}><span className={s.fileName}>{video.name}</span><button className={s.fileRemove} onClick={() => setVideo(null)}>×</button></div>
          }
        </div>
        <div>
          <p style={{ fontSize: 12, color: 'var(--text-dim)', marginBottom: 8 }}>2. Audio file</p>
          {!audio
            ? <DropZone accept="audio/*" icon="🎵" label="Drop audio" formats="MP3 · WAV · OGG" onFiles={onAudio} />
            : <div className={s.fileItem}><span className={s.fileName}>{audio.name}</span><button className={s.fileRemove} onClick={() => setAudio(null)}>×</button></div>
          }
        </div>
      </div>
      {video && <video ref={videoRef} controls style={{ width: '100%', marginTop: 16, background: '#000' }} />}
      <button className={s.actionBtn} onClick={process} disabled={!video || !audio}>Add Audio to Video →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && <div className={s.result}><div><div className={s.resultName}>{result.name}</div></div><a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a></div>}
    </ToolLayout>
  )
}
