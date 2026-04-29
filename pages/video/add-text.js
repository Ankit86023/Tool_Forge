import { useState, useRef } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

export default function AddTextToVideo() {
  const [file, setFile] = useState(null)
  const [text, setText] = useState('Your Text Here')
  const [fontSize, setFontSize] = useState(48)
  const [color, setColor] = useState('#ffffff')
  const [position, setPosition] = useState('bottom')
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
    if (!file || !text) return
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

      const posY = position === 'top' ? fontSize + 20 : position === 'center' ? canvas.height / 2 : canvas.height - 24

      const draw = () => {
        ctx.drawImage(vid, 0, 0)
        ctx.font = `bold ${fontSize}px sans-serif`
        ctx.textAlign = 'center'
        ctx.shadowColor = 'rgba(0,0,0,0.8)'
        ctx.shadowBlur = 8
        ctx.fillStyle = color
        ctx.fillText(text, canvas.width / 2, posY)
        if (!vid.paused && !vid.ended) requestAnimationFrame(draw)
      }

      vid.play(); draw()
      setStatus('Adding text overlay…'); setProgress(30)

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
      setResult({ url: URL.createObjectURL(blob), name: 'video-with-text.webm' })
      setProgress(100); setStatus('Done!')
    } catch (e) { setError('Error: ' + e.message) }
  }

  return (
    <ToolLayout title="Add Text to Video" category="Video Tools" subtitle="Overlay text, titles, or captions on your video. Customize font size, color, and position." color="var(--accent)">
      {!file
        ? <DropZone accept="video/*" icon="📝" label="Drop your video here" formats="MP4 · WebM · MOV" onFiles={onFile} />
        : <div className={s.fileItem}><span className={s.fileName}>{file.name}</span><button className={s.fileRemove} onClick={() => { setFile(null); setResult(null) }}>×</button></div>
      }
      {file && (
        <>
          <video ref={videoRef} controls style={{ width: '100%', marginTop: 16, background: '#000' }} />
          <div className={s.controls}>
            <div className={s.controlsTitle}>Text Settings</div>
            <div className={s.row}>
              <span className={s.label}>Text</span>
              <input className={s.input} value={text} onChange={e => setText(e.target.value)} placeholder="Enter your text" style={{ flex: 1 }} />
            </div>
            <div className={s.row}>
              <span className={s.label}>Font size</span>
              <input type="range" className={s.range} min="16" max="120" value={fontSize} onChange={e => setFontSize(e.target.value)} />
              <span style={{ fontSize: 13, color: 'var(--text)', minWidth: 36 }}>{fontSize}px</span>
            </div>
            <div className={s.row}>
              <span className={s.label}>Color</span>
              <input type="color" value={color} onChange={e => setColor(e.target.value)} style={{ width: 48, height: 36, border: '1px solid var(--border)', background: 'none', cursor: 'pointer', padding: 2 }} />
              <span style={{ fontSize: 13, color: 'var(--text-dim)' }}>{color}</span>
            </div>
            <div className={s.row}>
              <span className={s.label}>Position</span>
              {['top', 'center', 'bottom'].map(p => (
                <button key={p} onClick={() => setPosition(p)} style={{ padding: '8px 16px', background: position === p ? 'var(--accent)' : 'var(--bg3)', color: position === p ? '#fff' : 'var(--text-dim)', border: '1px solid var(--border)', cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 12, textTransform: 'capitalize', transition: 'all .15s' }}>{p}</button>
              ))}
            </div>
          </div>
        </>
      )}
      <button className={s.actionBtn} onClick={process} disabled={!file || !text}>Add Text to Video →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && <div className={s.result}><div><div className={s.resultName}>{result.name}</div></div><a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a></div>}
    </ToolLayout>
  )
}
