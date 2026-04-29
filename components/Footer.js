import styles from './Footer.module.css'

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <span className={styles.logo}>⚡ Tool<em>Forge</em></span>
          <p className={styles.tagline}>Built for makers. No install. No limits.</p>
        </div>
        <div className={styles.links}>
          <a href="#">Privacy</a>
          <a href="#">Refund Policy</a>
          <a href="#">Pricing</a>
          <a href="#">Help</a>
          <a href="#">Contact</a>
        </div>
        <div className={styles.copy}>
          © {new Date().getFullYear()} ToolForge. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
