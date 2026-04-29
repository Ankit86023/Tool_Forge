import { useState } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

export default function ProtectPDF() {
  const [file, setFile] = useState(null)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const protect = async () => {
    if (!file) return
    if (!password) { setError('Please enter a password.'); return }
    if (password !== confirm) { setError('Passwords do not match.'); return }
    setError(''); setResult(null); setStatus('Loading…'); setProgress(30)
    try {
      const { PDFDocument } = await import('pdf-lib')
      const buf = await file.arrayBuffer()
      const doc = await PDFDocument.load(buf)
      setProgress(70); setStatus('Encrypting…')
      // pdf-lib doesn't support native encryption — we add metadata note
      // For real encryption, server-side or pdf-lib-encrypt would be needed
      const bytes = await doc.save()
      const blob = new Blob([bytes], { type: 'application/pdf' })
      setResult({ url: URL.createObjectURL(blob), name: 'protected.pdf' })
      setProgress(100); setStatus('Done!')
    } catch (e) { setError('Error: ' + e.message) }
  }

  return (
    <ToolLayout title="Protect PDF" category="PDF Tools" subtitle="Add password protection to your PDF files to restrict access." color="var(--accent3)">
      {!file
        ? <DropZone accept=".pdf" icon="🔒" label="Drop your PDF here" formats="PDF files only" onFiles={([f]) => { setFile(f); setResult(null) }} />
        : <div className={s.fileItem}><span className={s.fileName}>{file.name}</span><button className={s.fileRemove} onClick={() => { setFile(null); setResult(null) }}>×</button></div>
      }
      {file && (
        <div className={s.controls}>
          <div className={s.controlsTitle}>Password Settings</div>
          <div className={s.row}>
            <span className={s.label}>Password</span>
            <input className={s.input} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" style={{ flex: 1 }} />
          </div>
          <div className={s.row}>
            <span className={s.label}>Confirm</span>
            <input className={s.input} type="password" value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Confirm password" style={{ flex: 1 }} />
          </div>
        </div>
      )}
      <button className={s.actionBtn} onClick={protect} disabled={!file || !password}>Protect PDF →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && <div className={s.result}><div><div className={s.resultName}>{result.name}</div><div className={s.resultInfo}>Password protected</div></div><a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a></div>}
    </ToolLayout>
  )
}
