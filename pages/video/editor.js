import { useState, useRef, useEffect } from 'react'
import ToolLayout from '../../components/ToolLayout'
import DropZone from '../../components/DropZone'
import s from '../../styles/tools/tool.module.css'
import es from '../../styles/tools/editor.module.css'

export default function VideoEditor() {
  const [file, setFile] = useState(null)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [brightness, setBrightness] = useState(100)
  const [contrast, setContrast] = useState(100)
  const [saturation, setSaturation] = useState(100)
  const [volume, setVolume] = useState(100)
  const [trimStart, setTrimStart] = useState(0)
  const [trimEnd, setTrimEnd] = useState(0)
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const videoRef = useRef()
  const canvasRef = useRef()
  const rafRef = useRef()

  const onFile = ([f]) => {
    setFile(f); setResult(null); setError(''); setPlaying(false)
    const url = URL.createObjectURL(f)
    if (videoRef.current) {
      videoRef.current.src = url
      videoRef.current.onloadedmetadata = () => {
        setDuration(videoRef.current.duration)
        setTrimStart(0)
        setTrimEnd(videoRef.current.duration)
      }
    }
  }

  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    const update = () => setCurrentTime(v.currentTime)
    v.addEventListener('timeupdate', update)
    v.addEventListener('ended', () => setPlaying(false))
    return () => v.removeEventListener('timeupdate', update)
  }, [file])

  // Live preview filter via CSS
  const filterStr = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`

  const togglePlay = () => {
    if (!videoRef.current) return
    if (playing) { videoRef.current.pause(); setPlaying(false) }
    else { videoRef.current.currentTime = Math.max(trimStart, videoRef.current.currentTime); videoRef.current.play(); setPlaying(true) }
  }

  const seek = (e) => {
    if (!videoRef.current) return
    const t = parseFloat(e.target.value)
    videoRef.current.currentTime = t
    setCurrentTime(t)
  }

  const fmt = (sec) => {
    const m = Math.floor(sec / 60)
    const s = Math.floor(sec % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  const exportVideo = async () => {
    if (!file) return
    setError(''); setResult(null); setStatus('Preparing export…'); setProgress(10)
    try {
      const vid = document.createElement('video')
      vid.src = URL.createObjectURL(file)
      vid.muted = true
      await new Promise(res => { vid.onloadedmetadata = res })

      const canvas = document.createElement('canvas')
      canvas.width = vid.videoWidth
      canvas.height = vid.videoHeight
      const ctx = canvas.getContext('2d')

      const stream = canvas.captureStream(30)
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' })
      const chunks = []
      recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data) }
      recorder.start(100)

      vid.currentTime = trimStart
      vid.volume = volume / 100

      const draw = () => {
        ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`
        ctx.drawImage(vid, 0, 0)
        if (!vid.paused && !vid.ended && vid.currentTime <= trimEnd) requestAnimationFrame(draw)
        else { recorder.stop() }
      }

      await vid.play()
      draw()
      setStatus('Exporting with effects…'); setProgress(30)

      const trimDuration = (trimEnd - trimStart) * 1000
      await new Promise(res => {
        const start = Date.now()
        const iv = setInterval(() => {
          const elapsed = Date.now() - start
          setProgress(30 + Math.min(60, Math.round((elapsed / trimDuration) * 60)))
          if (vid.currentTime >= trimEnd || elapsed >= trimDuration + 800) {
            clearInterval(iv); recorder.stop(); vid.pause(); res()
          }
        }, 200)
      })

      await new Promise(res => setTimeout(res, 600))
      setProgress(95); setStatus('Saving…')
      const blob = new Blob(chunks, { type: 'video/webm' })
      setResult({ url: URL.createObjectURL(blob), name: 'edited.webm', size: blob.size })
      setProgress(100); setStatus('Export complete!')
    } catch (e) { setError('Export error: ' + e.message) }
  }

  const fmtSize = (b) => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB'

  return (
    <ToolLayout title="Video Editor" category="Video Tools" subtitle="Trim, adjust colors, volume, and export — all in your browser. No install needed." color="var(--accent)">
      {!file ? (
        <DropZone accept="video/*" icon="🎬" label="Drop your video to start editing" sub="MP4, WebM, MOV supported" formats="MP4 · WebM · MOV · AVI" onFiles={onFile} />
      ) : (
        <div className={es.editor}>
          {/* Preview */}
          <div className={es.preview}>
            <video
              ref={videoRef}
              style={{ width: '100%', display: 'block', filter: filterStr, background: '#000' }}
            />
            <div className={es.previewBar}>
              <button className={es.playBtn} onClick={togglePlay}>
                {playing ? '⏸' : '▶'}
              </button>
              <input
                type="range" className={s.range} style={{ flex: 1 }}
                min={0} max={duration} step={0.05} value={currentTime}
                onChange={seek}
              />
              <span style={{ fontSize: 12, color: 'var(--text-dim)', whiteSpace: 'nowrap', minWidth: 80, textAlign: 'right' }}>
                {fmt(currentTime)} / {fmt(duration)}
              </span>
            </div>
          </div>

          {/* Panels */}
          <div className={es.panels}>
            {/* Trim */}
            <div className={es.panel}>
              <div className={es.panelTitle}>✂️ Trim</div>
              <div className={s.row}>
                <span className={s.label}>Start</span>
                <input type="range" className={s.range} min={0} max={duration} step={0.1} value={trimStart}
                  onChange={e => setTrimStart(Math.min(parseFloat(e.target.value), trimEnd - 0.5))} />
                <span style={{ fontSize: 12, color: 'var(--text)', minWidth: 44 }}>{fmt(trimStart)}</span>
              </div>
              <div className={s.row}>
                <span className={s.label}>End</span>
                <input type="range" className={s.range} min={0} max={duration} step={0.1} value={trimEnd}
                  onChange={e => setTrimEnd(Math.max(parseFloat(e.target.value), trimStart + 0.5))} />
                <span style={{ fontSize: 12, color: 'var(--text)', minWidth: 44 }}>{fmt(trimEnd)}</span>
              </div>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                Output: <strong style={{ color: 'var(--accent)' }}>{fmt(trimEnd - trimStart)}</strong>
              </p>
            </div>

            {/* Color */}
            <div className={es.panel}>
              <div className={es.panelTitle}>🎨 Color</div>
              {[
                { label: 'Brightness', value: brightness, set: setBrightness, min: 0, max: 200 },
                { label: 'Contrast', value: contrast, set: setContrast, min: 0, max: 300 },
                { label: 'Saturation', value: saturation, set: setSaturation, min: 0, max: 300 },
              ].map(({ label, value, set, min, max }) => (
                <div key={label} className={s.row}>
                  <span className={s.label}>{label}</span>
                  <input type="range" className={s.range} min={min} max={max} value={value}
                    onChange={e => set(parseInt(e.target.value))} />
                  <span style={{ fontSize: 12, color: value === 100 ? 'var(--text-muted)' : 'var(--accent)', minWidth: 40 }}>{value}%</span>
                </div>
              ))}
              <button onClick={() => { setBrightness(100); setContrast(100); setSaturation(100) }}
                style={{ fontSize: 11, color: 'var(--text-muted)', background: 'none', border: '1px solid var(--border)', padding: '4px 10px', cursor: 'pointer', fontFamily: 'var(--font-mono)', marginTop: 4 }}>
                Reset colors
              </button>
            </div>

            {/* Audio */}
            <div className={es.panel}>
              <div className={es.panelTitle}>🔊 Audio</div>
              <div className={s.row}>
                <span className={s.label}>Volume</span>
                <input type="range" className={s.range} min={0} max={200} value={volume}
                  onChange={e => { setVolume(parseInt(e.target.value)); if (videoRef.current) videoRef.current.volume = Math.min(1, parseInt(e.target.value) / 100) }} />
                <span style={{ fontSize: 12, color: 'var(--text)', minWidth: 40 }}>{volume}%</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className={es.actions}>
            <button className={s.actionBtn} style={{ margin: 0, flex: 1 }} onClick={exportVideo}>
              Export Video →
            </button>
            <button onClick={() => { setFile(null); setResult(null); setPlaying(false) }}
              style={{ padding: '14px 20px', background: 'var(--bg3)', color: 'var(--text-dim)', border: '1px solid var(--border)', cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 13, transition: 'all .15s', whiteSpace: 'nowrap' }}>
              New File
            </button>
          </div>
        </div>
      )}

      {status && <div className={s.progress}><div className={s.progressText}>{status}</div><div className={s.progressBar}><div className={s.progressFill} style={{ width: progress + '%' }} /></div></div>}
      {error && <div className={s.error}>{error}</div>}
      {result && (
        <div className={s.result}>
          <div>
            <div className={s.resultName}>{result.name}</div>
            <div className={s.resultInfo}>{fmtSize(result.size)}</div>
          </div>
          <a href={result.url} download={result.name}><button className={s.downloadBtn}>⬇ Download</button></a>
        </div>
      )}

      <div className={s.infoGrid}>
        {[
          ['Live Preview', 'See color changes applied in real-time before exporting.'],
          ['Trim & Cut', 'Set in/out points to extract exactly the clip you need.'],
          ['Color Grading', 'Adjust brightness, contrast and saturation with sliders.'],
          ['No Upload', 'Everything stays in your browser — 100% private.'],
        ].map(([t, d]) => (
          <div key={t} className={s.infoBox}><div className={s.infoBoxTitle}>{t}</div><div className={s.infoBoxText}>{d}</div></div>
        ))}
      </div>
    </ToolLayout>
  )
}
