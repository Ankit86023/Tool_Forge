import { useState } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

function audioBufferToWav(buffer) {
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

export default function ChangeSpeed() {
  const [file, setFile] = useState(null)
  const [speed, setSpeed] = useState(1.0)
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const process = async () => {
    if (!file) return
    setError(''); setResult(null); setStatus('Decoding audio…'); setProgress(30)
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)()
      const buf = await file.arrayBuffer()
      const decoded = await ctx.decodeAudioData(buf)
      setProgress(60); setStatus('Changing speed…')
      // Change sample rate to alter speed (pitch will change too — simple approach)
      const newLength = Math.floor(decoded.length / speed)
      const out = ctx.createBuffer(decoded.numberOfChannels, newLength, decoded.sampleRate)
      for (let c = 0; c < decoded.numberOfChannels; c++) {
        const inData = decoded.getChannelData(c)
        const outData = out.getChannelData(c)
        for (let i = 0; i < newLength; i++) {
          const srcIdx = i * speed
          const lo = Math.floor(srcIdx), hi = Math.min(lo + 1, inData.length - 1)
          const frac = srcIdx - lo
          outData[i] = inData[lo] * (1 - frac) + inData[hi] * frac
        }
      }
      setProgress(85); setStatus('Encoding…')
      const blob = new Blob([audioBufferToWav(out)], { type: 'audio/wav' })
      setResult({ url: URL.createObjectURL(blob), name: `speed-${speed}x.wav` })
      setProgress(100); setStatus('Done!')
    } catch (e) { setError('Error: ' + e.message) }
  }

  const presets = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0]

  return (
    <ToolLayout title="Change Speed" category="Audio Tools" subtitle="Speed up or slow down audio. Great for podcasts, lectures, or creative effects." color="var(--accent2)">
      {!file
        ? <DropZone accept="audio/*" icon="⏩" label="Drop your audio file here" formats="MP3 · WAV · OGG · FLAC" onFiles={([f]) => { setFile(f); setResult(null) }} />
        : <div className={s.fileItem}><span className={s.fileName}>{file.name}</span><button className={s.fileRemove} onClick={() => { setFile(null); setResult(null) }}>×</button></div>
      }
      {file && (
        <div className={s.controls}>
          <div className={s.controlsTitle}>Speed Settings</div>
          <div className={s.row} style={{ flexWrap: 'wrap', gap: 8 }}>
            {presets.map(p => (
              <button key={p} onClick={() => setSpeed(p)} style={{ padding: '8px 16px', background: speed === p ? 'var(--accent2)' : 'var(--bg3)', color: speed === p ? '#000' : 'var(--text-dim)', border: '1px solid var(--border)', cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 13, transition: 'all .15s' }}>{p}×</button>
            ))}
          </div>
          <div className={s.row} style={{ marginTop: 16 }}>
            <span className={s.label}>Custom speed</span>
            <input type="range" className={s.range} min="0.25" max="4" step="0.05" value={speed} onChange={e => setSpeed(parseFloat(e.target.value))} />
            <span style={{ fontSize: 13, color: 'var(--text)', minWidth: 40 }}>{speed}×</span>
          </div>
        </div>
      )}
      <button className={s.actionBtn} onClick={process} disabled={!file}>Change Speed →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && <div className={s.result}><div><div className={s.resultName}>{result.name}</div><div className={s.resultInfo}>{speed}× speed</div></div><a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a></div>}
    </ToolLayout>
  )
}
