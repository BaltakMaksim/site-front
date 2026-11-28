import { from, switchMap, type Observable } from 'rxjs'

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/**
 * GET-запрос, который отдаёт распарсенный JSON как RxJS-поток.
 * Все обращения к бэкенду идут через этот клиент, чтобы держать
 * обработку ошибок и отмену подписки в одном месте.
 */
export function getJson<T>(url: string, signal?: AbortSignal): Observable<T> {
  return from(fetch(url, { signal, headers: { Accept: 'application/json' } })).pipe(
    switchMap((response) => {
      if (!response.ok) {
        throw new ApiError(response.status, `Ошибка запроса ${response.status}`)
      }

      return from(response.json() as Promise<T>)
    }),
  )
}
