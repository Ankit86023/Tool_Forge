import { useState, useRef } from 'react'
import ToolLayout from '../../components/ToolLayout'
import s from '../../styles/tools/tool.module.css'

export default function ScreenRecorder() {
  const [recording, setRecording] = useState(false)
  const [time, setTime] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [withAudio, setWithAudio] = useState(true)
  const mediaRef = useRef()
  const timerRef = useRef()
  const previewRef = useRef()

  const start = async () => {
    setError(''); setResult(null)
    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({ video: { cursor: 'always' }, audio: withAudio })
      let stream = displayStream
      if (withAudio) {
        try {
          const micStream = await navigator.mediaDevices.getUserMedia({ audio: true })
          const ctx = new AudioContext()
          const dest = ctx.createMediaStreamDestination()
          if (displayStream.getAudioTracks().length) ctx.createMediaStreamSource(displayStream).connect(dest)
          ctx.createMediaStreamSource(micStream).connect(dest)
          stream = new MediaStream([...displayStream.getVideoTracks(), ...dest.stream.getAudioTracks()])
        } catch { /* mic denied — just screen */ }
      }
      const mr = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9' })
      const chunks = []
      mr.ondataavailable = e => chunks.push(e.data)
      mr.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' })
        setResult({ url: URL.createObjectURL(blob), name: 'screen-recording.webm' })
        stream.getTracks().forEach(t => t.stop())
      }
      displayStream.getVideoTracks()[0].onended = () => { mr.stop(); setRecording(false); clearInterval(timerRef.current) }
      mr.start(1000)
      mediaRef.current = mr
      if (previewRef.current) { previewRef.current.srcObject = displayStream; previewRef.current.play() }
      setRecording(true); setTime(0)
      timerRef.current = setInterval(() => setTime(t => t + 1), 1000)
    } catch (e) { setError('Screen capture denied or not supported: ' + e.message) }
  }

  const stop = () => {
    mediaRef.current?.stop()
    setRecording(false)
    clearInterval(timerRef.current)
  }

  const fmt = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`

  return (
    <ToolLayout title="Screen Recorder" category="Video Tools" subtitle="Record your screen directly in the browser. No extensions or software needed." color="var(--accent)">
      <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', padding: 32, textAlign: 'center' }}>
        {recording && <video ref={previewRef} muted style={{ width: '100%', maxHeight: 300, background: '#000', marginBottom: 20 }} />}
        <div style={{ fontSize: 56, marginBottom: 12 }}>{recording ? '🔴' : '🖥️'}</div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 40, fontWeight: 800, letterSpacing: -2, color: recording ? 'var(--accent)' : 'var(--text)', marginBottom: 20 }}>{fmt(time)}</div>

        <label className={s.checkRow} style={{ justifyContent: 'center', marginBottom: 20 }}>
          <input type="checkbox" checked={withAudio} onChange={e => setWithAudio(e.target.checked)} disabled={recording} />
          <span className={s.checkLabel}>Include system audio + microphone</span>
        </label>

        {!recording
          ? <button className={s.actionBtn} style={{ maxWidth: 280, margin: '0 auto' }} onClick={start}>Start Recording</button>
          : <button className={s.actionBtn} style={{ maxWidth: 280, margin: '0 auto', background: 'var(--accent)' }} onClick={stop}>⏹ Stop Recording</button>
        }
        {recording && <p style={{ marginTop: 12, fontSize: 13, color: 'var(--accent)' }}>● Recording — click Stop or end screen share to finish</p>}
      </div>

      {error && <div className={s.error}>{error}</div>}
      {result && (
        <>
          <video controls src={result.url} style={{ width: '100%', marginTop: 24, background: '#000' }} />
          <div className={s.result} style={{ marginTop: 16 }}>
            <div><div className={s.resultName}>{result.name}</div><div className={s.resultInfo}>{fmt(time)} recorded</div></div>
            <a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a>
          </div>
        </>
      )}
    </ToolLayout>
  )
}
