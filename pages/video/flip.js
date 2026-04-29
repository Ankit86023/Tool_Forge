import { useState, useRef } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

export default function FlipVideo() {
  const [file, setFile] = useState(null)
  const [flipH, setFlipH] = useState(true)
  const [flipV, setFlipV] = useState(false)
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

      const canvas = document.createElement('canvas')
      canvas.width = vid.videoWidth; canvas.height = vid.videoHeight
      const ctx = canvas.getContext('2d')

      const stream = canvas.captureStream(30)
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' })
      const chunks = []
      recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data) }
      recorder.start(100)

      const draw = () => {
        ctx.save()
        ctx.setTransform(flipH ? -1 : 1, 0, 0, flipV ? -1 : 1, flipH ? canvas.width : 0, flipV ? canvas.height : 0)
        ctx.drawImage(vid, 0, 0)
        ctx.restore()
        if (!vid.paused && !vid.ended) requestAnimationFrame(draw)
      }

      vid.play()
      draw()
      setStatus('Flipping video…'); setProgress(30)

      await new Promise(res => {
        const start = Date.now()
        const dur = vid.duration * 1000
        const iv = setInterval(() => {
          setProgress(30 + Math.min(60, Math.round(((Date.now() - start) / dur) * 60)))
          if (Date.now() - start >= dur + 300) { clearInterval(iv); res() }
        }, 200)
        vid.onended = () => { clearInterval(iv); res() }
      })

      recorder.stop()
      await new Promise(res => setTimeout(res, 400))
      const blob = new Blob(chunks, { type: 'video/webm' })
      setResult({ url: URL.createObjectURL(blob), name: 'flipped.webm' })
      setProgress(100); setStatus('Done!')
    } catch (e) { setError('Error: ' + e.message) }
  }

  return (
    <ToolLayout title="Flip Video" category="Video Tools" subtitle="Mirror your video horizontally or vertically. Fix selfie orientation or create mirror effects." color="var(--accent)">
      {!file
        ? <DropZone accept="video/*" icon="↔️" label="Drop your video here" formats="MP4 · WebM · MOV" onFiles={onFile} />
        : <div className={s.fileItem}><span className={s.fileName}>{file.name}</span><button className={s.fileRemove} onClick={() => { setFile(null); setResult(null) }}>×</button></div>
      }
      {file && (
        <>
          <video ref={videoRef} controls style={{ width: '100%', marginTop: 16, background: '#000', transform: `scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})` }} />
          <div className={s.controls}>
            <div className={s.controlsTitle}>Flip Settings</div>
            <label className={s.checkRow}>
              <input type="checkbox" checked={flipH} onChange={e => setFlipH(e.target.checked)} />
              <span className={s.checkLabel}>Flip Horizontal (mirror)</span>
            </label>
            <label className={s.checkRow}>
              <input type="checkbox" checked={flipV} onChange={e => setFlipV(e.target.checked)} />
              <span className={s.checkLabel}>Flip Vertical (upside down)</span>
            </label>
          </div>
        </>
      )}
      <button className={s.actionBtn} onClick={process} disabled={!file || (!flipH && !flipV)}>Flip Video →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && <div className={s.result}><div><div className={s.resultName}>{result.name}</div></div><a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a></div>}
    </ToolLayout>
  )
}
