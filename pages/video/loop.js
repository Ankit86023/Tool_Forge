import { useState, useRef } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

export default function LoopVideo() {
  const [file, setFile] = useState(null)
  const [loops, setLoops] = useState(2)
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const videoRef = useRef()

  const onFile = ([f]) => {
    setFile(f); setResult(null); setError('')
    if (videoRef.current) videoRef.current.src = URL.createObjectURL(f)
  }

  const loop = async () => {
    if (!file) return
    setError(''); setResult(null); setStatus('Preparing…'); setProgress(10)
    try {
      const url = URL.createObjectURL(file)
      const video = document.createElement('video')
      video.src = url; video.muted = true
      await new Promise(res => { video.onloadedmetadata = res })
      const duration = video.duration
      const stream = video.captureStream ? video.captureStream() : video.mozCaptureStream()
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' })
      const chunks = []
      recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data) }
      recorder.start(100)
      setStatus('Recording loops…')
      for (let i = 0; i < loops; i++) {
        video.currentTime = 0
        await video.play()
        await new Promise(res => setTimeout(res, duration * 1000 + 200))
        video.pause()
        setProgress(10 + Math.round(((i + 1) / loops) * 80))
        setStatus(`Loop ${i + 1} of ${loops} done…`)
      }
      recorder.stop()
      await new Promise(res => setTimeout(res, 500))
      const blob = new Blob(chunks, { type: 'video/webm' })
      setResult({ url: URL.createObjectURL(blob), name: `looped-${loops}x.webm` })
      setProgress(100); setStatus('Done!')
    } catch (e) { setError('Error: ' + e.message) }
  }

  return (
    <ToolLayout title="Loop Video" category="Video Tools" subtitle="Repeat your video multiple times and download as a single seamless file." color="var(--accent)">
      {!file
        ? <DropZone accept="video/*" icon="🔁" label="Drop your video here" formats="MP4 · WebM · MOV" onFiles={onFile} />
        : <div className={s.fileItem}><span className={s.fileName}>{file.name}</span><button className={s.fileRemove} onClick={() => { setFile(null); setResult(null) }}>×</button></div>
      }
      {file && (
        <>
          <video ref={videoRef} controls style={{ width: '100%', marginTop: 16, background: '#000' }} />
          <div className={s.controls}>
            <div className={s.controlsTitle}>Loop Settings</div>
            <div className={s.row}>
              <span className={s.label}>Number of loops</span>
              {[2, 3, 4, 5, 10].map(n => (
                <button key={n} onClick={() => setLoops(n)} style={{ padding: '8px 14px', background: loops === n ? 'var(--accent)' : 'var(--bg3)', color: loops === n ? '#fff' : 'var(--text-dim)', border: '1px solid var(--border)', cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 13, transition: 'all .15s' }}>{n}×</button>
              ))}
              <input className={s.input} type="number" min="2" max="20" value={loops} onChange={e => setLoops(parseInt(e.target.value))} style={{ width: 70 }} />
            </div>
          </div>
        </>
      )}
      <button className={s.actionBtn} onClick={loop} disabled={!file}>Create Looped Video →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && <div className={s.result}><div><div className={s.resultName}>{result.name}</div><div className={s.resultInfo}>{loops} loops</div></div><a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a></div>}
    </ToolLayout>
  )
}
