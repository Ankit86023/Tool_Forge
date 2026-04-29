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

export default function AudioJoiner() {
  const [files, setFiles] = useState([])
  const [gap, setGap] = useState(0)
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const addFiles = (f) => { setFiles(prev => [...prev, ...f]); setResult(null) }
  const remove = (i) => setFiles(prev => prev.filter((_, idx) => idx !== i))
  const move = (i, dir) => {
    const arr = [...files]; const j = i + dir
    if (j < 0 || j >= arr.length) return
    ;[arr[i], arr[j]] = [arr[j], arr[i]]; setFiles(arr)
  }

  const join = async () => {
    if (files.length < 2) { setError('Add at least 2 audio files.'); return }
    setError(''); setResult(null); setStatus('Decoding files…'); setProgress(10)
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)()
      const buffers = []
      for (let i = 0; i < files.length; i++) {
        setProgress(10 + Math.round((i / files.length) * 50))
        setStatus(`Decoding ${i + 1}/${files.length}…`)
        const ab = await files[i].arrayBuffer()
        buffers.push(await ctx.decodeAudioData(ab))
      }
      const sampleRate = buffers[0].sampleRate
      const channels = Math.max(...buffers.map(b => b.numberOfChannels))
      const gapSamples = Math.floor(gap * sampleRate)
      const totalLength = buffers.reduce((a, b) => a + b.length, 0) + gapSamples * (buffers.length - 1)
      const out = ctx.createBuffer(channels, totalLength, sampleRate)
      setProgress(70); setStatus('Joining…')
      let offset = 0
      buffers.forEach((buf, idx) => {
        for (let c = 0; c < channels; c++) {
          const src = buf.numberOfChannels > c ? buf.getChannelData(c) : buf.getChannelData(0)
          out.getChannelData(c).set(src, offset)
        }
        offset += buf.length + (idx < buffers.length - 1 ? gapSamples : 0)
      })
      setProgress(90); setStatus('Encoding…')
      const blob = new Blob([audioBufferToWav(out)], { type: 'audio/wav' })
      setResult({ url: URL.createObjectURL(blob), name: 'joined.wav' })
      setProgress(100); setStatus('Done!')
    } catch (e) { setError('Error: ' + e.message) }
  }

  const fmt = (b) => b > 1048576 ? (b/1048576).toFixed(1)+' MB' : Math.round(b/1024)+' KB'

  return (
    <ToolLayout title="Audio Joiner" category="Audio Tools" subtitle="Merge multiple audio files into one. Set the gap between each track." color="var(--accent2)">
      <DropZone accept="audio/*" multiple icon="🔗" label="Drop audio files here" formats="MP3 · WAV · OGG · FLAC" onFiles={addFiles} />
      {files.length > 0 && (
        <div className={s.fileList}>
          {files.map((f, i) => (
            <div key={i} className={s.fileItem}>
              <span style={{ color: 'var(--accent2)', fontSize: 12, minWidth: 24 }}>{i + 1}</span>
              <span className={s.fileName}>{f.name}</span>
              <span className={s.fileSize}>{fmt(f.size)}</span>
              <button className={s.fileRemove} onClick={() => move(i, -1)}>↑</button>
              <button className={s.fileRemove} onClick={() => move(i, 1)}>↓</button>
              <button className={s.fileRemove} onClick={() => remove(i)}>×</button>
            </div>
          ))}
        </div>
      )}
      {files.length > 1 && (
        <div className={s.controls}>
          <div className={s.controlsTitle}>Join Settings</div>
          <div className={s.row}>
            <span className={s.label}>Gap between tracks</span>
            <input type="range" className={s.range} min="0" max="10" step="0.5" value={gap} onChange={e => setGap(parseFloat(e.target.value))} />
            <span style={{ fontSize: 13, color: 'var(--text)', minWidth: 40 }}>{gap}s</span>
          </div>
        </div>
      )}
      <button className={s.actionBtn} onClick={join} disabled={files.length < 2}>Join Audio Files →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && <div className={s.result}><div><div className={s.resultName}>{result.name}</div><div className={s.resultInfo}>{files.length} files joined</div></div><a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a></div>}
    </ToolLayout>
  )
}
