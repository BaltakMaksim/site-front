import { content$, useObservable } from './api/useObservable'
import { AmbientPlayer } from './components/Audio/AmbientPlayer'
import { SoundGate } from './components/Audio/SoundGate'
import { ContactSection } from './components/Contact/ContactSection'
import { Hero } from './components/Hero/Hero'
import { ProjectsSection } from './components/Projects/ProjectsSection'
import { SkillsSection } from './components/Skills/SkillsSection'
import { Ticker } from './components/Ticker/Ticker'
import styles from './App.module.scss'

export default function App() {
  const { data, error, loading } = useObservable(content$)

  if (loading) {
    return (
      <main className={styles.page}>
        <p className={styles.loading}>
          <span className={styles.dot} /> Загрузка
        </p>
      </main>
    )
  }

  if (error || !data) {
    return (
      <main className={styles.page}>
        <p className={styles.error}>Нет данных</p>
      </main>
    )
  }

  const tickerItems = data.skillGroups.flatMap((g) => g.skills.map((s) => s.name))

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <Hero profile={data.profile} />
        <Ticker items={tickerItems} />
        <SkillsSection groups={data.skillGroups} />
        <ProjectsSection projects={data.projects} />
        <ContactSection links={data.profile.links} />
      </div>

      <AmbientPlayer />
      <SoundGate />
    </main>
  )
}