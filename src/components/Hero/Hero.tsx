import { useState } from 'react'
import avatarImg from '../../assets/images/avatar.webp'
import type { Profile } from '../../types/content'
import styles from './Hero.module.scss'

export function Hero({ profile }: { profile: Profile }) {
  const [imgLoaded, setImgLoaded] = useState(false)
  const github = profile.links.find((link) => link.icon === 'github')

  return (
    <header className={styles.hero}>
      <div className={styles.inner}>
        <div className={styles.info}>
          <h1 className={styles.name}>
            Максим <span className={styles.nameAccent}>Владимирович</span>
          </h1>

          <p className={styles.role}>
            {profile.role}
            <span className={styles.caret} aria-hidden="true" />
          </p>

          <p className={styles.tagline}>{profile.tagline}</p>

          <div className={styles.actions}>
            <a className={styles.primary} href="#projects">
              Смотреть проекты
            </a>
            {github && (
              <a
                className={styles.secondary}
                href={github.url}
                target="_blank"
                rel="noreferrer"
              >
                GitHub <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>

          {profile.facts && profile.facts.length > 0 && (
            <dl className={styles.facts}>
              {profile.facts.map((fact) => (
                <div key={fact.label} className={styles.fact}>
                  <dt className={styles.factLabel}>{fact.label}</dt>
                  <dd className={styles.factValue}>{fact.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <div className={styles.avatarCol}>
          <div className={styles.stage}>
            <span className={styles.orbitOuter} aria-hidden="true" />
            <span className={styles.orbitInner} aria-hidden="true" />
            <span className={styles.orbitNode} aria-hidden="true" />

            <div className={styles.frame}>
              <div className={styles.frameGlow} aria-hidden="true" />
              <img
                className={`${styles.avatar} ${imgLoaded ? styles.loaded : ''}`}
                src={avatarImg}
                alt={profile.name}
                onLoad={() => setImgLoaded(true)}
                loading="eager"
              />
            </div>

          </div>

          <div className={styles.meta} aria-hidden="true">
            <span>// fullstack</span>
            <span>// 28 лет</span>
          </div>
        </div>
      </div>
    </header>
  )
}