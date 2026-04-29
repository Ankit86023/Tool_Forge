import { useState, useRef } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

export default function ImageConverter() {
  const [files, setFiles] = useState([])
  const [format, setFormat] = useState('png')
  const [quality, setQuality] = useState(90)
  const [status, setStatus] = useState('')
  const [results, setResults] = useState([])
  const [error, setError] = useState('')
  const canvasRef = useRef()

  const addFiles = (f) => { setFiles(prev => [...prev, ...f]); setResults([]); setError('') }
  const remove = (i) => setFiles(prev => prev.filter((_, idx) => idx !== i))

  const convert = async () => {
    if (!files.length) return
    setError(''); setResults([]); setStatus('Converting…')
    try {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const out = []
      for (let i = 0; i < files.length; i++) {
        setStatus(`Converting ${i + 1} of ${files.length}…`)
        const file = files[i]
        const img = await new Promise((res, rej) => {
          const im = new Image()
          im.onload = () => res(im)
          im.onerror = rej
          im.src = URL.createObjectURL(file)
        })
        canvas.width = img.width
        canvas.height = img.height
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        if (format === 'jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height) }
        ctx.drawImage(img, 0, 0)
        const mimeType = format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png'
        const q = format === 'png' ? undefined : quality / 100
        const blob = await new Promise(res => canvas.toBlob(res, mimeType, q))
        const baseName = file.name.replace(/\.[^.]+$/, '')
        out.push({ url: URL.createObjectURL(blob), name: `${baseName}.${format}`, size: blob.size })
      }
      setResults(out); setStatus('Done!')
    } catch (e) { setError('Error: ' + e.message) }
  }

  const fmt = (b) => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB'

  return (
    <ToolLayout title="Image Converter" category="Convert" subtitle="Convert images between PNG, JPEG, and WebP formats instantly in your browser." color="var(--green)">
      <DropZone accept="image/*" multiple icon="🖼️" label="Drop images here" formats="JPG · PNG · WEBP · GIF · BMP" onFiles={addFiles} />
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
          <div className={s.controlsTitle}>Output Settings</div>
          <div className={s.row}>
            <span className={s.label}>Output format</span>
            <select className={s.select} value={format} onChange={e => setFormat(e.target.value)}>
              <option value="png">PNG</option>
              <option value="jpeg">JPEG</option>
              <option value="webp">WebP</option>
            </select>
          </div>
          {format !== 'png' && (
            <div className={s.row}>
              <span className={s.label}>Quality</span>
              <input type="range" className={s.range} min="10" max="100" value={quality} onChange={e => setQuality(e.target.value)} />
              <span style={{ fontSize: 13, color: 'var(--text)', minWidth: 36 }}>{quality}%</span>
            </div>
          )}
        </div>
      )}
      <button className={s.actionBtn} onClick={convert} disabled={!files.length}>Convert Images →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div></div>}
      {error && <div className={s.error}>{error}</div>}
      {results.length > 0 && (
        <div className={s.fileList} style={{ marginTop: 24 }}>
          {results.map((r, i) => (
            <div key={i} className={s.result} style={{ marginTop: 0 }}>
              <div><div className={s.resultName}>{r.name}</div><div className={s.resultInfo}>{fmt(r.size)}</div></div>
              <a href={r.url} download={r.name}><button className={s.downloadBtn}>⬇ Download</button></a>
            </div>
          ))}
        </div>
      )}
    </ToolLayout>
  )
}
