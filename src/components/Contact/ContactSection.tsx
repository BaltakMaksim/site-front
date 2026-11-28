import type { LinkItem } from '../../types/content'
import styles from './ContactSection.module.scss'

const ICONS: Record<LinkItem['icon'], string> = {
  github:
    'M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49 0-.24-.01-1.04-.01-1.89-2.78.62-3.37-1.21-3.37-1.21-.45-1.18-1.11-1.5-1.11-1.5-.91-.63.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.85.09-.66.35-1.12.63-1.38-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.7 0 0 .84-.28 2.75 1.05a9.4 9.4 0 0 1 2.5-.34c.85 0 1.71.12 2.5.34 1.91-1.33 2.75-1.05 2.75-1.05.55 1.4.2 2.44.1 2.7.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.8-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.6.69.49A10.26 10.26 0 0 0 22 12.25C22 6.58 17.52 2 12 2Z',
  vk: 'M13.16 17.4c-5.6 0-8.8-3.86-8.93-10.27h2.8c.09 4.7 2.17 6.7 3.81 7.11V7.13h2.64v4.06c1.62-.18 3.32-2.03 3.9-4.06h2.63a7.83 7.83 0 0 1-3.6 5.12 8.1 8.1 0 0 1 4.22 5.15h-2.9c-.62-1.93-2.18-3.43-4.25-3.64v3.64h-.32Z',
  community:
    'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-3.31 0-8 1.66-8 4.97V21h16v-2.03C20 15.66 15.31 14 12 14Z',
  link: 'M10.6 13.4a1 1 0 0 1 0-1.4l2.8-2.8a3 3 0 0 1 4.2 4.2l-1.6 1.6a1 1 0 1 1-1.4-1.4l1.6-1.6a1 1 0 0 0-1.4-1.4l-2.8 2.8a1 1 0 0 1-1.4 0Zm2.8-2.8a1 1 0 0 1 0 1.4l-2.8 2.8a3 3 0 0 1-4.2-4.2l1.6-1.6a1 1 0 1 1 1.4 1.4l-1.6 1.6a1 1 0 0 0 1.4 1.4l2.8-2.8a1 1 0 0 1 1.4 0Z',
}

export function ContactSection({ links }: { links: LinkItem[] }) {
  if (links.length === 0) return null

  return (
    <section className={styles.section} id="contacts" aria-labelledby="contacts-title">
      <header className={styles.header}>
        <span className={styles.index} aria-hidden="true">
          03
        </span>
        <div className={styles.headerText}>
          <p className={styles.eyebrow}>// контакты</p>
          <h2 id="contacts-title" className={styles.title}>
            Давайте на связи
          </h2>
          <p className={styles.lead}>
            Открыт к интересным задачам, сотрудничеству и разговорам о разработке, AI и играх.
          </p>
        </div>
      </header>

      <ul className={styles.links}>
        {links.map((link) => (
          <li key={link.id}>
            <a className={styles.link} href={link.url} target="_blank" rel="noreferrer">
              <span className={styles.linkIndex}>
                {String(links.indexOf(link) + 1).padStart(2, '0')}
              </span>
              <svg className={styles.linkIcon} viewBox="0 0 24 24" aria-hidden="true">
                <path d={ICONS[link.icon]} fill="currentColor" />
              </svg>
              <span className={styles.linkLabel}>{link.label}</span>
              <span className={styles.linkArrow} aria-hidden="true">
                ↗
              </span>
            </a>
          </li>
        ))}
      </ul>

      <footer className={styles.footer}>
        <span className={styles.footerDot} aria-hidden="true" />
        2026 · React · Fastify · RxJS
      </footer>
    </section>
  )
}