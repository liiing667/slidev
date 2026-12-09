import type { SlideRoute } from '@slidev/types'
import { describe, expect, it } from 'vitest'
import {
  getPrintSlideAnchorId,
  getPrintSlideClickAnchorId,
  getPrintSlideLinkAnchorId,
  getSlideRoutePath,
  parseSlideLinkTarget,
} from './slidePath'

function route(no: number, routeAlias?: string): SlideRoute {
  return {
    no,
    meta: {
      slide: {
        frontmatter: {
          routeAlias,
        },
      },
    },
  } as unknown as SlideRoute
}

describe('getSlideRoutePath', () => {
  it('returns router paths without Vite base', () => {
    expect(getSlideRoutePath(route(2), false)).toBe('/2')
    expect(getSlideRoutePath(route(2), true)).toBe('/presenter/2')
    expect(getSlideRoutePath(route(2), false, true)).toBe('/export/2')
  })

  it('uses route aliases', () => {
    expect(getSlideRoutePath(route(2, 'intro'), false)).toBe('/intro')
    expect(getSlideRoutePath(route(2, 'intro'), true)).toBe('/presenter/intro')
  })
})

describe('getPrintSlideAnchorId', () => {
  it('depends on the slide number only, so it is the same however many clicks the slide has', () => {
    expect(getPrintSlideAnchorId(2)).toBe('slide-2')
    expect(getPrintSlideAnchorId('2')).toBe(getPrintSlideAnchorId(2))
    expect(getPrintSlideAnchorId(12)).not.toBe(getPrintSlideAnchorId(2))
  })

  it('never equals a print container id (`NNN-NN`), which would make a link ambiguous', () => {
    for (const no of [1, 2, 12, 123])
      expect(getPrintSlideAnchorId(no)).not.toMatch(/^\d{3}-\d{2}$/)
  })
})

describe('parseSlideLinkTarget', () => {
  it.each([
    [5, { no: 5 }],
    ['5', { no: 5 }],
    ['#5', { no: 5 }],
    ['#/5', { no: 5 }],
    ['/5', { no: 5 }],
    ['./5', { no: 5 }],
    ['intro', { no: 'intro' }],
    ['5?clicks=2', { no: 5, clicks: 2 }],
    ['#/5?clicks=4', { no: 5, clicks: 4 }],
    ['http://localhost:3030/7?clicks=1', { no: 7, clicks: 1 }],
    ['8?state=3', { no: 8, state: 3 }],
    ['#slide-8', { no: 8 }],
    ['#008-03', { no: 8, state: 3 }],
  ])('parses %j', (input, expected) => {
    expect(parseSlideLinkTarget(input)).toEqual(expected)
  })

  it('ignores invalid click and state values', () => {
    expect(parseSlideLinkTarget('5?clicks=-1')).toEqual({ no: 5 })
    expect(parseSlideLinkTarget('5?clicks=NaN')).toEqual({ no: 5 })
    expect(parseSlideLinkTarget('5?state=0')).toEqual({ no: 5 })
  })

  it('returns null for empty targets', () => {
    expect(parseSlideLinkTarget('')).toBeNull()
    expect(parseSlideLinkTarget('?clicks=2')).toBeNull()
  })
})

describe('getPrintSlideLinkAnchorId', () => {
  it('points ordinary links at the slide first-state anchor', () => {
    expect(getPrintSlideLinkAnchorId({ no: 8 })).toBe('slide-8')
  })

  it('maps zero-based clicks to the matching one-based print container', () => {
    expect(getPrintSlideLinkAnchorId({ no: 8, clicks: 0 })).toBe('008-01')
    expect(getPrintSlideLinkAnchorId({ no: 8, clicks: 2 })).toBe('008-03')
    expect(getPrintSlideLinkAnchorId({ no: 8, clicks: 4 })).toBe('008-05')
  })

  it('maps one-based explicit state values directly to print containers', () => {
    expect(getPrintSlideLinkAnchorId({ no: 100, state: 5 })).toBe('100-05')
  })

  it('formats print container ids with padded slide and state numbers', () => {
    expect(getPrintSlideClickAnchorId(1, 1)).toBe('001-01')
    expect(getPrintSlideClickAnchorId(12, 5)).toBe('012-05')
  })
})
