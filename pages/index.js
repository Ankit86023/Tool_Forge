import Head from 'next/head'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import styles from '../styles/Home.module.css'

const tools = [
  {
    category: 'Video', color: '#ff4d00', emoji: '🎬',
    description: 'Edit, trim, convert and transform video files right in your browser.',
    items: [
      { name: 'Video Editor', desc: 'Full-featured browser video editing', href: '/video/editor' },
      { name: 'Screen Recorder', desc: 'Capture your screen instantly', href: '/video/screen-recorder' },
      { name: 'Trim Video', desc: 'Cut clips with frame precision', href: '/video/trim' },
      { name: 'Merge Videos', desc: 'Join multiple clips seamlessly', href: '/video/merge' },
      { name: 'Crop Video', desc: 'Reframe any footage', href: '/video/crop' },
      { name: 'Rotate Video', desc: 'Fix orientation issues', href: '/video/rotate' },
      { name: 'Resize Video', desc: 'Change resolution & aspect ratio', href: '/video/resize' },
      { name: 'Add Audio to Video', desc: 'Layer in music or voice', href: '/video/add-audio' },
      { name: 'Add Text to Video', desc: 'Overlays, subtitles, captions', href: '/video/add-text' },
      { name: 'Change Video Speed', desc: 'Slow-mo or time-lapse', href: '/video/speed' },
      { name: 'Loop Video', desc: 'Create seamless repeating clips', href: '/video/loop' },
      { name: 'Flip Video', desc: 'Mirror horizontally or vertically', href: '/video/flip' },
    ]
  },
  {
    category: 'Audio', color: '#ffb800', emoji: '🎵',
    description: 'Professional audio tools for music, podcasts, and voice.',
    items: [
      { name: 'Voice Recorder', desc: 'Record directly in browser', href: '/audio/recorder' },
      { name: 'Trim Audio', desc: 'Cut tracks with precision', href: '/audio/trim' },
      { name: 'Change Volume', desc: 'Boost or reduce audio levels', href: '/audio/change-volume' },
      { name: 'Change Speed', desc: 'Speed up or slow down audio', href: '/audio/change-speed' },
      { name: 'Change Pitch', desc: 'Shift pitch without tempo change', href: '/audio/change-pitch' },
      { name: 'Equalizer', desc: 'Fine-tune frequency response', href: '/audio/equalizer' },
      { name: 'Reverse Audio', desc: 'Play audio backwards', href: '/audio/reverse' },
      { name: 'Audio Joiner', desc: 'Merge multiple audio tracks', href: '/audio/joiner' },
    ]
  },
  {
    category: 'PDF', color: '#00d4ff', emoji: '📄',
    description: 'Convert, edit, and manage PDF documents with zero friction.',
    items: [
      { name: 'Merge PDF', desc: 'Combine multiple documents', href: '/pdf/merge' },
      { name: 'Split PDF', desc: 'Extract or separate pages', href: '/pdf/split' },
      { name: 'Compress PDF', desc: 'Shrink file size without loss', href: '/pdf/compress' },
      { name: 'Rotate PDF', desc: 'Fix page orientation in bulk', href: '/pdf/rotate' },
      { name: 'PDF to JPG', desc: 'Export pages as images', href: '/pdf/pdf-to-jpg' },
      { name: 'PDF to PNG', desc: 'Transparent background export', href: '/pdf/pdf-to-png' },
      { name: 'Image to PDF', desc: 'JPG & PNG into PDF instantly', href: '/pdf/img-to-pdf' },
      { name: 'Protect PDF', desc: 'Add password encryption', href: '/pdf/protect' },
      { name: 'Unlock PDF', desc: 'Remove password restrictions', href: '/pdf/unlock' },
    ]
  },
  {
    category: 'Convert', color: '#00ff88', emoji: '🔄',
    description: 'Universal converters for every file format you need.',
    items: [
      { name: 'Image Converter', desc: 'JPG, PNG, WebP & more', href: '/convert/image-converter' },
      { name: 'Archive Extractor', desc: 'Extract any ZIP archive', href: '/convert/archive-extractor' },
      { name: 'Audio Converter', desc: 'WAV, WebM, OGG & more', href: '/convert/audio-converter' },
      { name: 'Video Converter', desc: 'Re-encode to WebM VP8/VP9', href: '/convert/video-converter' },
      { name: 'Document Converter', desc: 'DOC, DOCX, ODT & more', href: null },
      { name: 'Font Converter', desc: 'TTF, OTF, WOFF & more', href: null },
      { name: 'Ebook Converter', desc: 'EPUB, MOBI, PDF & more', href: null },
    ]
  },
]

