import { useState } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

function audioBufferToWav(buffer) {
  const numChannels = buffer.numberOfChannels
  const sampleRate = buffer.sampleRate
  const dataSize = buffer.length * numChannels * 2
  const ab = new ArrayBuffer(44 + dataSize)
  const view = new DataView(ab)
  const ws = (o, str) => { for (let i = 0; i < str.length; i++) view.setUint8(o + i, str.charCodeAt(i)) }
  ws(0,'RIFF'); view.setUint32(4,36+dataSize,true); ws(8,'WAVE')
  ws(12,'fmt '); view.setUint32(16,16,true); view.setUint16(20,1,true)
  view.setUint16(22,numChannels,true); view.setUint32(24,sampleRate,true)
  view.setUint32(28,sampleRate*numChannels*2,true); view.setUint16(32,numChannels*2,true)
  view.setUint16(34,16,true); ws(36,'data'); view.setUint32(40,dataSize,true)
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

export default function ReverseAudio() {
  const [file, setFile] = useState(null)
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const reverse = async () => {
    if (!file) return
    setError(''); setResult(null); setStatus('Decoding audio…'); setProgress(30)
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)()
      const buf = await file.arrayBuffer()
      const decoded = await ctx.decodeAudioData(buf)
      setProgress(60); setStatus('Reversing…')
      const out = ctx.createBuffer(decoded.numberOfChannels, decoded.length, decoded.sampleRate)
      for (let c = 0; c < decoded.numberOfChannels; c++) {
        const data = decoded.getChannelData(c).slice().reverse()
        out.copyToChannel(data, c)
      }
      setProgress(85); setStatus('Encoding…')
      const blob = new Blob([audioBufferToWav(out)], { type: 'audio/wav' })
      setResult({ url: URL.createObjectURL(blob), name: 'reversed.wav' })
      setProgress(100); setStatus('Done!')
    } catch (e) { setError('Error: ' + e.message) }
  }

  return (
    <ToolLayout title="Reverse Audio" category="Audio Tools" subtitle="Play your audio file backwards. Great for creative effects and music production." color="var(--accent2)">
      {!file
        ? <DropZone accept="audio/*" icon="⏪" label="Drop your audio file here" formats="MP3 · WAV · OGG · FLAC" onFiles={([f]) => { setFile(f); setResult(null) }} />
        : <div className={s.fileItem}><span className={s.fileName}>{file.name}</span><button className={s.fileRemove} onClick={() => { setFile(null); setResult(null) }}>×</button></div>
      }
      <button className={s.actionBtn} onClick={reverse} disabled={!file}>Reverse Audio →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && <div className={s.result}><div><div className={s.resultName}>{result.name}</div></div><a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a></div>}
    </ToolLayout>
  )
}
