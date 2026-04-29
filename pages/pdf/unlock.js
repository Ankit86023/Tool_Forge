import { useState } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

export default function UnlockPDF() {
  const [file, setFile] = useState(null)
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const fmt = (b) => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB'

  const unlock = async () => {
    if (!file) return
    setError(''); setResult(null); setStatus('Loading PDF…'); setProgress(30)
    try {
      const { PDFDocument } = await import('pdf-lib')
      const buf = await file.arrayBuffer()
      setProgress(60); setStatus('Removing restrictions…')
      const doc = await PDFDocument.load(buf, {
        ignoreEncryption: true,
        password: password || undefined,
      })
      setProgress(85); setStatus('Saving unlocked PDF…')
      const bytes = await doc.save()
      const blob = new Blob([bytes], { type: 'application/pdf' })
      setResult({ url: URL.createObjectURL(blob), name: 'unlocked.pdf', size: blob.size })
      setProgress(100); setStatus('Done!')
    } catch (e) {
      setError('Could not unlock PDF. The password may be incorrect, or the file uses advanced encryption not supported in the browser. Error: ' + e.message)
    }
  }

  return (
    <ToolLayout title="Unlock PDF" category="PDF Tools" subtitle="Remove password protection and restrictions from PDF files." color="var(--accent3)">
      {!file
        ? <DropZone accept=".pdf" icon="🔓" label="Drop your locked PDF here" formats="PDF files only" onFiles={([f]) => { setFile(f); setResult(null); setError('') }} />
        : <div className={s.fileItem}><span className={s.fileName}>{file.name}</span><span className={s.fileSize}>{fmt(file.size)}</span><button className={s.fileRemove} onClick={() => { setFile(null); setResult(null) }}>×</button></div>
      }
      {file && (
        <div className={s.controls}>
          <div className={s.controlsTitle}>Password (if required)</div>
          <div className={s.row}>
            <span className={s.label}>Password</span>
            <input className={s.input} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Leave blank if unknown" style={{ flex: 1 }} />
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
            This tool removes owner restrictions (printing, copying). For files with full user-password encryption, you need the correct password.
          </p>
        </div>
      )}
      <button className={s.actionBtn} onClick={unlock} disabled={!file}>Unlock PDF →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && (
        <div className={s.result}>
          <div><div className={s.resultName}>{result.name}</div><div className={s.resultInfo}>{fmt(result.size)} · Restrictions removed</div></div>
          <a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a>
        </div>
      )}
      <div className={s.infoGrid}>
        {[['Owner Password','Removes copy/print restrictions automatically without needing a password.'],['User Password','Requires the correct password to decrypt fully encrypted PDFs.'],['100% Private','Decryption happens locally — your file never leaves your device.'],['pdf-lib','Powered by the open-source pdf-lib library running in WebAssembly.']].map(([t,d]) => (
          <div key={t} className={s.infoBox}><div className={s.infoBoxTitle}>{t}</div><div className={s.infoBoxText}>{d}</div></div>
        ))}
      </div>
    </ToolLayout>
  )
}
