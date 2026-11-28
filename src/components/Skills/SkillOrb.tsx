import type { Skill } from '../../types/content'
import { useEffect, useRef, useState } from 'react'
import styles from './SkillOrb.module.scss'

interface SkillOrbProps {
  skill: Skill
  index: number
}

const SIZE = 104
const STROKE = 6
const RADIUS = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

function palette(level: number): { from: string; to: string; key: string } {
  if (level >= 80) return { from: 'var(--c-cyan)', to: 'var(--c-violet)', key: 'high' }
  if (level >= 55) return { from: 'var(--c-violet)', to: 'var(--c-magenta)', key: 'mid' }
  return { from: 'var(--c-amber)', to: 'var(--c-magenta)', key: 'low' }
}

export function SkillOrb({ skill, index }: SkillOrbProps) {
  const itemRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const element = itemRef.current

    if (!element || typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.3 },
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const { from, to, key } = palette(skill.level)
  const gradientId = `orb-${skill.id}`
  const offset = visible ? CIRCUMFERENCE - (skill.level / 100) * CIRCUMFERENCE : CIRCUMFERENCE

  return (
    <div className={styles.item} ref={itemRef} data-level={key}>
      <div className={styles.orb}>
        <svg
          className={styles.svg}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="progressbar"
          aria-label={skill.name}
          aria-valuenow={skill.level}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuetext={skill.levelLabel ?? `${skill.level}%`}
        >
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={from} />
              <stop offset="100%" stopColor={to} />
            </linearGradient>
          </defs>

          <circle
            className={styles.track}
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="currentColor"
            strokeWidth={STROKE}
          />

          <circle
            className={styles.fill}
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={offset}
            style={{ transitionDelay: `${index * 45}ms` }}
          />
        </svg>

        <div className={styles.center}>
          <span className={styles.value}>{skill.level}</span>
          <span className={styles.unit}>%</span>
        </div>
      </div>

      <div className={styles.text}>
        <p className={styles.name}>{skill.name}</p>
        {skill.levelLabel && <p className={styles.label}>{skill.levelLabel}</p>}
        {skill.note && <p className={styles.note}>{skill.note}</p>}
      </div>
    </div>
  )
}