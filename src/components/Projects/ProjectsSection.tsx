import type { Project } from '../../types/content'
import { useState } from 'react'
import styles from './ProjectsSection.module.scss'

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const [playing, setPlaying] = useState(false)

  if (!project.embed) return null

  return (
    <article className={styles.card}>
      <div className={styles.info}>
        <p className={styles.eyebrow}>
          // project {String(index + 1).padStart(2, '0')}
        </p>
        <h3 className={styles.title}>{project.title}</h3>
        <p className={styles.description}>{project.description}</p>

        <ul className={styles.tags}>
          {project.tags.map((tag) => (
            <li key={tag} className={styles.tag}>
              {tag}
            </li>
          ))}
        </ul>

        {project.url && (
          <a className={styles.link} href={project.url} target="_blank" rel="noreferrer">
            Открыть проект <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>

      <div className={styles.player}>
        {playing ? (
          <div className={styles.frame}>
            <iframe
              className={styles.iframe}
              src={project.embed.src}
              title={project.embed.title}
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture; screen-wake-lock"
              allowFullScreen
              frameBorder={0}
            />
          </div>
        ) : (
          <button
            className={styles.poster}
            onClick={() => setPlaying(true)}
            aria-label={`Воспроизвести: ${project.embed.title}`}
          >
            <span className={styles.grid} aria-hidden="true" />
            <span className={styles.halo} aria-hidden="true" />

            <span className={styles.hudTop} aria-hidden="true">
              <span className={styles.rec}>
                <span className={styles.recDot} /> rec
              </span>
              <span>00:14</span>
            </span>

            <svg
              className={styles.drone}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.3}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M8 16 4 20M16 16l4 4M8 8 4 4M16 8l4-4" />
              <rect x="9" y="9" width="6" height="6" rx="1.6" />
              <circle cx="4.5" cy="4.5" r="2.1" />
              <circle cx="19.5" cy="4.5" r="2.1" />
              <circle cx="4.5" cy="19.5" r="2.1" />
              <circle cx="19.5" cy="19.5" r="2.1" />
            </svg>

            <span className={styles.posterTitle}>{project.title}</span>
            <span className={styles.posterSub}>gameplay clip</span>

            <span className={styles.play}>
              <svg
                className={styles.playIcon}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <polygon points="10,8.5 16,12 10,15.5" fill="currentColor" stroke="none" />
              </svg>
              Смотреть
            </span>

            <span className={styles.hudBottom} aria-hidden="true">
              unreal engine 5
            </span>
          </button>
        )}
      </div>
    </article>
  )
}

export function ProjectsSection({ projects }: { projects: Project[] }) {
  if (projects.length === 0) return null

  return (
    <section className={styles.section} id="projects" aria-labelledby="projects-title">
      <header className={styles.header}>
        <span className={styles.index} aria-hidden="true">
          02
        </span>
        <div className={styles.headerText}>
          <p className={styles.eyebrow}>// projects</p>
          <h2 id="projects-title" className={styles.title}>
            Что я сделал своими руками
          </h2>
          <p className={styles.lead}>
            Не только интерфейсы и API: игры, эксперименты с AI и десктопные приложения.
          </p>
        </div>
      </header>

      <div className={styles.list}>
        {projects.map((project, index) => (
          <ProjectCard key={project.id} project={project} index={index} />
        ))}
      </div>
    </section>
  )
}