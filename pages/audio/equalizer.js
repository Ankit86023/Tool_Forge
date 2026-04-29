import { useState } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

const BANDS = [
  { freq: 60, label: '60Hz' },
  { freq: 170, label: '170Hz' },
  { freq: 310, label: '310Hz' },
  { freq: 600, label: '600Hz' },
  { freq: 1000, label: '1kHz' },
  { freq: 3000, label: '3kHz' },
  { freq: 6000, label: '6kHz' },
  { freq: 12000, label: '12kHz' },
]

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

export default function Equalizer() {
  const [file, setFile] = useState(null)
  const [gains, setGains] = useState(BANDS.map(() => 0))
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const setGain = (i, v) => setGains(prev => prev.map((g, idx) => idx === i ? parseFloat(v) : g))
  const reset = () => setGains(BANDS.map(() => 0))

  const process = async () => {
    if (!file) return
    setError(''); setResult(null); setStatus('Decoding audio…'); setProgress(20)
    try {
      const ctx = new OfflineAudioContext(2, 1, 44100)
      const realCtx = new (window.AudioContext || window.webkitAudioContext)()
      const buf = await file.arrayBuffer()
      const decoded = await realCtx.decodeAudioData(buf)

      const offlineCtx = new OfflineAudioContext(decoded.numberOfChannels, decoded.length, decoded.sampleRate)
      const source = offlineCtx.createBufferSource()
      source.buffer = decoded

      setProgress(40); setStatus('Applying EQ…')
      let node = source
      BANDS.forEach((band, i) => {
        const filter = offlineCtx.createBiquadFilter()
        filter.type = i === 0 ? 'lowshelf' : i === BANDS.length - 1 ? 'highshelf' : 'peaking'
        filter.frequency.value = band.freq
        filter.gain.value = gains[i]
        filter.Q.value = 1.4
        node.connect(filter)
        node = filter
      })
      node.connect(offlineCtx.destination)
      source.start(0)

      setProgress(65); setStatus('Rendering…')
      const rendered = await offlineCtx.startRendering()
      setProgress(85); setStatus('Encoding…')
      const blob = new Blob([audioBufferToWav(rendered)], { type: 'audio/wav' })
      setResult({ url: URL.createObjectURL(blob), name: 'equalized.wav' })
      setProgress(100); setStatus('Done!')
    } catch (e) { setError('Error: ' + e.message) }
  }

  return (
    <ToolLayout title="Equalizer" category="Audio Tools" subtitle="Fine-tune audio frequency bands with a professional 8-band equalizer." color="var(--accent2)">
      {!file
        ? <DropZone accept="audio/*" icon="🎛️" label="Drop your audio file here" formats="MP3 · WAV · OGG · FLAC" onFiles={([f]) => { setFile(f); setResult(null) }} />
        : <div className={s.fileItem}><span className={s.fileName}>{file.name}</span><button className={s.fileRemove} onClick={() => { setFile(null); setResult(null) }}>×</button></div>
      }
      {file && (
        <div className={s.controls}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className={s.controlsTitle} style={{ border: 'none', padding: 0, margin: 0 }}>8-Band EQ</div>
            <button onClick={reset} style={{ fontSize: 12, color: 'var(--text-muted)', background: 'none', border: '1px solid var(--border)', padding: '4px 10px', cursor: 'pointer', fontFamily: 'var(--font-mono)', transition: 'color 0.15s' }}>Reset</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8,1fr)', gap: 8, marginTop: 20, textAlign: 'center' }}>
            {BANDS.map((band, i) => (
              <div key={band.freq} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 11, color: gains[i] !== 0 ? 'var(--accent2)' : 'var(--text-muted)', fontWeight: gains[i] !== 0 ? 700 : 400 }}>
                  {gains[i] > 0 ? '+' : ''}{gains[i]}dB
                </span>
                <input type="range" min="-12" max="12" step="0.5" value={gains[i]}
                  onChange={e => setGain(i, e.target.value)}
                  style={{ writingMode: 'vertical-lr', direction: 'rtl', height: 120, accentColor: 'var(--accent2)' }} />
                <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{band.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      <button className={s.actionBtn} onClick={process} disabled={!file}>Apply Equalizer →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && <div className={s.result}><div><div className={s.resultName}>{result.name}</div></div><a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a></div>}
    </ToolLayout>
  )
}
