import { useState, useRef } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

export default function TrimVideo() {
  const [file, setFile] = useState(null)
  const [duration, setDuration] = useState(0)
  const [start, setStart] = useState(0)
  const [end, setEnd] = useState(0)
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const videoRef = useRef()

  const onFile = ([f]) => {
    setFile(f); setResult(null); setError('')
    const url = URL.createObjectURL(f)
    const v = document.createElement('video')
    v.onloadedmetadata = () => { setDuration(v.duration); setStart(0); setEnd(v.duration) }
    v.src = url
    if (videoRef.current) videoRef.current.src = url
  }

  const fmt = (s) => {
    const m = Math.floor(s / 60)
    const sec = (s % 60).toFixed(1).padStart(4, '0')
    return `${m}:${sec}`
  }

  const trim = async () => {
    if (!file) return
    setError(''); setResult(null); setStatus('Preparing…'); setProgress(10)
    try {
      // Use MediaRecorder to capture trimmed segment
      const url = URL.createObjectURL(file)
      const video = document.createElement('video')
      video.src = url
      video.muted = false
      await new Promise(res => { video.onloadedmetadata = res })
      video.currentTime = start

      const stream = video.captureStream ? video.captureStream() : video.mozCaptureStream()
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' })
      const chunks = []
      recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data) }

      const trimDuration = (end - start) * 1000

      recorder.start(100)
      video.play()
      setStatus('Trimming…'); setProgress(30)

      await new Promise((res, rej) => {
        const timeout = setTimeout(() => {
          recorder.stop(); video.pause(); res()
        }, trimDuration + 500)

        video.ontimeupdate = () => {
          const elapsed = video.currentTime - start
          setProgress(30 + Math.min(60, Math.round((elapsed / (end - start)) * 60)))
          if (video.currentTime >= end) {
            clearTimeout(timeout)
            recorder.stop(); video.pause(); res()
          }
        }
        recorder.onerror = rej
      })

      setProgress(95); setStatus('Saving…')
      await new Promise(res => setTimeout(res, 300))
      const blob = new Blob(chunks, { type: 'video/webm' })
      setResult({ url: URL.createObjectURL(blob), name: 'trimmed.webm', size: blob.size })
      setProgress(100); setStatus('Done!')
    } catch (e) { setError('Error trimming video: ' + e.message) }
  }

  const fmtSize = (b) => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB'

  return (
    <ToolLayout title="Trim Video" category="Video Tools" subtitle="Cut your video to the exact segment you need. Works entirely in your browser." color="var(--accent)">
      {!file
        ? <DropZone accept="video/*" icon="🎬" label="Drop your video file here" formats="MP4 · WebM · MOV · AVI" onFiles={onFile} />
        : <div className={s.fileItem}><span className={s.fileName}>{file.name}</span><span className={s.fileSize}>{fmt(duration)}</span><button className={s.fileRemove} onClick={() => { setFile(null); setResult(null) }}>×</button></div>
      }
      {file && (
        <>
          <video ref={videoRef} controls style={{ width: '100%', marginTop: 16, background: '#000' }} />
          <div className={s.controls}>
            <div className={s.controlsTitle}>Trim Settings</div>
            <div className={s.row}>
              <span className={s.label}>Start time</span>
              <input type="range" className={s.range} min="0" max={duration} step="0.1" value={start}
                onChange={e => { const v = parseFloat(e.target.value); setStart(Math.min(v, end - 0.1)); if (videoRef.current) videoRef.current.currentTime = v }} />
              <span style={{ fontSize: 13, color: 'var(--text)', minWidth: 52 }}>{fmt(start)}</span>
            </div>
            <div className={s.row}>
              <span className={s.label}>End time</span>
              <input type="range" className={s.range} min="0" max={duration} step="0.1" value={end}
                onChange={e => setEnd(Math.max(parseFloat(e.target.value), start + 0.1))} />
              <span style={{ fontSize: 13, color: 'var(--text)', minWidth: 52 }}>{fmt(end)}</span>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Output duration: <strong style={{ color: 'var(--text)' }}>{fmt(end - start)}</strong>
            </p>
          </div>
        </>
      )}
      <button className={s.actionBtn} onClick={trim} disabled={!file}>Trim Video →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && (
        <div className={s.result}>
          <div><div className={s.resultName}>{result.name}</div><div className={s.resultInfo}>{fmtSize(result.size)}</div></div>
          <a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a>
        </div>
      )}
    </ToolLayout>
  )
}
