import { useState } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

export default function ImgToPDF() {
  const [files, setFiles] = useState([])
  const [pageSize, setPageSize] = useState('fit')
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const addFiles = (newFiles) => { setFiles(prev => [...prev, ...newFiles]); setResult(null) }
  const remove = (i) => setFiles(prev => prev.filter((_, idx) => idx !== i))
  const move = (i, dir) => {
    const arr = [...files]; const j = i + dir
    if (j < 0 || j >= arr.length) return
    ;[arr[i], arr[j]] = [arr[j], arr[i]]; setFiles(arr)
  }

  const convert = async () => {
    if (!files.length) return
    setError(''); setResult(null); setStatus('Loading pdf-lib…'); setProgress(10)
    try {
      const { PDFDocument } = await import('pdf-lib')
      const doc = await PDFDocument.create()
      for (let i = 0; i < files.length; i++) {
        setProgress(10 + Math.round((i / files.length) * 80))
        setStatus(`Embedding image ${i + 1} of ${files.length}…`)
        const buf = await files[i].arrayBuffer()
        const isJpg = files[i].type === 'image/jpeg'
        const img = isJpg ? await doc.embedJpg(buf) : await doc.embedPng(buf)
        const { width, height } = img
        const page = doc.addPage(pageSize === 'fit' ? [width, height] : pageSize === 'a4' ? [595, 842] : [612, 792])
        const pW = page.getWidth(); const pH = page.getHeight()
        const scale = Math.min(pW / width, pH / height)
        const sW = width * scale; const sH = height * scale
        page.drawImage(img, { x: (pW - sW) / 2, y: (pH - sH) / 2, width: sW, height: sH })
      }
      setProgress(95); setStatus('Saving…')
      const bytes = await doc.save()
      const blob = new Blob([bytes], { type: 'application/pdf' })
      setResult({ url: URL.createObjectURL(blob), name: 'images.pdf', size: blob.size })
      setProgress(100); setStatus('Done!')
    } catch (e) { setError('Error: ' + e.message) }
  }

  const fmt = (b) => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB'

  return (
    <ToolLayout title="Image to PDF" category="PDF Tools" subtitle="Convert JPG, PNG images to a PDF document. Add multiple images for a multi-page PDF." color="var(--accent3)">
      <DropZone accept="image/jpeg,image/png,.jpg,.jpeg,.png" multiple icon="🖼️" label="Drop images here" sub="JPG and PNG supported" formats="JPG · PNG" onFiles={addFiles} />
      {files.length > 0 && (
        <div className={s.fileList}>
          {files.map((f, i) => (
            <div key={i} className={s.fileItem}>
              <span style={{ color: 'var(--accent3)', fontSize: 12, minWidth: 24 }}>{i + 1}</span>
              <span className={s.fileName}>{f.name}</span>
              <span className={s.fileSize}>{fmt(f.size)}</span>
              <button className={s.fileRemove} onClick={() => move(i, -1)}>↑</button>
              <button className={s.fileRemove} onClick={() => move(i, 1)}>↓</button>
              <button className={s.fileRemove} onClick={() => remove(i)}>×</button>
            </div>
          ))}
        </div>
      )}
      {files.length > 0 && (
        <div className={s.controls}>
          <div className={s.controlsTitle}>Page Settings</div>
          <div className={s.row}>
            <span className={s.label}>Page size</span>
            <select className={s.select} value={pageSize} onChange={e => setPageSize(e.target.value)}>
              <option value="fit">Fit to image</option>
              <option value="a4">A4</option>
              <option value="letter">Letter</option>
            </select>
          </div>
        </div>
      )}
      <button className={s.actionBtn} onClick={convert} disabled={!files.length}>Convert to PDF →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && <div className={s.result}><div><div className={s.resultName}>{result.name}</div><div className={s.resultInfo}>{fmt(result.size)} · {files.length} page{files.length > 1 ? 's' : ''}</div></div><a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download PDF</button></a></div>}
    </ToolLayout>
  )
}