const stats = [
  { value: '43+', label: 'Working Tools' },
  { value: '0', label: 'Install Required' },
  { value: '100%', label: 'Browser-Based' },
  { value: 'Free', label: 'Forever' },
]

export default function Home() {
  return (
    <>
      <Head><title>ToolForge — Online Tools That Work</title></Head>
      <Navbar />
      <main className={styles.main}>
        <section className={styles.hero}>
          <div className={styles.heroGrid} aria-hidden="true" />
          <div className={styles.heroBadge}>
            <span className={styles.dot} />
            <span>43 working tools — no account needed</span>
          </div>
          <h1 className={styles.heroTitle}>
            <span className={styles.heroLine1}>Online Tools</span>
            <span className={styles.heroLine2}>That Actually</span>
            <span className={styles.heroLine3}>Work<em>.</em></span>
          </h1>
          <p className={styles.heroSub}>
            Video, audio, PDF, and file conversion — all in your browser.<br />
            No download. No signup. No waiting.
          </p>
          <div className={styles.heroActions}>
            <a href="#tools" className={styles.heroCta}>Browse All Tools ↓</a>
            <a href="#pro" className={styles.heroSecondary}>Go Pro — $6/mo</a>
          </div>
          <div className={styles.statsBar}>
            {stats.map(s => (
              <div key={s.label} className={styles.stat}>
                <span className={styles.statVal}>{s.value}</span>
                <span className={styles.statLabel}>{s.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.toolsSection} id="tools">
          <div className="container">
            {tools.map((group) => (
              <div key={group.category} className={styles.group}>
                <div className={styles.groupHeader}>
                  <div className={styles.groupMeta}>
                    <span className={styles.groupEmoji}>{group.emoji}</span>
                    <div>
                      <h2 className={styles.groupTitle} style={{ color: group.color }}>{group.category}</h2>
                      <p className={styles.groupDesc}>{group.description}</p>
                    </div>
                  </div>
                  <div className={styles.groupCount} style={{ borderColor: group.color, color: group.color }}>
                    {group.items.filter(i => i.href).length} live
                  </div>
                </div>
                <div className={styles.grid}>
                  {group.items.map((tool) => {
                    const live = !!tool.href
                    return (
                      <a key={tool.name} href={live ? tool.href : undefined} className={styles.card}
                        style={{ opacity: live ? 1 : 0.4, cursor: live ? 'pointer' : 'default', pointerEvents: live ? 'auto' : 'none' }}>
                        <div className={styles.cardAccent} style={{ background: group.color }} />
                        <div className={styles.cardName}>{tool.name}</div>
                        <div className={styles.cardDesc}>{tool.desc}</div>
                        {live
                          ? <div className={styles.cardArrow} style={{ color: group.color }}>→</div>
                          : <div style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.1em', marginTop: 'auto', paddingTop: 8 }}>COMING SOON</div>
                        }
                      </a>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.proBanner} id="pro">
          <div className="container">
            <div className={styles.proInner}>
              <div className={styles.proLeft}>
                <div className={styles.proBadge}>PRO</div>
                <h2 className={styles.proTitle}>Remove every limit.</h2>
                <p className={styles.proDesc}>
                  Files up to 10 GB · No ads · Priority processing · All tools unlocked.
                </p>
                <a href="#" className={styles.proCta}>Go Pro for $6/mo →</a>
              </div>
              <div className={styles.proFeatures}>
                {['10 GB file size limit','No ads ever','Priority processing','Unlimited usage','Early access to new tools','Cancel anytime'].map(f => (
                  <div key={f} className={styles.proFeature}><span className={styles.proCheck}>✓</span> {f}</div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
