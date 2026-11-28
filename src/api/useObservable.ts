import { useEffect, useState } from 'react'
import type { Observable } from 'rxjs'
import { getJson } from './client'
import type { HealthResponse, SiteContent } from '../types/content'

/** Холодные потоки: запрос стартует в момент подписки. */
export const content$ = getJson<SiteContent>('/api/content')
export const health$ = getJson<HealthResponse>('/api/health')

export interface AsyncState<T> {
  data: T | null
  error: Error | null
  loading: boolean
}

/** Подписка на RxJS-поток с состоянием загрузки и ошибки. */
export function useObservable<T>(source: Observable<T>): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    error: null,
    loading: true,
  })

  useEffect(() => {
    const subscription = source.subscribe({
      next: (data) => setState({ data, error: null, loading: false }),
      error: (error: unknown) =>
        setState({
          data: null,
          error: error instanceof Error ? error : new Error(String(error)),
          loading: false,
        }),
    })

    return () => subscription.unsubscribe()
  }, [source])

  return state
}
