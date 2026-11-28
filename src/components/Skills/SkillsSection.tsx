import type { SkillGroup } from '../../types/content'
import { SkillOrb } from './SkillOrb'
import styles from './SkillsSection.module.scss'

export function SkillsSection({ groups }: { groups: SkillGroup[] }) {
  if (groups.length === 0) return null

  return (
    <section className={styles.section} id="skills" aria-labelledby="skills-title">
      <header className={styles.header}>
        <span className={styles.index} aria-hidden="true">
          01
        </span>
        <div className={styles.headerText}>
          <p className={styles.eyebrow}>// skills</p>
          <h2 id="skills-title" className={styles.title}>
            Сферы, в которых работаю
          </h2>
          <p className={styles.lead}>
            Уровни — честная оценка: от основного стека до того, что изучаю и пробую.
          </p>
        </div>
      </header>

      <div className={styles.groups}>
        {groups.map((group, groupIndex) => (
          <article key={group.id} className={styles.card}>
            <div className={styles.cardHead}>
              <span className={styles.cardIndex} aria-hidden="true">
                {String(groupIndex + 1).padStart(2, '0')}
              </span>
              <div>
                <h3 className={styles.cardTitle}>{group.title}</h3>
                {group.description && (
                  <p className={styles.cardDescription}>{group.description}</p>
                )}
              </div>
            </div>

            <div className={styles.orbs}>
              {group.skills.map((skill, index) => (
                <SkillOrb key={skill.id} skill={skill} index={index} />
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}