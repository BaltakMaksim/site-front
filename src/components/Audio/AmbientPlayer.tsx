import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { audioEngine } from '../../audio/AudioEngine'
import { formatTime, useAudioState } from '../../audio/useAudio'
import styles from './AmbientPlayer.module.scss'

const OPEN_KEY = 'sitemaxim:player-open'

/** По умолчанию плеер развёрнут на широких экранах и свёрнут на мобильных. */
function initialOpen(): boolean {
  try {
    const stored = localStorage.getItem(OPEN_KEY)
    if (stored === '0' || stored === '1') return stored === '1'
  } catch {
    // приватный режим
  }

  return window.matchMedia('(min-width: 720px)').matches
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 12 14" aria-hidden="true">
      <path d="M1 1.4v11.2L11 7 1 1.4Z" fill="currentColor" />
    </svg>
  )
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 12 14" aria-hidden="true">
      <path d="M1 1h3.4v12H1V1Zm6.6 0H11v12H7.6V1Z" fill="currentColor" />
    </svg>
  )
}

function ChevronIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M4 10l4-4 4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Плавающий атмосферный плеер.
 *
 * Canvas рисует живой спектр из AnalyserNode, когда трек играет,
 * и спокойный статичный силуэт в паузе. Клик по волне перематывает.
 */
