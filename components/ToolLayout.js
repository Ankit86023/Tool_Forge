import Head from 'next/head'
import Navbar from './Navbar'
import Footer from './Footer'
import s from '../styles/tools/tool.module.css'

export default function ToolLayout({ title, category, subtitle, children, color = 'var(--accent)' }) {
  return (
    <>
      <Head><title>{title} — ToolForge</title></Head>
      <Navbar />
      <main className={s.page}>
        <div className={s.hero}>
          <a href="/" className={s.back}>← Back to all tools</a>
          <div className={s.category} style={{ color }}>{category}</div>
          <h1 className={s.title}>{title}</h1>
          <p className={s.subtitle}>{subtitle}</p>
        </div>
        <div className={s.workspace}>{children}</div>
      </main>
      <Footer />
    </>
  )
}
