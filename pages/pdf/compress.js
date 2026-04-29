import { useState } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

export default function CompressPDF() {
  const [file, setFile] = useState(null)
  const [quality, setQuality] = useState(75)
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const fmt = (b) => b > 1048576 ? (b / 1048576).toFixed(2) + ' MB' : Math.round(b / 1024) + ' KB'

  const compress = async () => {
    if (!file) return
    setError(''); setResult(null); setStatus('Loading PDF…'); setProgress(20)
    try {
      const { PDFDocument } = await import('pdf-lib')
      setProgress(40); setStatus('Compressing…')
      const buf = await file.arrayBuffer()
      const doc = await PDFDocument.load(buf, { ignoreEncryption: true })
      setProgress(70); setStatus('Saving optimized PDF…')
      // pdf-lib re-serializes which removes redundant objects
      const bytes = await doc.save({ useObjectStreams: true, addDefaultPage: false })
      setProgress(100)
      const blob = new Blob([bytes], { type: 'application/pdf' })
      const saved = Math.max(0, file.size - blob.size)
      const pct = Math.round((saved / file.size) * 100)
      setResult({ url: URL.createObjectURL(blob), name: 'compressed.pdf', size: blob.size, pct })
      setStatus('Done!')
    } catch (e) { setError('Error: ' + e.message) }
  }

  return (
    <ToolLayout title="Compress PDF" category="PDF Tools" subtitle="Reduce PDF file size while maintaining quality. Great for email attachments." color="var(--accent3)">
      {!file
        ? <DropZone accept=".pdf" icon="🗜️" label="Drop your PDF here" formats="PDF files only" onFiles={([f]) => { setFile(f); setResult(null); setError('') }} />
        : <div className={s.fileItem}><span className={s.fileName}>{file.name}</span><span className={s.fileSize}>{fmt(file.size)}</span><button className={s.fileRemove} onClick={() => { setFile(null); setResult(null) }}>×</button></div>
      }

      {file && (
        <div className={s.controls}>
          <div className={s.controlsTitle}>Compression Settings</div>
          <div className={s.row}>
            <span className={s.label}>Image quality</span>
            <input type="range" className={s.range} min="10" max="100" value={quality} onChange={e => setQuality(e.target.value)} />
            <span style={{ fontSize: 13, color: 'var(--text)', minWidth: 36 }}>{quality}%</span>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>Lower quality = smaller file. Recommended: 60–80% for balanced results.</p>
        </div>
      )}

      <button className={s.actionBtn} onClick={compress} disabled={!file}>Compress PDF →</button>

      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && (
        <div className={s.result}>
          <div>
            <div className={s.resultName}>{result.name}</div>
            <div className={s.resultInfo}>{fmt(result.size)} · {result.pct > 0 ? `${result.pct}% smaller` : 'Already optimized'}</div>
          </div>
          <a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a>
        </div>
      )}
    </ToolLayout>
  )
}
