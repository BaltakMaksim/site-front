import { useEffect, useState } from 'react'
import { audioEngine, type AudioState } from './AudioEngine'

/** Подписка на состояние аудиодвижка через RxJS. */
export function useAudioState(): AudioState {
  const [state, setState] = useState<AudioState>(() => audioEngine.state)

  useEffect(() => {
    const subscription = audioEngine.state$.subscribe(setState)
    return () => subscription.unsubscribe()
  }, [])

  return state
}

/** Открыт ли стартовый вопрос про звук. */
export function useGateOpen(): boolean {
  const [open, setOpen] = useState<boolean>(() => audioEngine.gateOpen$.value)

  useEffect(() => {
    const subscription = audioEngine.gateOpen$.subscribe(setOpen)
    return () => subscription.unsubscribe()
  }, [])

  return open
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00'

  const total = Math.floor(seconds)
  const minutes = Math.floor(total / 60)
  const rest = total % 60

  return `${minutes}:${String(rest).padStart(2, '0')}`
}