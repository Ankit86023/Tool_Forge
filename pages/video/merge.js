import { useState, useRef } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

export default function MergeVideos() {
  const [files, setFiles] = useState([])
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const addFiles = (f) => { setFiles(prev => [...prev, ...f]); setResult(null) }
  const remove = (i) => setFiles(prev => prev.filter((_, idx) => idx !== i))
  const move = (i, dir) => {
    const arr = [...files]; const j = i + dir
    if (j < 0 || j >= arr.length) return
    ;[arr[i], arr[j]] = [arr[j], arr[i]]; setFiles(arr)
  }

  const merge = async () => {
    if (files.length < 2) { setError('Add at least 2 video files.'); return }
    setError(''); setResult(null); setStatus('Preparing first video…'); setProgress(10)
    try {
      // Load first video to get dimensions
      const firstVid = document.createElement('video')
      firstVid.src = URL.createObjectURL(files[0]); firstVid.muted = true
      await new Promise(res => { firstVid.onloadedmetadata = res })

      const canvas = document.createElement('canvas')
      canvas.width = firstVid.videoWidth; canvas.height = firstVid.videoHeight
      const ctx = canvas.getContext('2d')

      const stream = canvas.captureStream(30)
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' })
      const chunks = []
      recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data) }
      recorder.start(100)

      for (let i = 0; i < files.length; i++) {
        setStatus(`Playing clip ${i + 1} of ${files.length}…`)
        const vid = document.createElement('video')
        vid.src = URL.createObjectURL(files[i]); vid.muted = true
        await new Promise(res => { vid.onloadedmetadata = res })

        const draw = () => {
          ctx.drawImage(vid, 0, 0, canvas.width, canvas.height)
          if (!vid.paused && !vid.ended) requestAnimationFrame(draw)
        }
        vid.play(); draw()

        await new Promise(res => { vid.onended = () => { setTimeout(res, 200) }; setTimeout(res, vid.duration * 1000 + 500) })
        setProgress(10 + Math.round(((i + 1) / files.length) * 85))
      }

      recorder.stop()
      await new Promise(res => setTimeout(res, 500))
      const blob = new Blob(chunks, { type: 'video/webm' })
      setResult({ url: URL.createObjectURL(blob), name: 'merged.webm' })
      setProgress(100); setStatus('Done!')
    } catch (e) { setError('Error: ' + e.message) }
  }

  const fmt = (b) => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB'

  return (
    <ToolLayout title="Merge Videos" category="Video Tools" subtitle="Join multiple video clips into one seamless video. Reorder clips before merging." color="var(--accent)">
      <DropZone accept="video/*" multiple icon="🎞️" label="Drop video files here" formats="MP4 · WebM · MOV" onFiles={addFiles} />
      {files.length > 0 && (
        <div className={s.fileList}>
          {files.map((f, i) => (
            <div key={i} className={s.fileItem}>
              <span style={{ color: 'var(--accent)', fontSize: 12, minWidth: 24 }}>{i + 1}</span>
              <span className={s.fileName}>{f.name}</span>
              <span className={s.fileSize}>{fmt(f.size)}</span>
              <button className={s.fileRemove} onClick={() => move(i, -1)} title="Move up">↑</button>
              <button className={s.fileRemove} onClick={() => move(i, 1)} title="Move down">↓</button>
              <button className={s.fileRemove} onClick={() => remove(i)}>×</button>
            </div>
          ))}
        </div>
      )}
      <button className={s.actionBtn} onClick={merge} disabled={files.length < 2}>Merge {files.length > 1 ? files.length : ''} Videos →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && <div className={s.result}><div><div className={s.resultName}>{result.name}</div><div className={s.resultInfo}>{files.length} clips merged</div></div><a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a></div>}
    </ToolLayout>
  )
}
