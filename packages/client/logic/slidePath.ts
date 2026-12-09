import type { SlideRoute } from '@slidev/types'

export function getSlideRoutePath(
  route: SlideRoute,
  presenter: boolean,
  exporting: boolean = false,
) {
  const no = route.meta.slide?.frontmatter.routeAlias ?? route.no
  return exporting
    ? `/export/${no}`
    : presenter
      ? `/presenter/${no}`
      : `/${no}`
}

export function getPrintSlideAnchorId(no: number | string) {
  return `slide-${no}`
}

export interface SlideLinkTarget {
  no: number | string
  /** Zero-based Slidev click index, matching the `clicks` route query. */
  clicks?: number
  /** One-based displayed state ordinal (1 = initial state). */
  state?: number
}

const RE_NUMERIC_SLIDE = /^\d+$/

function toNonNegativeInteger(value: string | null): number | undefined {
  if (value == null || value === '')
    return undefined
  const number = Number(value)
  if (!Number.isInteger(number) || number < 0)
    return undefined
  return number
}

function toPositiveInteger(value: string | null): number | undefined {
  const number = toNonNegativeInteger(value)
  return number === undefined || number === 0 ? undefined : number
}

/**
 * Parse the slide targets accepted by `<Link>` and Markdown slide links.
 *
 * Supported forms include `5`, `#5`, `#/5`, `/5`, `./5`, `intro`,
 * `5?clicks=2`, `#/5?clicks=2`, and absolute local slide URLs.
 */
export function parseSlideLinkTarget(input: number | string): SlideLinkTarget | null {
  if (input == null)
    return null

  let text = String(input).trim()
  if (!text)
    return null

  if (/^https?:\/\//i.test(text)) {
    try {
      const url = new URL(text)
      text = `${url.pathname.replace(/^\/+/, '')}${url.search}`
    }
    catch {
      return null
    }
  }

  // Hash-router links and plain fragment links both start with '#'.
  if (text.startsWith('#'))
    text = text.slice(1)
  text = text.replace(/^\.\//, '').replace(/^\/+/, '')

  const queryIndex = text.indexOf('?')
  const pathPart = queryIndex >= 0 ? text.slice(0, queryIndex) : text
  const queryPart = queryIndex >= 0 ? text.slice(queryIndex + 1) : ''
  const target = decodeURIComponent(pathPart.split('/').filter(Boolean)[0] ?? '')

  if (!target)
    return null

  const params = new URLSearchParams(queryPart)
  const containerMatch = /^(\d{3})-(\d{2})$/.exec(target)
  const slideAnchorMatch = /^slide-(\d+)$/.exec(target)
  const targetInfo: SlideLinkTarget = containerMatch
    ? { no: Number(containerMatch[1]), state: Number(containerMatch[2]) }
    : slideAnchorMatch
      ? { no: Number(slideAnchorMatch[1]) }
      : { no: RE_NUMERIC_SLIDE.test(target) ? Number(target) : target }

  const clicks = toNonNegativeInteger(params.get('clicks') ?? params.get('click'))
  if (clicks !== undefined)
    targetInfo.clicks = clicks

  const state = toPositiveInteger(params.get('state') ?? params.get('step') ?? params.get('displayState') ?? params.get('display'))
  if (state !== undefined)
    targetInfo.state = state

  return targetInfo
}

/**
 * The DOM id of a concrete printed click state. `PrintSlideClick` uses the
 * same `NNN-NN` format, where the second number is the one-based state ordinal.
 */
export function getPrintSlideClickAnchorId(no: number | string, stateOrdinal: number) {
  const slideNumber = Number(no)
  const slidePrefix = Number.isInteger(slideNumber) && slideNumber > 0
    ? String(slideNumber).padStart(3, '0')
    : String(no)
  const ordinal = Math.min(99, Math.max(1, Math.trunc(stateOrdinal)))
  return `${slidePrefix}-${String(ordinal).padStart(2, '0')}`
}

/**
 * Resolve a link target to the PDF fragment that points at the requested
 * slide's first state or at an explicitly requested click state.
 */
export function getPrintSlideLinkAnchorId(target: SlideLinkTarget) {
  if (target.state !== undefined)
    return getPrintSlideClickAnchorId(target.no, target.state)
  if (target.clicks !== undefined)
    return getPrintSlideClickAnchorId(target.no, target.clicks + 1)
  return getPrintSlideAnchorId(target.no)
}
