import { useState, useRef } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

export default function VideoConverter() {
  const [files, setFiles] = useState([])
  const [codec, setCodec] = useState('video/webm;codecs=vp9')
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [results, setResults] = useState([])
  const [error, setError] = useState('')

  const addFiles = (f) => { setFiles(prev => [...prev, ...f]); setResults([]); setError('') }
  const remove = (i) => setFiles(prev => prev.filter((_, idx) => idx !== i))

  const CODECS = [
    { id: 'video/webm;codecs=vp9', label: 'WebM VP9', ext: 'webm', desc: 'Best quality, modern' },
    { id: 'video/webm;codecs=vp8', label: 'WebM VP8', ext: 'webm', desc: 'Wider compatibility' },
    { id: 'video/webm', label: 'WebM', ext: 'webm', desc: 'Auto codec selection' },
  ]

  const selectedCodec = CODECS.find(c => c.id === codec) || CODECS[0]

  const convert = async () => {
    if (!files.length) return
    setError(''); setResults([]); setStatus('Starting…'); setProgress(5)
    const out = []

    for (let fi = 0; fi < files.length; fi++) {
      setStatus(`Processing file ${fi + 1} of ${files.length}…`)
      try {
        const vid = document.createElement('video')
        vid.src = URL.createObjectURL(files[fi]); vid.muted = true
        await new Promise(res => { vid.onloadedmetadata = res })

        const canvas = document.createElement('canvas')
        canvas.width = vid.videoWidth; canvas.height = vid.videoHeight
        const ctx = canvas.getContext('2d')

        const mimeType = MediaRecorder.isTypeSupported(codec) ? codec : 'video/webm'
        const stream = canvas.captureStream(30)
        const recorder = new MediaRecorder(stream, { mimeType })
        const chunks = []
        recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data) }
        recorder.start(100)

        vid.play()
        const draw = () => {
          ctx.drawImage(vid, 0, 0)
          if (!vid.paused && !vid.ended) requestAnimationFrame(draw)
        }
        draw()

        const dur = vid.duration * 1000
        await new Promise(res => {
          const start = Date.now()
          const iv = setInterval(() => {
            setProgress(5 + Math.round(((fi / files.length) + ((Date.now() - start) / dur) / files.length) * 90))
            if (Date.now() - start >= dur + 500) { clearInterval(iv); recorder.stop(); vid.pause(); res() }
          }, 200)
          vid.onended = () => { clearInterval(iv); recorder.stop(); res() }
        })

        await new Promise(res => setTimeout(res, 400))
        const blob = new Blob(chunks, { type: mimeType })
        const baseName = files[fi].name.replace(/\.[^.]+$/, '')
        out.push({ url: URL.createObjectURL(blob), name: `${baseName}.${selectedCodec.ext}`, size: blob.size })
      } catch (e) {
        out.push({ error: e.message, name: files[fi].name })
      }
    }

    setResults(out); setProgress(100); setStatus('Done!')
  }

  const fmt = (b) => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB'

  return (
    <ToolLayout title="Video Converter" category="Convert" subtitle="Re-encode video files to WebM format using VP8 or VP9 codec — all in the browser." color="var(--green)">
      <DropZone accept="video/*" multiple icon="🔄" label="Drop video files here" formats="MP4 · MOV · AVI · WebM · MKV" onFiles={addFiles} />

      {files.length > 0 && (
        <div className={s.fileList}>
          {files.map((f, i) => (
            <div key={i} className={s.fileItem}>
              <span className={s.fileName}>{f.name}</span>
              <span className={s.fileSize}>{fmt(f.size)}</span>
              <button className={s.fileRemove} onClick={() => remove(i)}>×</button>
            </div>
          ))}
        </div>
      )}

      {files.length > 0 && (
        <div className={s.controls}>
          <div className={s.controlsTitle}>Output Format</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            {CODECS.map(c => (
              <button key={c.id} onClick={() => setCodec(c.id)}
                style={{ padding: '12px 16px', background: codec === c.id ? 'var(--green)' : 'var(--bg3)', color: codec === c.id ? '#000' : 'var(--text-dim)', border: `1px solid ${codec === c.id ? 'var(--green)' : 'var(--border)'}`, cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 13, textAlign: 'left', transition: 'all .15s', flex: '1 1 160px' }}>
                <div style={{ fontWeight: 700, marginBottom: 2 }}>{c.label}</div>
                <div style={{ fontSize: 11, opacity: 0.7 }}>{c.desc}</div>
              </button>
            ))}
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Browser-based video conversion outputs WebM format. For MP4 output a server-side tool (FFmpeg) is required.
          </p>
        </div>
      )}

      <button className={s.actionBtn} onClick={convert} disabled={!files.length}>
        Convert {files.length > 1 ? `${files.length} Videos` : 'Video'} →
      </button>

      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}

      {results.length > 0 && (
        <div className={s.fileList} style={{ marginTop: 24 }}>
          {results.map((r, i) => (
            <div key={i} className={s.result} style={{ marginTop: 0 }}>
              <div>
                <div className={s.resultName}>{r.name}</div>
                <div className={s.resultInfo}>{r.error ? `⚠ ${r.error}` : fmt(r.size)}</div>
              </div>
              {r.url && <a href={r.url} download={r.name}><button className={s.downloadBtn}>⬇ Download</button></a>}
            </div>
          ))}
        </div>
      )}
    </ToolLayout>
  )
}
