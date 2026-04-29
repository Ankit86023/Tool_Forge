import { useState, useRef } from 'react'
import ToolLayout from '../../components/ToolLayout'
import s from '../../styles/tools/tool.module.css'

export default function VoiceRecorder() {
  const [recording, setRecording] = useState(false)
  const [time, setTime] = useState(0)
  const [chunks, setChunks] = useState([])
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const mediaRef = useRef()
  const timerRef = useRef()

  const start = async () => {
    setError(''); setResult(null); setChunks([])
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mr = new MediaRecorder(stream)
      mediaRef.current = mr
      const c = []
      mr.ondataavailable = e => c.push(e.data)
      mr.onstop = () => {
        const blob = new Blob(c, { type: 'audio/webm' })
        setResult({ url: URL.createObjectURL(blob), name: 'recording.webm', blob })
        stream.getTracks().forEach(t => t.stop())
      }
      mr.start()
      setRecording(true); setTime(0)
      timerRef.current = setInterval(() => setTime(t => t + 1), 1000)
    } catch (e) { setError('Microphone access denied. Please allow microphone permissions.') }
  }

  const stop = () => {
    mediaRef.current?.stop()
    setRecording(false)
    clearInterval(timerRef.current)
  }

  const fmt = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`

  return (
    <ToolLayout title="Voice Recorder" category="Audio Tools" subtitle="Record audio directly from your microphone in the browser. No app required." color="var(--accent2)">
      <div style={{ textAlign: 'center', padding: '60px 24px', background: 'var(--card-bg)', border: '1px solid var(--border)' }}>
        <div style={{ fontSize: 72, marginBottom: 24 }}>{recording ? '🔴' : '🎤'}</div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 48, fontWeight: 800, letterSpacing: -2, color: recording ? 'var(--accent)' : 'var(--text)', marginBottom: 32 }}>{fmt(time)}</div>
        {!recording
          ? <button className={s.actionBtn} style={{ maxWidth: 260, margin: '0 auto' }} onClick={start}>Start Recording</button>
          : <button className={s.actionBtn} style={{ maxWidth: 260, margin: '0 auto', background: 'var(--accent)' }} onClick={stop}>⏹ Stop Recording</button>
        }
        {recording && <p style={{ marginTop: 16, fontSize: 13, color: 'var(--accent)' }}>● Recording in progress…</p>}
      </div>
      {error && <div className={s.error}>{error}</div>}
      {result && (
        <>
          <audio controls src={result.url} style={{ width: '100%', marginTop: 24 }} />
          <div className={s.result} style={{ marginTop: 16 }}>
            <div><div className={s.resultName}>{result.name}</div><div className={s.resultInfo}>{fmt(time)} recorded</div></div>
            <a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a>
          </div>
        </>
      )}
    </ToolLayout>
  )
}
