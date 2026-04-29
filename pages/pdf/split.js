import { useState } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

export default function SplitPDF() {
  const [file, setFile] = useState(null)
  const [pageCount, setPageCount] = useState(0)
  const [mode, setMode] = useState('all') // all | range | every
  const [range, setRange] = useState('')
  const [every, setEvery] = useState(1)
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [results, setResults] = useState([])
  const [error, setError] = useState('')

  const onFile = async ([f]) => {
    setFile(f); setResults([]); setError(''); setStatus('Reading PDF…')
    try {
      const { PDFDocument } = await import('pdf-lib')
      const buf = await f.arrayBuffer()
      const doc = await PDFDocument.load(buf)
      setPageCount(doc.getPageCount())
      setStatus(`Loaded — ${doc.getPageCount()} pages`)
    } catch { setError('Could not read PDF file.') }
  }

  const parseRange = (str, total) => {
    const pages = new Set()
    str.split(',').forEach(part => {
      const [a, b] = part.trim().split('-').map(Number)
      if (b) for (let i = a; i <= Math.min(b, total); i++) pages.add(i - 1)
      else if (!isNaN(a) && a >= 1 && a <= total) pages.add(a - 1)
    })
    return [...pages].sort((a, b) => a - b)
  }

  const split = async () => {
    if (!file) return
    setError(''); setResults([]); setStatus('Loading…'); setProgress(10)
    try {
      const { PDFDocument } = await import('pdf-lib')
      const buf = await file.arrayBuffer()
      const src = await PDFDocument.load(buf)
      const total = src.getPageCount()
      const blobs = []

      if (mode === 'all') {
        for (let i = 0; i < total; i++) {
          setProgress(10 + Math.round((i / total) * 85))
          setStatus(`Extracting page ${i + 1}…`)
          const doc = await PDFDocument.create()
          const [pg] = await doc.copyPages(src, [i])
          doc.addPage(pg)
          const bytes = await doc.save()
          blobs.push({ name: `page-${i + 1}.pdf`, url: URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' })) })
        }
      } else if (mode === 'range') {
        const indices = parseRange(range, total)
        if (!indices.length) { setError('Invalid page range.'); return }
        const doc = await PDFDocument.create()
        const pages = await doc.copyPages(src, indices)
        pages.forEach(p => doc.addPage(p))
        const bytes = await doc.save()
        blobs.push({ name: 'extracted-pages.pdf', url: URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' })) })
      } else {
        const n = parseInt(every)
        for (let i = 0; i < total; i += n) {
          const indices = Array.from({ length: Math.min(n, total - i) }, (_, k) => i + k)
          const doc = await PDFDocument.create()
          const pages = await doc.copyPages(src, indices)
          pages.forEach(p => doc.addPage(p))
          const bytes = await doc.save()
          blobs.push({ name: `pages-${i + 1}-${i + indices.length}.pdf`, url: URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' })) })
        }
      }

      setResults(blobs); setProgress(100); setStatus('Done!')
    } catch (e) { setError('Error: ' + e.message) }
  }

  return (
    <ToolLayout title="Split PDF" category="PDF Tools" subtitle="Extract pages or split a PDF into multiple documents." color="var(--accent3)">
      {!file ? <DropZone accept=".pdf" icon="✂️" label="Drop your PDF here" formats="PDF files only" onFiles={onFile} /> : (
        <div className={s.fileItem}>
          <span className={s.fileName}>{file.name}</span>
          <span className={s.fileSize}>{pageCount} pages</span>
          <button className={s.fileRemove} onClick={() => { setFile(null); setPageCount(0); setResults([]) }}>×</button>
        </div>
      )}

      {file && (
        <div className={s.controls}>
          <div className={s.controlsTitle}>Split Options</div>
          <div className={s.row}>
            <span className={s.label}>Mode</span>
            <select className={s.select} value={mode} onChange={e => setMode(e.target.value)}>
              <option value="all">Extract every page individually</option>
              <option value="range">Extract specific pages</option>
              <option value="every">Split every N pages</option>
            </select>
          </div>
          {mode === 'range' && (
            <div className={s.row}>
              <span className={s.label}>Pages</span>
              <input className={s.input} value={range} onChange={e => setRange(e.target.value)} placeholder="e.g. 1-3, 5, 7-9" style={{ flex: 1 }} />
            </div>
          )}
          {mode === 'every' && (
            <div className={s.row}>
              <span className={s.label}>Pages per file</span>
              <input className={s.input} type="number" min="1" value={every} onChange={e => setEvery(e.target.value)} style={{ width: 80 }} />
            </div>
          )}
        </div>
      )}

      <button className={s.actionBtn} onClick={split} disabled={!file}>Split PDF →</button>

      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {results.length > 0 && (
        <div className={s.fileList} style={{ marginTop: 24 }}>
          {results.map((r, i) => (
            <div key={i} className={s.result} style={{ marginTop: 0 }}>
              <div><div className={s.resultName}>{r.name}</div></div>
              <a href={r.url} download={r.name}><button className={s.downloadBtn}>⬇ Download</button></a>
            </div>
          ))}
        </div>
      )}
    </ToolLayout>
  )
}
