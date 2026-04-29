import { useState } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

export default function PDFToJPG() {
  const [file, setFile] = useState(null)
  const [quality, setQuality] = useState(90)
  const [scale, setScale] = useState(2)
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [results, setResults] = useState([])
  const [error, setError] = useState('')

  const convert = async () => {
    if (!file) return
    setError(''); setResults([]); setStatus('Loading PDF.js…'); setProgress(10)
    try {
      // Dynamically load PDF.js from CDN
      if (!window.pdfjsLib) {
        await new Promise((res, rej) => {
          const script = document.createElement('script')
          script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'
          script.onload = res; script.onerror = rej
          document.head.appendChild(script)
        })
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
      }

      setProgress(20); setStatus('Loading PDF…')
      const buf = await file.arrayBuffer()
      const pdf = await window.pdfjsLib.getDocument({ data: buf }).promise
      const total = pdf.numPages
      const out = []

      for (let i = 1; i <= total; i++) {
        setProgress(20 + Math.round((i / total) * 75))
        setStatus(`Rendering page ${i} of ${total}…`)
        const page = await pdf.getPage(i)
        const viewport = page.getViewport({ scale })
        const canvas = document.createElement('canvas')
        canvas.width = viewport.width; canvas.height = viewport.height
        const ctx = canvas.getContext('2d')
        await page.render({ canvasContext: ctx, viewport }).promise
        const blob = await new Promise(res => canvas.toBlob(res, 'image/jpeg', quality / 100))
        out.push({ url: URL.createObjectURL(blob), name: `page-${i}.jpg`, size: blob.size })
      }

      setResults(out); setProgress(100); setStatus(`Done! ${total} pages converted.`)
    } catch (e) { setError('Error: ' + e.message) }
  }

  const fmt = (b) => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB'

  return (
    <ToolLayout title="PDF to JPG" category="PDF Tools" subtitle="Convert each page of a PDF into a high-quality JPG image. Choose quality and resolution." color="var(--accent3)">
      {!file
        ? <DropZone accept=".pdf" icon="🖼️" label="Drop your PDF here" formats="PDF files only" onFiles={([f]) => { setFile(f); setResults([]); setError('') }} />
        : <div className={s.fileItem}><span className={s.fileName}>{file.name}</span><span className={s.fileSize}>{fmt(file.size)}</span><button className={s.fileRemove} onClick={() => { setFile(null); setResults([]) }}>×</button></div>
      }
      {file && (
        <div className={s.controls}>
          <div className={s.controlsTitle}>Output Settings</div>
          <div className={s.row}>
            <span className={s.label}>Quality</span>
            <input type="range" className={s.range} min="50" max="100" value={quality} onChange={e => setQuality(e.target.value)} />
            <span style={{ fontSize: 13, color: 'var(--text)', minWidth: 36 }}>{quality}%</span>
          </div>
          <div className={s.row}>
            <span className={s.label}>Resolution</span>
            <select className={s.select} value={scale} onChange={e => setScale(parseFloat(e.target.value))}>
              <option value="1">Standard (72 DPI)</option>
              <option value="2">High (144 DPI)</option>
              <option value="3">Ultra (216 DPI)</option>
            </select>
          </div>
        </div>
      )}
      <button className={s.actionBtn} onClick={convert} disabled={!file}>Convert to JPG →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {results.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 13, fontWeight: 700, color: 'var(--text-dim)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
            {results.length} Pages Converted
          </div>
          <div className={s.fileList}>
            {results.map((r, i) => (
              <div key={i} className={s.result} style={{ marginTop: 0 }}>
                <div><div className={s.resultName}>{r.name}</div><div className={s.resultInfo}>{fmt(r.size)}</div></div>
                <a href={r.url} download={r.name}><button className={s.downloadBtn}>⬇ Download</button></a>
              </div>
            ))}
          </div>
        </div>
      )}
    </ToolLayout>
  )
}
