import { useRef, useState } from 'react'
import s from '../styles/tools/tool.module.css'

export default function DropZone({ accept, multiple = false, onFiles, icon = '📁', label, sub, formats }) {
  const [drag, setDrag] = useState(false)
  const ref = useRef()

  const handle = (files) => {
    if (!files || !files.length) return
    onFiles(multiple ? Array.from(files) : [files[0]])
  }

  return (
    <div
      className={`${s.dropzone} ${drag ? s.dragover : ''}`}
      onDragOver={e => { e.preventDefault(); setDrag(true) }}
      onDragLeave={() => setDrag(false)}
      onDrop={e => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files) }}
      onClick={() => ref.current.click()}
    >
      <input ref={ref} type="file" accept={accept} multiple={multiple}
        onChange={e => handle(e.target.files)} style={{ display: 'none' }} />
      <span className={s.dropIcon}>{icon}</span>
      <div className={s.dropTitle}>{label || 'Drop your file here'}</div>
      <div className={s.dropSub}>{sub || 'or click to browse'}</div>
      {formats && <div className={s.dropFormats}>{formats}</div>}
    </div>
  )
}
