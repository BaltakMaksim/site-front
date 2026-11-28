import { BehaviorSubject } from 'rxjs'

export type SoundMode = 'on' | 'off'

export interface AudioState {
  /** Метаданные загружены, длительность известна. */
  ready: boolean
  playing: boolean
  current: number
  duration: number
}

const TRACK_URL = '/music/aiMusic.mp3'
const STORAGE_KEY = 'sitemaxim:sound'

/**
 * Единый аудиодвижок сайта.
 *
 * Аудиоэлемент и граф Web Audio создаются только после первого жеста
 * пользователя: до этого ничего не скачивается и не декодируется.
 * Состояние отдаётся наружу через RxJS, поэтому UI подписывается на один источник.
 */
class AudioEngine {
  private el: HTMLAudioElement | null = null
  private ctx: AudioContext | null = null
  private analyser: AnalyserNode | null = null
  private graphFailed = false
  private autoplayArmed = false

  private snapshot: AudioState = {
    ready: false,
    playing: false,
    current: 0,
    duration: 0,
  }

  readonly state$ = new BehaviorSubject<AudioState>(this.snapshot)

  /** true, пока пользователь не выбрал «со звуком» или «без звука». */
  readonly gateOpen$ = new BehaviorSubject<boolean>(this.storedMode() === null)

  get state(): AudioState {
    return this.snapshot
  }

  get analyserNode(): AnalyserNode | null {
    return this.analyser
  }

  private commit(next: Partial<AudioState>): void {
    this.snapshot = { ...this.snapshot, ...next }
    this.state$.next(this.snapshot)
  }

  private element(): HTMLAudioElement {
    if (this.el) return this.el

    const el = new Audio()
    // preload до src: иначе браузер начнёт тянуть 3.5 МБ сразу
    el.preload = 'none'
    el.loop = true
    el.volume = 0.38
    el.crossOrigin = 'anonymous'
    el.src = TRACK_URL

    const syncDuration = (): void => {
      this.commit({ duration: Number.isFinite(el.duration) ? el.duration : 0 })
    }

    el.addEventListener('loadedmetadata', () => {
      this.commit({ ready: true })
      syncDuration()
    })
    el.addEventListener('durationchange', syncDuration)
    el.addEventListener('timeupdate', () => this.commit({ current: el.currentTime }))
    el.addEventListener('play', () => this.commit({ playing: true }))
    el.addEventListener('pause', () => this.commit({ playing: false }))
    el.addEventListener('ended', () => this.commit({ playing: false }))

    this.el = el
    return el
  }

  /**
   * Строит граф Web Audio для спектра. Если браузер не даёт анализатор,
   * воспроизведение всё равно работает — просто без визуализации.
   */
  private graph(): void {
    if (this.ctx || this.graphFailed || !this.el) return

    try {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext

      if (!Ctor) {
        this.graphFailed = true
        return
      }

      const ctx = new Ctor()
      const source = ctx.createMediaElementSource(this.el)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 512
      analyser.smoothingTimeConstant = 0.82

      source.connect(analyser)
      analyser.connect(ctx.destination)

      this.ctx = ctx
      this.analyser = analyser
    } catch {
      // CORS, приватный режим или неподдерживаемый браузер
      this.graphFailed = true
    }
  }

  async play(): Promise<void> {
    const el = this.element()
    this.graph()

    if (this.ctx?.state === 'suspended') {
      try {
        await this.ctx.resume()
      } catch {
        // контекст останется suspended — звука не будет, но UI не сломается
      }
    }

    try {
      await el.play()
    } catch {
      // Автоплей заблокирован: ждём явного жеста пользователя
    }
  }

  pause(): void {
    this.el?.pause()
  }

  async toggle(): Promise<void> {
    if (this.snapshot.playing) {
      this.pause()
    } else {
      await this.play()
    }
  }

  async seek(ratio: number): Promise<void> {
    const el = this.element()
    if (!this.snapshot.duration) return

    const clamped = Math.min(Math.max(ratio, 0), 1)
    el.currentTime = clamped * this.snapshot.duration
    this.commit({ current: el.currentTime })
  }

  storedMode(): SoundMode | null {
    try {
      const value = localStorage.getItem(STORAGE_KEY)
      return value === 'on' || value === 'off' ? value : null
    } catch {
      return null
    }
  }

  private setMode(mode: SoundMode): void {
    try {
      localStorage.setItem(STORAGE_KEY, mode)
    } catch {
      // приватный режим: выбор не сохранится, но текущая сессия работает
    }

    if (mode === 'on') {
      void this.play()
    } else {
      this.pause()
    }
  }

  /**
   * Если пользователь уже выбрал «со звуком», пытаемся включить трек
   * на первом жесте на странице — браузер не даёт автоплей без действия.
   *
   * Клики внутри аудио-UI и переходы по внешним ссылкам игнорируем:
   * у плеера свои обработчики, а уходить со страницы под музыку незачем.
   */
  armAutoplay(): void {
    if (this.autoplayArmed || this.storedMode() !== 'on') return
    this.autoplayArmed = true

    const start = (event: Event): void => {
      const target = event.target

      if (target instanceof Element) {
        if (target.closest('[data-audio-ui]')) return

        const link = target.closest('a[href]')
        const href = link?.getAttribute('href') ?? ''
        if (link && !href.startsWith('#')) return
      }

      window.removeEventListener('click', start)
      window.removeEventListener('keydown', start)
      if (!this.snapshot.playing) void this.play()
    }

    window.addEventListener('click', start)
    window.addEventListener('keydown', start)
  }

  /** Выбор пользователя на стартовом экране. */
  decide(mode: SoundMode): void {
    this.setMode(mode)
    this.gateOpen$.next(false)
  }
}

export const audioEngine = new AudioEngine()