export function AmbientPlayer() {
  const state = useAudioState()
  const [open, setOpen] = useState(initialOpen)
  const [scrub, setScrub] = useState<number | null>(null)

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const scrubRef = useRef<number | null>(null)

  useEffect(() => {
    scrubRef.current = scrub
  }, [scrub])

  useEffect(() => {
    try {
      localStorage.setItem(OPEN_KEY, open ? '1' : '0')
    } catch {
      // приватный режим: состояние не сохранится
    }
  }, [open])

  useEffect(() => {
    audioEngine.armAutoplay()
  }, [])

  // ===== Отрисовка волны =====
  useEffect(() => {
    if (!open) return

    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const root = getComputedStyle(document.documentElement)
    const cyan = root.getPropertyValue('--c-cyan').trim() || '#22e6ff'
    const violet = root.getPropertyValue('--c-violet').trim() || '#8b5cff'
    const magenta = root.getPropertyValue('--c-magenta').trim() || '#ff3d8b'

    const levels: number[] = []
    let width = 0
    let height = 0
    let frame = 0
    let lastPaint = 0
    let freq: Uint8Array<ArrayBuffer> | null = null

    const resize = (): void => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()

      width = rect.width
      height = rect.height
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      levels.length = 0
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()

    // Детерминированный «хаос»: волна выглядит живой, но не дёргается между кадрами
    const noise = (index: number): number => {
      const value = Math.sin(index * 12.9898) * 43758.5453
      return value - Math.floor(value)
    }

    const paint = (now: number): void => {
      frame = requestAnimationFrame(paint)
      if (now - lastPaint < 33) return
      lastPaint = now

      if (!width || !height) return

      const current = audioEngine.state
      const analyser = audioEngine.analyserNode
      const playing = current.playing

      if (playing && analyser) {
        if (!freq || freq.length !== analyser.frequencyBinCount) {
          freq = new Uint8Array(analyser.frequencyBinCount)
        }
        analyser.getByteFrequencyData(freq)
      }

      const progress =
        scrubRef.current ?? (current.duration > 0 ? current.current / current.duration : 0)

      const count = Math.max(16, Math.floor(width / 5))
      const step = width / count
      const gap = Math.min(2, step * 0.4)
      const barWidth = Math.max(1.5, step - gap)

      const gradient = ctx.createLinearGradient(0, 0, width, 0)
      gradient.addColorStop(0, cyan)
      gradient.addColorStop(0.55, violet)
      gradient.addColorStop(1, magenta)

      ctx.clearRect(0, 0, width, height)

      for (let i = 0; i < count; i += 1) {
        const position = (i + 0.5) / count
        // Огибающая гасит края и даёт «дыхание» середине
        const shape = 0.55 + 0.45 * Math.sin(Math.PI * position)
        const base = (0.2 + 0.6 * noise(i * 3.17)) * shape

        let target: number

        if (playing) {
          if (freq) {
            const bin = Math.min(
              freq.length - 1,
              Math.floor(Math.pow(position, 1.7) * freq.length * 0.55),
            )
            target = Math.max(0.07, base * 0.35 + (freq[bin] / 255) * 0.95)
          } else {
            target = base * (0.55 + 0.45 * Math.sin(now * 0.004 + i * 0.55))
          }
        } else {
          target = base * 0.42
        }

        const previous = levels[i] ?? target
        const level = previous + (target - previous) * 0.22
        levels[i] = level

        const barHeight = Math.max(2, level * height * 0.92)
        const x = i * step + (step - barWidth) / 2
        const y = (height - barHeight) / 2
        const played = position <= progress

        ctx.fillStyle = played ? gradient : 'rgba(116, 135, 158, 0.26)'
        ctx.shadowBlur = played ? 7 : 0
        ctx.shadowColor = played ? 'rgba(34, 230, 255, 0.4)' : 'transparent'

        ctx.beginPath()
        ctx.roundRect(x, y, barWidth, barHeight, barWidth / 2)
        ctx.fill()
      }

      ctx.shadowBlur = 0
      ctx.shadowColor = 'transparent'

      if (progress > 0.001 && progress < 0.999) {
        ctx.fillStyle = 'rgba(233, 240, 250, 0.5)'
        ctx.fillRect(progress * width - 0.5, 0, 1, height)
      }
    }

    frame = requestAnimationFrame(paint)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [open])

  const duration = state.duration
  const ratio = duration > 0 ? state.current / duration : 0
  const shownRatio = scrub ?? ratio

  const seekTo = (clientX: number, element: HTMLElement): void => {
    const rect = element.getBoundingClientRect()
    if (rect.width <= 0) return
    void audioEngine.seek((clientX - rect.left) / rect.width)
  }

  const commitScrub = (): void => {
    if (scrub !== null) void audioEngine.seek(scrub)
    setScrub(null)
  }

  const toggleOpen = (): void => setOpen((value) => !value)

  return (
    <section
      className={[
        styles.player,
        open ? styles.open : styles.closed,
        state.playing ? styles.playing : '',
      ].join(' ')}
      aria-label="Атмосферный плеер"
      data-audio-ui
    >
      <header className={styles.head}>
        <span className={styles.label}>// аудио</span>

        <span className={`${styles.status} ${state.playing ? styles.live : ''}`}>
          <span className={styles.statusDot} aria-hidden="true" />
          {state.playing ? 'играет' : 'стоп'}
        </span>

        {!open && (
          <button
            type="button"
            className={styles.miniPlay}
            onClick={() => void audioEngine.toggle()}
            aria-label={state.playing ? 'Пауза' : 'Включить трек'}
          >
            {state.playing ? <PauseIcon /> : <PlayIcon />}
          </button>
        )}

        <button
          type="button"
          className={`${styles.iconBtn} ${open ? styles.iconBtnOpen : ''}`}
          onClick={toggleOpen}
          aria-expanded={open}
          aria-controls="ambient-player-body"
          aria-label={open ? 'Свернуть плеер' : 'Развернуть плеер'}
        >
          <ChevronIcon />
        </button>
      </header>

      {open && (
        <div className={styles.body} id="ambient-player-body">
          <div className={styles.waveWrap}>
            <canvas
              ref={canvasRef}
              className={styles.wave}
              aria-hidden="true"
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId)
                seekTo(event.clientX, event.currentTarget)
              }}
              onPointerMove={(event) => {
                if (event.buttons === 1) seekTo(event.clientX, event.currentTarget)
              }}
            />
          </div>

          <input
            className={styles.seek}
            type="range"
            min={0}
            max={1000}
            step={1}
            value={Math.round(shownRatio * 1000)}
            disabled={duration <= 0}
            onChange={(event) => setScrub(Number(event.target.value) / 1000)}
            onPointerUp={commitScrub}
            onKeyUp={commitScrub}
            onBlur={commitScrub}
            style={{ '--p': `${shownRatio * 100}%` } as CSSProperties}
            aria-label="Позиция трека"
            aria-valuetext={`${formatTime(shownRatio * duration)} из ${formatTime(duration)}`}
          />

          <div className={styles.controls}>
            <button
              type="button"
              className={styles.play}
              onClick={() => void audioEngine.toggle()}
              aria-label={state.playing ? 'Пауза' : 'Включить трек'}
            >
              {state.playing ? <PauseIcon /> : <span className={styles.playGlyph}><PlayIcon /></span>}
            </button>

            <span className={styles.time}>
              <span className={styles.timeNow}>{formatTime(state.current)}</span>
              <span className={styles.timeSep}>/</span>
              {formatTime(duration)}
            </span>

            <span className={styles.eq} aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </span>
          </div>

          <p className={styles.note}>
            Всё сгенерировано ИИ. Исключение — запись моего голоса, её обработал <strong>ИИ</strong>.
          </p>
        </div>
      )}
    </section>
  )
}