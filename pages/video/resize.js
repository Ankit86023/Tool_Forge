import { useState, useRef } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

const PRESETS = [
  { label: '1080p', w: 1920, h: 1080 },
  { label: '720p', w: 1280, h: 720 },
  { label: '480p', w: 854, h: 480 },
  { label: 'Square 1:1', w: 1080, h: 1080 },
  { label: 'Portrait 9:16', w: 1080, h: 1920 },
  { label: '4K', w: 3840, h: 2160 },
]

export default function ResizeVideo() {
  const [file, setFile] = useState(null)
  const [vidSize, setVidSize] = useState({ w: 0, h: 0 })
  const [outW, setOutW] = useState(1280)
  const [outH, setOutH] = useState(720)
  const [keepAspect, setKeepAspect] = useState(true)
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const videoRef = useRef()

  const onFile = ([f]) => {
    setFile(f); setResult(null)
    const v = document.createElement('video')
    v.onloadedmetadata = () => { setVidSize({ w: v.videoWidth, h: v.videoHeight }); setOutW(v.videoWidth); setOutH(v.videoHeight) }
    v.src = URL.createObjectURL(f)
    if (videoRef.current) videoRef.current.src = URL.createObjectURL(f)
  }

  const handleW = (v) => {
    setOutW(v)
    if (keepAspect && vidSize.w) setOutH(Math.round(v * vidSize.h / vidSize.w))
  }
  const handleH = (v) => {
    setOutH(v)
    if (keepAspect && vidSize.h) setOutW(Math.round(v * vidSize.w / vidSize.h))
  }

  const process = async () => {
    if (!file) return
    setError(''); setResult(null); setStatus('Preparing…'); setProgress(10)
    try {
      const vid = document.createElement('video')
      vid.src = URL.createObjectURL(file); vid.muted = true
      await new Promise(res => { vid.onloadedmetadata = res })

      const canvas = document.createElement('canvas')
      canvas.width = outW; canvas.height = outH
      const ctx = canvas.getContext('2d')

      const stream = canvas.captureStream(30)
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' })
      const chunks = []
      recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data) }
      recorder.start(100)

      const draw = () => {
        ctx.drawImage(vid, 0, 0, outW, outH)
        if (!vid.paused && !vid.ended) requestAnimationFrame(draw)
      }

      vid.play(); draw()
      setStatus('Resizing…'); setProgress(30)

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
      setResult({ url: URL.createObjectURL(blob), name: `resized-${outW}x${outH}.webm` })
      setProgress(100); setStatus('Done!')
    } catch (e) { setError('Error: ' + e.message) }
  }

  return (
    <ToolLayout title="Resize Video" category="Video Tools" subtitle="Change video resolution and dimensions. Pick a preset or enter custom dimensions." color="var(--accent)">
      {!file
        ? <DropZone accept="video/*" icon="📐" label="Drop your video here" formats="MP4 · WebM · MOV" onFiles={onFile} />
        : <div className={s.fileItem}><span className={s.fileName}>{file.name}</span><span className={s.fileSize}>{vidSize.w}×{vidSize.h}</span><button className={s.fileRemove} onClick={() => { setFile(null); setResult(null) }}>×</button></div>
      }
      {file && (
        <>
          <video ref={videoRef} controls style={{ width: '100%', marginTop: 16, background: '#000' }} />
          <div className={s.controls}>
            <div className={s.controlsTitle}>Output Size</div>
            <div className={s.row} style={{ flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
              {PRESETS.map(p => (
                <button key={p.label} onClick={() => { setOutW(p.w); setOutH(p.h) }}
                  style={{ padding: '6px 12px', background: outW === p.w && outH === p.h ? 'var(--accent)' : 'var(--bg3)', color: outW === p.w && outH === p.h ? '#fff' : 'var(--text-dim)', border: '1px solid var(--border)', cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 12, transition: 'all .15s' }}>
                  {p.label}
                </button>
              ))}
            </div>
            <div className={s.row}>
              <span className={s.label}>Width</span>
              <input type="number" className={s.input} value={outW} onChange={e => handleW(parseInt(e.target.value))} min="1" />
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>×</span>
              <input type="number" className={s.input} value={outH} onChange={e => handleH(parseInt(e.target.value))} min="1" />
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Height (px)</span>
            </div>
            <label className={s.checkRow}>
              <input type="checkbox" checked={keepAspect} onChange={e => setKeepAspect(e.target.checked)} />
              <span className={s.checkLabel}>Keep aspect ratio</span>
            </label>
          </div>
        </>
      )}
      <button className={s.actionBtn} onClick={process} disabled={!file}>Resize Video →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && <div className={s.result}><div><div className={s.resultName}>{result.name}</div><div className={s.resultInfo}>{outW}×{outH}px</div></div><a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a></div>}
    </ToolLayout>
  )
}
