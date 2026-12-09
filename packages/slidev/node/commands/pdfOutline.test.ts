import { describe, expect, it } from 'vitest'
import { getFirstSlidePageIndexes, getSlideNumberFromPrintContainerId } from './pdfOutline'

describe('getSlideNumberFromPrintContainerId', () => {
  it('parses padded print container ids', () => {
    expect(getSlideNumberFromPrintContainerId('001-01')).toBe(1)
    expect(getSlideNumberFromPrintContainerId('100-05')).toBe(100)
  })

  it('ignores unrelated ids', () => {
    expect(getSlideNumberFromPrintContainerId('slide-1')).toBeNull()
    expect(getSlideNumberFromPrintContainerId('print-container')).toBeNull()
  })
})

describe('getFirstSlidePageIndexes', () => {
  it('maps each slide to its first click-state page in a 100 x 5 export', () => {
    const containers = Array.from({ length: 500 }, (_, index) => {
      const slide = Math.floor(index / 5) + 1
      const state = (index % 5) + 1
      return { id: `${String(slide).padStart(3, '0')}-${String(state).padStart(2, '0')}` }
    })

    const indexes = getFirstSlidePageIndexes(containers)

    expect(indexes[1]).toBe(1)
    expect(indexes[2]).toBe(6)
    expect(indexes[8]).toBe(36)
    expect(indexes[100]).toBe(496)
    expect(Object.keys(indexes)).toHaveLength(100)
  })

  it('works for a single-state-per-slide export', () => {
    const containers = [
      { id: '001-05' },
      { id: '002-05' },
      { id: '003-05' },
    ]

    expect(getFirstSlidePageIndexes(containers)).toEqual({
      1: 1,
      2: 2,
      3: 3,
    })
  })

  it('uses document order rather than cumulative state counts', () => {
    const containers = [
      { id: '002-01' },
      { id: '002-02' },
      { id: '001-01' },
    ]

    expect(getFirstSlidePageIndexes(containers)).toEqual({
      2: 1,
      1: 3,
    })
  })
})
