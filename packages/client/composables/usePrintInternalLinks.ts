import { onBeforeUnmount, onMounted } from 'vue'
import { getPrintSlideLinkAnchorId, parseSlideLinkTarget } from '../logic/slidePath'
import { getSlide } from '../logic/slides'

/**
 * Convert same-origin slide URLs left by raw HTML or third-party components
 * into in-page PDF fragments. `<Link>` and Markdown slide links already do
 * this through `Link.vue`; this observer is the safety net for other anchors.
 */
export function rewritePrintInternalLinks(root: Document | HTMLElement = document) {
  root.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((anchor) => {
    const href = anchor.getAttribute('href') || ''
    if (!href || href.startsWith('#'))
      return

    let url: URL | undefined
    try {
      url = new URL(href, location.href)
    }
    catch {
      return
    }
    if (url.origin !== location.origin)
      return

    const target = parseSlideLinkTarget(href)
    if (!target)
      return

    const route = getSlide(target.no)
    if (!route)
      return

    anchor.setAttribute('href', `#${getPrintSlideLinkAnchorId({ ...target, no: route.no })}`)
  })
}

export function usePrintInternalLinks() {
  let observer: MutationObserver | undefined
  let scheduledFrame: number | undefined

  onMounted(() => {
    const root = document.getElementById('print-container') ?? document.body
    rewritePrintInternalLinks(root)

    observer = new MutationObserver(() => {
      if (scheduledFrame !== undefined)
        return
      scheduledFrame = requestAnimationFrame(() => {
        scheduledFrame = undefined
        rewritePrintInternalLinks(root)
      })
    })
    observer.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['href'],
    })
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    if (scheduledFrame !== undefined)
      cancelAnimationFrame(scheduledFrame)
  })
}
