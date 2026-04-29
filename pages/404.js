import Head from 'next/head'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import styles from '../styles/404.module.css'

export default function NotFound() {
  return (
    <>
      <Head><title>404 — Page Not Found | ToolForge</title></Head>
      <Navbar />
      <main className={styles.page}>
        <div className={styles.inner}>
          <div className={styles.code}>404</div>
          <h1 className={styles.title}>Tool not found</h1>
          <p className={styles.sub}>This page doesn't exist or the tool hasn't been built yet.</p>
          <a href="/" className={styles.btn}>← Back to all tools</a>
        </div>
      </main>
      <Footer />
    </>
  )
}
