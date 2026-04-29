import { useState } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

export default function MergePDF() {
  const [files, setFiles] = useState([])
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const addFiles = (newFiles) => {
    setFiles(prev => [...prev, ...newFiles])
    setResult(null); setError('')
  }
  const remove = (i) => setFiles(prev => prev.filter((_, idx) => idx !== i))
  const move = (i, dir) => {
    const arr = [...files]
    const j = i + dir
    if (j < 0 || j >= arr.length) return
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
    setFiles(arr)
  }

  const merge = async () => {
    if (files.length < 2) { setError('Please add at least 2 PDF files.'); return }
    setError(''); setResult(null); setStatus('Loading pdf-lib…'); setProgress(10)
    try {
      const { PDFDocument } = await import('pdf-lib')
      setStatus('Merging PDFs…'); setProgress(30)
      const merged = await PDFDocument.create()
      for (let i = 0; i < files.length; i++) {
        setProgress(30 + Math.round((i / files.length) * 60))
        setStatus(`Processing file ${i + 1} of ${files.length}…`)
        const buf = await files[i].arrayBuffer()
        const doc = await PDFDocument.load(buf)
        const pages = await merged.copyPages(doc, doc.getPageIndices())
        pages.forEach(p => merged.addPage(p))
      }
      setStatus('Saving…'); setProgress(95)
      const bytes = await merged.save()
      const blob = new Blob([bytes], { type: 'application/pdf' })
      setResult({ url: URL.createObjectURL(blob), name: 'merged.pdf', size: blob.size })
      setProgress(100); setStatus('Done!')
    } catch (e) { setError('Error: ' + e.message) }
  }

  const fmt = (b) => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB'

  return (
    <ToolLayout title="Merge PDF" category="PDF Tools" subtitle="Combine multiple PDF files into one document. Drag to reorder pages before merging." color="var(--accent3)">
      <DropZone accept=".pdf,application/pdf" multiple icon="📄" label="Drop PDF files here" sub="or click to browse — add as many as you need" formats="PDF files only" onFiles={addFiles} />

      {files.length > 0 && (
        <div className={s.fileList}>
          {files.map((f, i) => (
            <div key={i} className={s.fileItem}>
              <span style={{ color: 'var(--accent3)', fontSize: 12, minWidth: 24 }}>{i + 1}</span>
              <span className={s.fileName}>{f.name}</span>
              <span className={s.fileSize}>{fmt(f.size)}</span>
              <button className={s.fileRemove} onClick={() => move(i, -1)} title="Move up">↑</button>
              <button className={s.fileRemove} onClick={() => move(i, 1)} title="Move down">↓</button>
              <button className={s.fileRemove} onClick={() => remove(i)}>×</button>
            </div>
          ))}
        </div>
      )}

      <button className={s.actionBtn} onClick={merge} disabled={files.length < 2}>
        Merge {files.length > 0 ? files.length : ''} PDF Files →
      </button>

      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && (
        <div className={s.result}>
          <div><div className={s.resultName}>{result.name}</div><div className={s.resultInfo}>{fmt(result.size)} · {files.length} files merged</div></div>
          <a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download PDF</button></a>
        </div>
      )}

      <div className={s.infoGrid}>
        {[['100% Private','Files never leave your browser — processed locally.'],['Unlimited Pages','Merge PDFs with any number of pages.'],['Reorder Files','Drag or use arrows to set the final page order.'],['Free Forever','No signup, no watermarks, no limits.']].map(([t,d]) => (
          <div key={t} className={s.infoBox}><div className={s.infoBoxTitle}>{t}</div><div className={s.infoBoxText}>{d}</div></div>
        ))}
      </div>
    </ToolLayout>
  )
}
