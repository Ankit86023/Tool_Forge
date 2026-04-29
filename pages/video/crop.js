import { useState, useRef, useEffect } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

export default function CropVideo() {
  const [file, setFile] = useState(null)
  const [vidSize, setVidSize] = useState({ w: 0, h: 0 })
  const [crop, setCrop] = useState({ x: 0, y: 0, w: 100, h: 100 })
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const videoRef = useRef()

  const onFile = ([f]) => {
    setFile(f); setResult(null); setError('')
    const url = URL.createObjectURL(f)
    const v = document.createElement('video')
    v.onloadedmetadata = () => {
      setVidSize({ w: v.videoWidth, h: v.videoHeight })
      setCrop({ x: 0, y: 0, w: v.videoWidth, h: v.videoHeight })
    }
    v.src = url
    if (videoRef.current) videoRef.current.src = url
  }

  const process = async () => {
    if (!file) return
    setError(''); setResult(null); setStatus('Preparing…'); setProgress(10)
    try {
      const vid = document.createElement('video')
      vid.src = URL.createObjectURL(file); vid.muted = true
      await new Promise(res => { vid.onloadedmetadata = res })

      const canvas = document.createElement('canvas')
      canvas.width = crop.w; canvas.height = crop.h
      const ctx = canvas.getContext('2d')

      const stream = canvas.captureStream(30)
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' })
      const chunks = []
      recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data) }
      recorder.start(100)

      const draw = () => {
        ctx.drawImage(vid, crop.x, crop.y, crop.w, crop.h, 0, 0, crop.w, crop.h)
        if (!vid.paused && !vid.ended) requestAnimationFrame(draw)
      }

      vid.play(); draw()
      setStatus('Cropping video…'); setProgress(30)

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
      setResult({ url: URL.createObjectURL(blob), name: 'cropped.webm' })
      setProgress(100); setStatus('Done!')
    } catch (e) { setError('Error: ' + e.message) }
  }

  const field = (label, key, min, max) => (
    <div className={s.row}>
      <span className={s.label}>{label}</span>
      <input type="number" className={s.input} min={min} max={max} value={crop[key]}
        onChange={e => setCrop(prev => ({ ...prev, [key]: parseInt(e.target.value) || 0 }))} />
      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>px</span>
    </div>
  )

  return (
    <ToolLayout title="Crop Video" category="Video Tools" subtitle="Crop your video to any custom region by specifying pixel coordinates." color="var(--accent)">
      {!file
        ? <DropZone accept="video/*" icon="✂️" label="Drop your video here" formats="MP4 · WebM · MOV" onFiles={onFile} />
        : <div className={s.fileItem}><span className={s.fileName}>{file.name}</span><span className={s.fileSize}>{vidSize.w}×{vidSize.h}</span><button className={s.fileRemove} onClick={() => { setFile(null); setResult(null) }}>×</button></div>
      }
      {file && (
        <>
          <video ref={videoRef} controls style={{ width: '100%', marginTop: 16, background: '#000' }} />
          <div className={s.controls}>
            <div className={s.controlsTitle}>Crop Region (pixels)</div>
            {field('Left (X)', 'x', 0, vidSize.w)}
            {field('Top (Y)', 'y', 0, vidSize.h)}
            {field('Width', 'w', 1, vidSize.w)}
            {field('Height', 'h', 1, vidSize.h)}
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
              Output: <strong style={{ color: 'var(--text)' }}>{crop.w}×{crop.h}px</strong> — Source: {vidSize.w}×{vidSize.h}px
            </p>
          </div>
        </>
      )}
      <button className={s.actionBtn} onClick={process} disabled={!file}>Crop Video →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && <div className={s.result}><div><div className={s.resultName}>{result.name}</div><div className={s.resultInfo}>{crop.w}×{crop.h}px</div></div><a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a></div>}
    </ToolLayout>
  )
}
