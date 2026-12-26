import { afterEach, describe, expect, it, vi } from 'vitest'
import { suivreLeJour } from './useAujourdhui.ts'

describe('la date du jour', () => {
  afterEach(() => { vi.useRealTimers() })

  it('change à minuit, et au retour au premier plan', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 26, 23, 59, 0))
    const page = Object.assign(new EventTarget(), { visibilityState: 'visible' as DocumentVisibilityState })
    const jours: string[] = []
    const arreter = suivreLeJour((j) => jours.push(j), page)
    expect(jours.at(-1)).toBe('2026-12-26')

    vi.advanceTimersByTime(60_000)
    expect(jours.at(-1)).toBe('2026-12-27')

    // En veille, les minuteurs ne tournent pas : seule l’horloge avance.
    vi.setSystemTime(new Date(2026, 11, 30, 8, 0, 0))
    page.dispatchEvent(new Event('visibilitychange'))
    expect(jours.at(-1)).toBe('2026-12-30')

    arreter()
    const avant = jours.length
    vi.advanceTimersByTime(48 * 3600_000)
    expect(jours).toHaveLength(avant)
  })
})
