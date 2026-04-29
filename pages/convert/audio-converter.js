import { useState } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

function encodeWav(buffer) {
  const nc = buffer.numberOfChannels, sr = buffer.sampleRate
  const dataSize = buffer.length * nc * 2
  const ab = new ArrayBuffer(44 + dataSize)
  const view = new DataView(ab)
  const ws = (o, str) => { for (let i = 0; i < str.length; i++) view.setUint8(o + i, str.charCodeAt(i)) }
  ws(0,'RIFF'); view.setUint32(4,36+dataSize,true); ws(8,'WAVE')
  ws(12,'fmt '); view.setUint32(16,16,true); view.setUint16(20,1,true)
  view.setUint16(22,nc,true); view.setUint32(24,sr,true)
  view.setUint32(28,sr*nc*2,true); view.setUint16(32,nc*2,true)
  view.setUint16(34,16,true); ws(36,'data'); view.setUint32(40,dataSize,true)
  let offset = 44
  for (let i = 0; i < buffer.length; i++) {
    for (let c = 0; c < nc; c++) {
      const sample = Math.max(-1, Math.min(1, buffer.getChannelData(c)[i]))
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true)
      offset += 2
    }
  }
  return ab
}

// Encode OGG-like via MediaRecorder (browser native)
async function encodeViaMediaRecorder(buffer, mimeType) {
  const ctx = new AudioContext({ sampleRate: buffer.sampleRate })
  const source = ctx.createBufferSource()
  source.buffer = buffer
  const dest = ctx.createMediaStreamDestination()
  source.connect(dest)
  const recorder = new MediaRecorder(dest.stream, { mimeType })
  const chunks = []
  recorder.ondataavailable = e => chunks.push(e.data)
  recorder.start(100)
  source.start(0)
  await new Promise(res => setTimeout(res, (buffer.duration * 1000) + 500))
  recorder.stop()
  await new Promise(res => setTimeout(res, 300))
  return new Blob(chunks, { type: mimeType })
}

export default function AudioConverter() {
  const [files, setFiles] = useState([])
  const [format, setFormat] = useState('wav')
  const [sampleRate, setSampleRate] = useState(44100)
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [results, setResults] = useState([])
  const [error, setError] = useState('')

  const addFiles = (f) => { setFiles(prev => [...prev, ...f]); setResults([]); setError('') }
  const remove = (i) => setFiles(prev => prev.filter((_, idx) => idx !== i))

  const convert = async () => {
    if (!files.length) return
    setError(''); setResults([]); setStatus('Starting conversion…'); setProgress(5)
    const out = []
    for (let i = 0; i < files.length; i++) {
      setStatus(`Converting file ${i + 1} of ${files.length}…`)
      setProgress(5 + Math.round((i / files.length) * 90))
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)()
        const buf = await files[i].arrayBuffer()
        const decoded = await ctx.decodeAudioData(buf)
        const baseName = files[i].name.replace(/\.[^.]+$/, '')
        let blob

        if (format === 'wav') {
          blob = new Blob([encodeWav(decoded)], { type: 'audio/wav' })
        } else if (format === 'ogg' && MediaRecorder.isTypeSupported('audio/ogg')) {
          blob = await encodeViaMediaRecorder(decoded, 'audio/ogg')
        } else if (format === 'webm') {
          blob = await encodeViaMediaRecorder(decoded, 'audio/webm')
        } else {
          // Fallback: export as WAV
          blob = new Blob([encodeWav(decoded)], { type: 'audio/wav' })
        }

        out.push({ url: URL.createObjectURL(blob), name: `${baseName}.${format}`, size: blob.size })
      } catch (e) {
        out.push({ error: e.message, name: files[i].name })
      }
    }
    setResults(out); setProgress(100); setStatus(`Done! ${out.length} file${out.length > 1 ? 's' : ''} converted.`)
  }

  const fmt = (b) => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB'

  const FORMATS = [
    { id: 'wav', label: 'WAV', desc: 'Lossless, universal' },
    { id: 'webm', label: 'WebM', desc: 'Compressed, modern browsers' },
    { id: 'ogg', label: 'OGG', desc: 'Open, good quality' },
  ]

  return (
    <ToolLayout title="Audio Converter" category="Convert" subtitle="Convert audio files between WAV, WebM and OGG formats directly in your browser." color="var(--green)">
      <DropZone accept="audio/*" multiple icon="🔄" label="Drop audio files here" formats="MP3 · WAV · OGG · FLAC · AAC · M4A" onFiles={addFiles} />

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
          <div className={s.controlsTitle}>Output Format</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
            {FORMATS.map(f => (
              <button key={f.id} onClick={() => setFormat(f.id)}
                style={{ padding: '12px', background: format === f.id ? 'var(--green)' : 'var(--bg3)', color: format === f.id ? '#000' : 'var(--text-dim)', border: `1px solid ${format === f.id ? 'var(--green)' : 'var(--border)'}`, cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 13, textAlign: 'left', transition: 'all .15s' }}>
                <div style={{ fontWeight: 700, marginBottom: 2 }}>.{f.label}</div>
                <div style={{ fontSize: 11, opacity: 0.7 }}>{f.desc}</div>
              </button>
            ))}
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Note: MP3 encoding is not supported in browsers without a codec library. WAV is recommended for maximum compatibility.
          </p>
        </div>
      )}

      <button className={s.actionBtn} onClick={convert} disabled={!files.length}>Convert to .{format.toUpperCase()} →</button>

      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}

      {results.length > 0 && (
        <div className={s.fileList} style={{ marginTop: 24 }}>
          {results.map((r, i) => (
            <div key={i} className={s.result} style={{ marginTop: 0 }}>
              <div>
                <div className={s.resultName}>{r.name}</div>
                <div className={s.resultInfo}>{r.error ? `⚠ ${r.error}` : fmt(r.size)}</div>
              </div>
              {r.url && <a href={r.url} download={r.name}><button className={s.downloadBtn}>⬇ Download</button></a>}
            </div>
          ))}
        </div>
      )}
    </ToolLayout>
  )
}
