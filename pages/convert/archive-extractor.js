import { useState } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import * as fflate from 'fflate'
import s from '../../styles/tools/tool.module.css'

export default function ArchiveExtractor() {
  const [file, setFile] = useState(null)
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [results, setResults] = useState([])
  const [error, setError] = useState('')

  const extract = async () => {
    if (!file) return
    setError(''); setResults([]); setStatus('Extracting…'); setProgress(10)
    try {
      const buf = await file.arrayBuffer()
      setProgress(40); setStatus('Extracting…')
      const uint8 = new Uint8Array(buf)
      const decompressed = fflate.unzipSync(uint8)
      const out = []
      const entries = Object.entries(decompressed)
      entries.forEach(([name, data], i) => {
        setProgress(40 + Math.round((i / entries.length) * 55))
        if (name.endsWith('/')) return // skip directories
        const blob = new Blob([data])
        out.push({ name, url: URL.createObjectURL(blob), size: data.length })
      })
      setResults(out); setProgress(100); setStatus(`Extracted ${out.length} files!`)
    } catch (e) { setError('Could not extract archive. Make sure it is a valid ZIP file. ' + e.message) }
  }

  const fmt = (b) => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB'

  return (
    <ToolLayout title="Archive Extractor" category="Convert" subtitle="Extract files from ZIP archives directly in your browser. No software needed." color="var(--green)">
      {!file
        ? <DropZone accept=".zip" icon="📦" label="Drop your ZIP file here" formats="ZIP files only" onFiles={([f]) => { setFile(f); setResults([]); setError('') }} />
        : <div className={s.fileItem}><span className={s.fileName}>{file.name}</span><span className={s.fileSize}>{fmt(file.size)}</span><button className={s.fileRemove} onClick={() => { setFile(null); setResults([]) }}>×</button></div>
      }
      <button className={s.actionBtn} onClick={extract} disabled={!file}>Extract Files →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {results.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <div className={s.controlsTitle} style={{ marginBottom: 12, fontSize: 13, color: 'var(--text-dim)', fontFamily: 'var(--font-display)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            Extracted Files ({results.length})
          </div>
          <div className={s.fileList}>
            {results.map((r, i) => (
              <div key={i} className={s.result} style={{ marginTop: 0 }}>
                <div><div className={s.resultName} style={{ fontSize: 13 }}>{r.name}</div><div className={s.resultInfo}>{fmt(r.size)}</div></div>
                <a href={r.url} download={r.name}><button className={s.downloadBtn}>⬇</button></a>
              </div>
            ))}
          </div>
        </div>
      )}
    </ToolLayout>
  )
}
