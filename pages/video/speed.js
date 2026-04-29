import { useState, useRef } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

export default function VideoSpeed() {
  const [file, setFile] = useState(null)
  const [speed, setSpeed] = useState(1.5)
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const videoRef = useRef()

  const onFile = ([f]) => {
    setFile(f); setResult(null)
    if (videoRef.current) videoRef.current.src = URL.createObjectURL(f)
  }

  const process = async () => {
    if (!file) return
    setError(''); setResult(null); setStatus('Preparing…'); setProgress(10)
    try {
      const vid = document.createElement('video')
      vid.src = URL.createObjectURL(file); vid.muted = true
      await new Promise(res => { vid.onloadedmetadata = res })
      vid.playbackRate = speed

      const stream = vid.captureStream ? vid.captureStream(30) : vid.mozCaptureStream(30)
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' })
      const chunks = []
      recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data) }
      recorder.start(100)
      vid.play()
      setStatus('Processing video…'); setProgress(30)

      const adjustedDuration = (vid.duration / speed) * 1000
      await new Promise(res => {
        const start = Date.now()
        const interval = setInterval(() => {
          const elapsed = Date.now() - start
          setProgress(30 + Math.min(60, Math.round((elapsed / adjustedDuration) * 60)))
          if (elapsed >= adjustedDuration + 500) { clearInterval(interval); res() }
        }, 200)
        vid.onended = () => { clearInterval(interval); res() }
      })

      recorder.stop()
      await new Promise(res => setTimeout(res, 400))
      const blob = new Blob(chunks, { type: 'video/webm' })
      setResult({ url: URL.createObjectURL(blob), name: `speed-${speed}x.webm` })
      setProgress(100); setStatus('Done!')
    } catch (e) { setError('Error: ' + e.message) }
  }

  const presets = [0.25, 0.5, 0.75, 1.25, 1.5, 2]

  return (
    <ToolLayout title="Change Video Speed" category="Video Tools" subtitle="Speed up or slow down any video. Create slow motion or time-lapse effects." color="var(--accent)">
      {!file
        ? <DropZone accept="video/*" icon="⚡" label="Drop your video here" formats="MP4 · WebM · MOV" onFiles={onFile} />
        : <div className={s.fileItem}><span className={s.fileName}>{file.name}</span><button className={s.fileRemove} onClick={() => { setFile(null); setResult(null) }}>×</button></div>
      }
      {file && (
        <>
          <video ref={videoRef} controls style={{ width: '100%', marginTop: 16, background: '#000' }} />
          <div className={s.controls}>
            <div className={s.controlsTitle}>Speed Settings</div>
            <div className={s.row} style={{ flexWrap: 'wrap', gap: 8 }}>
              {presets.map(p => (
                <button key={p} onClick={() => setSpeed(p)} style={{ padding: '8px 14px', background: speed === p ? 'var(--accent)' : 'var(--bg3)', color: speed === p ? '#fff' : 'var(--text-dim)', border: '1px solid var(--border)', cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 13, transition: 'all .15s' }}>{p}×</button>
              ))}
            </div>
            <div className={s.row} style={{ marginTop: 12 }}>
              <span className={s.label}>Custom</span>
              <input type="range" className={s.range} min="0.1" max="4" step="0.05" value={speed} onChange={e => setSpeed(parseFloat(e.target.value))} />
              <span style={{ fontSize: 13, color: 'var(--text)', minWidth: 40 }}>{speed}×</span>
            </div>
          </div>
        </>
      )}
      <button className={s.actionBtn} onClick={process} disabled={!file}>Change Speed →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && <div className={s.result}><div><div className={s.resultName}>{result.name}</div><div className={s.resultInfo}>{speed}× speed</div></div><a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a></div>}
    </ToolLayout>
  )
}
