export interface PrintSlideContainerLike {
  id: string
}

const RE_PRINT_SLIDE_CONTAINER_ID = /^(\d+)-\d{2}(?:-.*)?$/

export function getSlideNumberFromPrintContainerId(id: string): number | null {
  const match = RE_PRINT_SLIDE_CONTAINER_ID.exec(id)
  if (!match)
    return null
  const no = Number(match[1])
  return Number.isInteger(no) && no > 0 ? no : null
}

/**
 * Map every rendered slide to the PDF page containing its first displayed
 * state. In `--with-clicks` exports a slide has one `.print-slide-container`
 * per click state, so counting containers cumulatively would incorrectly
 * point the outline at the slide's final state.
 */
export function getFirstSlidePageIndexes(containers: readonly PrintSlideContainerLike[]): Record<number, number> {
  const slideIndexes: Record<number, number> = {}
  let page = 1

  for (const container of containers) {
    const slideNo = getSlideNumberFromPrintContainerId(container.id)
    if (slideNo !== null && slideIndexes[slideNo] === undefined)
      slideIndexes[slideNo] = page
    page += 1
  }

  return slideIndexes
}
