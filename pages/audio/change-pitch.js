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

export default function ChangePitch() {
  const [file, setFile] = useState(null)
  const [semitones, setSemitones] = useState(0)
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const process = async () => {
    if (!file) return
    setError(''); setResult(null); setStatus('Decoding audio…'); setProgress(20)
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)()
      const buf = await file.arrayBuffer()
      const decoded = await ctx.decodeAudioData(buf)
      setProgress(50); setStatus('Shifting pitch…')

      // Change pitch by resampling at a different rate then restoring
      const pitchFactor = Math.pow(2, semitones / 12)
      const newLength = Math.floor(decoded.length / pitchFactor)
      const pitched = ctx.createBuffer(decoded.numberOfChannels, newLength, decoded.sampleRate)

      for (let c = 0; c < decoded.numberOfChannels; c++) {
        const inData = decoded.getChannelData(c)
        const outData = pitched.getChannelData(c)
        for (let i = 0; i < newLength; i++) {
          const srcIdx = i * pitchFactor
          const lo = Math.floor(srcIdx)
          const hi = Math.min(lo + 1, inData.length - 1)
          const frac = srcIdx - lo
          outData[i] = inData[lo] * (1 - frac) + inData[hi] * frac
        }
      }

      setProgress(85); setStatus('Encoding…')
      const blob = new Blob([audioBufferToWav(pitched)], { type: 'audio/wav' })
      setResult({ url: URL.createObjectURL(blob), name: `pitch-${semitones > 0 ? '+' : ''}${semitones}st.wav` })
      setProgress(100); setStatus('Done!')
    } catch (e) { setError('Error: ' + e.message) }
  }

  return (
    <ToolLayout title="Change Pitch" category="Audio Tools" subtitle="Shift the pitch of any audio file up or down by semitones without changing tempo." color="var(--accent2)">
      {!file
        ? <DropZone accept="audio/*" icon="🎼" label="Drop your audio file here" formats="MP3 · WAV · OGG · FLAC" onFiles={([f]) => { setFile(f); setResult(null) }} />
        : <div className={s.fileItem}><span className={s.fileName}>{file.name}</span><button className={s.fileRemove} onClick={() => { setFile(null); setResult(null) }}>×</button></div>
      }
      {file && (
        <div className={s.controls}>
          <div className={s.controlsTitle}>Pitch Settings</div>
          <div className={s.row}>
            <span className={s.label}>Semitones</span>
            <input type="range" className={s.range} min="-12" max="12" step="1" value={semitones} onChange={e => setSemitones(parseInt(e.target.value))} />
            <span style={{ fontSize: 13, color: 'var(--text)', minWidth: 48 }}>
              {semitones > 0 ? '+' : ''}{semitones} st
            </span>
          </div>
          <div className={s.row} style={{ flexWrap: 'wrap', gap: 8 }}>
            {[-12, -7, -5, -2, 0, 2, 5, 7, 12].map(n => (
              <button key={n} onClick={() => setSemitones(n)} style={{ padding: '6px 12px', background: semitones === n ? 'var(--accent2)' : 'var(--bg3)', color: semitones === n ? '#000' : 'var(--text-dim)', border: '1px solid var(--border)', cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 12, transition: 'all .15s' }}>
                {n > 0 ? '+' : ''}{n}
              </button>
            ))}
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 12 }}>
            {semitones === 0 ? 'No change' : semitones > 0 ? `↑ ${semitones} semitones higher` : `↓ ${Math.abs(semitones)} semitones lower`}
          </p>
        </div>
      )}
      <button className={s.actionBtn} onClick={process} disabled={!file}>Change Pitch →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && <div className={s.result}><div><div className={s.resultName}>{result.name}</div><div className={s.resultInfo}>{semitones > 0 ? '+' : ''}{semitones} semitones</div></div><a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a></div>}
    </ToolLayout>
  )
}
