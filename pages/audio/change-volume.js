import { useState } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

function audioBufferToWav(buffer) {
  const numChannels = buffer.numberOfChannels
  const sampleRate = buffer.sampleRate
  const samples = buffer.length * numChannels
  const dataSize = samples * 2
  const ab = new ArrayBuffer(44 + dataSize)
  const view = new DataView(ab)
  const writeStr = (o, str) => { for (let i = 0; i < str.length; i++) view.setUint8(o + i, str.charCodeAt(i)) }
  writeStr(0, 'RIFF'); view.setUint32(4, 36 + dataSize, true); writeStr(8, 'WAVE')
  writeStr(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true)
  view.setUint16(22, numChannels, true); view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * numChannels * 2, true); view.setUint16(32, numChannels * 2, true)
  view.setUint16(34, 16, true); writeStr(36, 'data'); view.setUint32(40, dataSize, true)
  let offset = 44
  for (let i = 0; i < buffer.length; i++) {
    for (let c = 0; c < numChannels; c++) {
      const sample = Math.max(-1, Math.min(1, buffer.getChannelData(c)[i]))
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true)
      offset += 2
    }
  }
  return ab
}

export default function ChangeVolume() {
  const [file, setFile] = useState(null)
  const [volume, setVolume] = useState(100)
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
      setProgress(60); setStatus('Adjusting volume…')
      const gain = volume / 100
      const out = ctx.createBuffer(decoded.numberOfChannels, decoded.length, decoded.sampleRate)
      for (let c = 0; c < decoded.numberOfChannels; c++) {
        const input = decoded.getChannelData(c)
        const output = out.getChannelData(c)
        for (let i = 0; i < input.length; i++) output[i] = Math.max(-1, Math.min(1, input[i] * gain))
      }
      setProgress(85); setStatus('Encoding…')
      const wavBuf = audioBufferToWav(out)
      const blob = new Blob([wavBuf], { type: 'audio/wav' })
      setResult({ url: URL.createObjectURL(blob), name: 'volume-adjusted.wav' })
      setProgress(100); setStatus('Done!')
    } catch (e) { setError('Error: ' + e.message) }
  }

  return (
    <ToolLayout title="Change Volume" category="Audio Tools" subtitle="Boost or reduce the volume of any audio file instantly in your browser." color="var(--accent2)">
      {!file
        ? <DropZone accept="audio/*" icon="🔊" label="Drop your audio file here" formats="MP3 · WAV · OGG · FLAC · AAC" onFiles={([f]) => { setFile(f); setResult(null) }} />
        : <div className={s.fileItem}><span className={s.fileName}>{file.name}</span><button className={s.fileRemove} onClick={() => { setFile(null); setResult(null) }}>×</button></div>
      }
      {file && (
        <div className={s.controls}>
          <div className={s.controlsTitle}>Volume Settings</div>
          <div className={s.row}>
            <span className={s.label}>Volume level</span>
            <input type="range" className={s.range} min="0" max="300" value={volume} onChange={e => setVolume(e.target.value)} />
            <span style={{ fontSize: 13, color: 'var(--text)', minWidth: 48 }}>{volume}%</span>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {volume < 100 ? '📉 Reducing volume' : volume > 100 ? '📈 Boosting volume (may cause clipping above 200%)' : '✓ Original volume'}
          </p>
        </div>
      )}
      <button className={s.actionBtn} onClick={process} disabled={!file}>Apply Volume Change →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && <div className={s.result}><div><div className={s.resultName}>{result.name}</div><div className={s.resultInfo}>Volume: {volume}%</div></div><a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a></div>}
    </ToolLayout>
  )
}
