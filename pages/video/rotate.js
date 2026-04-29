import { useState, useRef } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

export default function RotateVideo() {
  const [file, setFile] = useState(null)
  const [angle, setAngle] = useState(90)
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

      const swap = angle === 90 || angle === 270
      const canvas = document.createElement('canvas')
      canvas.width = swap ? vid.videoHeight : vid.videoWidth
      canvas.height = swap ? vid.videoWidth : vid.videoHeight
      const ctx = canvas.getContext('2d')
      const rad = (angle * Math.PI) / 180

      const stream = canvas.captureStream(30)
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' })
      const chunks = []
      recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data) }
      recorder.start(100)

      const draw = () => {
        ctx.save()
        ctx.translate(canvas.width / 2, canvas.height / 2)
        ctx.rotate(rad)
        ctx.drawImage(vid, -vid.videoWidth / 2, -vid.videoHeight / 2)
        ctx.restore()
        if (!vid.paused && !vid.ended) requestAnimationFrame(draw)
      }

      vid.play(); draw()
      setStatus('Rotating video…'); setProgress(30)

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
      setResult({ url: URL.createObjectURL(blob), name: `rotated-${angle}.webm` })
      setProgress(100); setStatus('Done!')
    } catch (e) { setError('Error: ' + e.message) }
  }

  return (
    <ToolLayout title="Rotate Video" category="Video Tools" subtitle="Rotate your video 90°, 180°, or 270°. Fix portrait/landscape orientation instantly." color="var(--accent)">
      {!file
        ? <DropZone accept="video/*" icon="🔄" label="Drop your video here" formats="MP4 · WebM · MOV" onFiles={onFile} />
        : <div className={s.fileItem}><span className={s.fileName}>{file.name}</span><button className={s.fileRemove} onClick={() => { setFile(null); setResult(null) }}>×</button></div>
      }
      {file && (
        <>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <video ref={videoRef} controls style={{ maxWidth: 400, width: '100%', marginTop: 16, background: '#000', transform: `rotate(${angle}deg)`, transition: 'transform 0.3s' }} />
          </div>
          <div className={s.controls} style={{ marginTop: 48 }}>
            <div className={s.controlsTitle}>Rotation</div>
            <div className={s.row}>
              {[90, 180, 270].map(a => (
                <button key={a} onClick={() => setAngle(a)} style={{ flex: 1, padding: '12px', background: angle === a ? 'var(--accent)' : 'var(--bg3)', color: angle === a ? '#fff' : 'var(--text-dim)', border: '1px solid var(--border)', cursor: 'pointer', fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 700, transition: 'all .15s' }}>
                  {a === 90 ? '↻ 90°' : a === 180 ? '↩ 180°' : '↺ 270°'}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
      <button className={s.actionBtn} onClick={process} disabled={!file}>Rotate Video →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && <div className={s.result}><div><div className={s.resultName}>{result.name}</div><div className={s.resultInfo}>Rotated {angle}°</div></div><a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a></div>}
    </ToolLayout>
  )
}
