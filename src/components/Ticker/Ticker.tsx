import styles from './Ticker.module.scss'

/**
 * Бесконечная бегущая строка со стеком. Декоративная:
 * для скринридеров скрыта, потому что те же данные есть в секции навыков.
 */
export function Ticker({ items }: { items: string[] }) {
  if (items.length === 0) return null

  const doubled = [...items, ...items]

  return (
    <div className={styles.ticker} aria-hidden="true">
      <div className={styles.track}>
        {doubled.map((item, index) => (
          <span className={styles.item} key={`${item}-${index}`}>
            {item}
            <span className={styles.sep}>◆</span>
          </span>
        ))}
      </div>
    </div>
  )
}