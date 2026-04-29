import { useState } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

export default function RotatePDF() {
  const [file, setFile] = useState(null)
  const [angle, setAngle] = useState(90)
  const [pages, setPages] = useState('all')
  const [pageRange, setPageRange] = useState('')
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const rotate = async () => {
    if (!file) return
    setError(''); setResult(null); setStatus('Loading…'); setProgress(20)
    try {
      const { PDFDocument, degrees } = await import('pdf-lib')
      const buf = await file.arrayBuffer()
      const doc = await PDFDocument.load(buf)
      const total = doc.getPageCount()
      let indices = []
      if (pages === 'all') indices = Array.from({ length: total }, (_, i) => i)
      else {
        pageRange.split(',').forEach(part => {
          const [a, b] = part.trim().split('-').map(Number)
          if (b) for (let i = a - 1; i < Math.min(b, total); i++) indices.push(i)
          else if (!isNaN(a) && a >= 1 && a <= total) indices.push(a - 1)
        })
      }
      setProgress(50); setStatus('Rotating pages…')
      indices.forEach(i => {
        const page = doc.getPage(i)
        const current = page.getRotation().angle
        page.setRotation(degrees((current + parseInt(angle)) % 360))
      })
      setProgress(85); setStatus('Saving…')
      const bytes = await doc.save()
      const blob = new Blob([bytes], { type: 'application/pdf' })
      setResult({ url: URL.createObjectURL(blob), name: 'rotated.pdf' })
      setProgress(100); setStatus('Done!')
    } catch (e) { setError('Error: ' + e.message) }
  }

  return (
    <ToolLayout title="Rotate PDF" category="PDF Tools" subtitle="Rotate pages in your PDF — rotate all or specific pages by 90°, 180°, or 270°." color="var(--accent3)">
      {!file
        ? <DropZone accept=".pdf" icon="🔄" label="Drop your PDF here" formats="PDF files only" onFiles={([f]) => { setFile(f); setResult(null) }} />
        : <div className={s.fileItem}><span className={s.fileName}>{file.name}</span><button className={s.fileRemove} onClick={() => { setFile(null); setResult(null) }}>×</button></div>
      }

      {file && (
        <div className={s.controls}>
          <div className={s.controlsTitle}>Rotation Settings</div>
          <div className={s.row}>
            <span className={s.label}>Rotation</span>
            {[90, 180, 270].map(a => (
              <button key={a} onClick={() => setAngle(a)} style={{ padding: '8px 18px', background: angle === a ? 'var(--accent)' : 'var(--bg3)', color: angle === a ? '#fff' : 'var(--text-dim)', border: '1px solid var(--border)', cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 13, transition: 'all .15s' }}>
                {a}°
              </button>
            ))}
          </div>
          <div className={s.row}>
            <span className={s.label}>Apply to</span>
            <select className={s.select} value={pages} onChange={e => setPages(e.target.value)}>
              <option value="all">All pages</option>
              <option value="range">Specific pages</option>
            </select>
          </div>
          {pages === 'range' && (
            <div className={s.row}>
              <span className={s.label}>Pages</span>
              <input className={s.input} value={pageRange} onChange={e => setPageRange(e.target.value)} placeholder="e.g. 1, 3-5, 7" style={{ flex: 1 }} />
            </div>
          )}
        </div>
      )}

      <button className={s.actionBtn} onClick={rotate} disabled={!file}>Rotate PDF →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && <div className={s.result}><div><div className={s.resultName}>{result.name}</div></div><a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a></div>}
    </ToolLayout>
  )
}
