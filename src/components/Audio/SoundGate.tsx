import { useEffect, useRef } from 'react'
import { audioEngine } from '../../audio/AudioEngine'
import { useGateOpen } from '../../audio/useAudio'
import styles from './SoundGate.module.scss'

/**
 * Стартовый вопрос про звук. Показывается один раз: выбор хранится
 * в localStorage, дальше его можно менять кнопкой play в плеере.
 */
export function SoundGate() {
  const open = useGateOpen()

  if (!open) return null
  return <GateDialog />
}

function GateDialog() {
  const primaryRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    primaryRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') audioEngine.decide('off')
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  return (
    <div className={styles.overlay}>
      <div
        className={styles.card}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sound-gate-title"
        aria-describedby="sound-gate-text"
        data-audio-ui
      >
        <p className={styles.eyebrow}>// аудио плеер</p>

        <h2 className={styles.title} id="sound-gate-title">
          Включить звук?
        </h2>

        <p className={styles.text} id="sound-gate-text">
          Атмосферный трек — часть оформления сайта. Он не входит в портфолио и не претендует
          на навык: это фон, который можно выключить в любой момент.
        </p>

        <div className={styles.actions}>
          <button
            ref={primaryRef}
            type="button"
            className={styles.primary}
            onClick={() => audioEngine.decide('on')}
          >
            Со звуком
          </button>
          <button
            type="button"
            className={styles.secondary}
            onClick={() => audioEngine.decide('off')}
          >
            Без звука
          </button>
        </div>

        <p className={styles.note}>
          Всё сгенерировано ИИ. Исключение — запись моего голоса, её обработал <strong>ИИ</strong>.
        </p>

        <p className={styles.hint}>// плеер внизу справа — можно свернуть</p>
      </div>
    </div>
  )
}