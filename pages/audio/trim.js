import { useState, useRef, useEffect } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'

export default function TrimAudio() {
  const [file, setFile] = useState(null)
  const [duration, setDuration] = useState(0)
  const [start, setStart] = useState(0)
  const [end, setEnd] = useState(0)
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const audioRef = useRef()

  const onFile = ([f]) => {
    setFile(f); setResult(null); setError('')
    const url = URL.createObjectURL(f)
    const a = new Audio(url)
    a.onloadedmetadata = () => {
      setDuration(a.duration)
      setStart(0)
      setEnd(a.duration)
    }
    if (audioRef.current) { audioRef.current.src = url }
  }

  const fmt = (s) => {
    const m = Math.floor(s / 60)
    const sec = (s % 60).toFixed(1).padStart(4, '0')
    return `${m}:${sec}`
  }

  const trim = async () => {
    if (!file) return
    setError(''); setResult(null); setStatus('Decoding audio…'); setProgress(20)
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)()
      const buf = await file.arrayBuffer()
      setProgress(40); setStatus('Processing…')
      const decoded = await ctx.decodeAudioData(buf)
      const sampleRate = decoded.sampleRate
      const channels = decoded.numberOfChannels
      const startSample = Math.floor(start * sampleRate)
      const endSample = Math.floor(end * sampleRate)
      const length = endSample - startSample
      const trimmed = ctx.createBuffer(channels, length, sampleRate)
      for (let c = 0; c < channels; c++) {
        const src = decoded.getChannelData(c).slice(startSample, endSample)
        trimmed.copyToChannel(src, c)
      }
      setProgress(70); setStatus('Encoding…')
      // Encode to WAV
      const wavBuf = audioBufferToWav(trimmed)
      const blob = new Blob([wavBuf], { type: 'audio/wav' })
      setResult({ url: URL.createObjectURL(blob), name: 'trimmed.wav', size: blob.size })
      setProgress(100); setStatus('Done!')
    } catch (e) { setError('Error: ' + e.message) }
  }

  function audioBufferToWav(buffer) {
    const numChannels = buffer.numberOfChannels
    const sampleRate = buffer.sampleRate
    const format = 1 // PCM
    const bitDepth = 16
    const samples = buffer.length * numChannels
    const byteRate = sampleRate * numChannels * bitDepth / 8
    const blockAlign = numChannels * bitDepth / 8
    const dataSize = samples * bitDepth / 8
    const ab = new ArrayBuffer(44 + dataSize)
    const view = new DataView(ab)
    const writeStr = (o, s) => { for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i)) }
    writeStr(0, 'RIFF'); view.setUint32(4, 36 + dataSize, true); writeStr(8, 'WAVE')
    writeStr(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, format, true)
    view.setUint16(22, numChannels, true); view.setUint32(24, sampleRate, true)
    view.setUint32(28, byteRate, true); view.setUint16(32, blockAlign, true)
    view.setUint16(34, bitDepth, true); writeStr(36, 'data'); view.setUint32(40, dataSize, true)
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

  const fmtSize = (b) => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB'

  return (
    <ToolLayout title="Trim Audio" category="Audio Tools" subtitle="Cut your audio file to the exact start and end time you need. Works with MP3, WAV, OGG and more." color="var(--accent2)">
      {!file
        ? <DropZone accept="audio/*" icon="🎵" label="Drop your audio file here" formats="MP3 · WAV · OGG · FLAC · AAC" onFiles={onFile} />
        : <div className={s.fileItem}><span className={s.fileName}>{file.name}</span><span className={s.fileSize}>{fmt(duration)}</span><button className={s.fileRemove} onClick={() => { setFile(null); setResult(null) }}>×</button></div>
      }

      {file && (
        <>
          <audio ref={audioRef} controls style={{ width: '100%', marginTop: 16, accentColor: 'var(--accent2)' }} />
          <div className={s.controls}>
            <div className={s.controlsTitle}>Trim Settings</div>
            <div className={s.row}>
              <span className={s.label}>Start time</span>
              <input type="range" className={s.range} min="0" max={duration} step="0.1" value={start} onChange={e => setStart(Math.min(parseFloat(e.target.value), end - 0.1))} />
              <span style={{ fontSize: 13, color: 'var(--text)', minWidth: 52 }}>{fmt(start)}</span>
            </div>
            <div className={s.row}>
              <span className={s.label}>End time</span>
              <input type="range" className={s.range} min="0" max={duration} step="0.1" value={end} onChange={e => setEnd(Math.max(parseFloat(e.target.value), start + 0.1))} />
              <span style={{ fontSize: 13, color: 'var(--text)', minWidth: 52 }}>{fmt(end)}</span>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
              Trimmed duration: <strong style={{ color: 'var(--text)' }}>{fmt(end - start)}</strong>
            </p>
          </div>
        </>
      )}

      <button className={s.actionBtn} onClick={trim} disabled={!file}>Trim Audio →</button>
      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && (
        <div className={s.result}>
          <div><div className={s.resultName}>{result.name}</div><div className={s.resultInfo}>{fmtSize(result.size)}</div></div>
          <a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a>
        </div>
      )}
    </ToolLayout>
  )
}
