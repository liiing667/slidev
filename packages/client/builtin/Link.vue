<!--
Create a link in the presentation

Usage:

<Link :to="5" >Go to slide 5</Link>

<Link :to="5" title="Go to slide 5" />

<Link :to="8" :clicks="2">Go to slide 8 state 3</Link>
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useNav } from '../composables/useNav'
import { getPrintSlideLinkAnchorId, parseSlideLinkTarget } from '../logic/slidePath'
import { getSlide } from '../logic/slides'

const props = withDefaults(defineProps<{
  to: number | string
  /** Zero-based click index for the target slide. */
  clicks?: number | string
  title?: string
}>(), {
  clicks: undefined,
  title: undefined,
})

const { isPrintMode } = useNav()

const target = computed(() => parseSlideLinkTarget(props.to) ?? { no: props.to })

const slideNo = computed(() => getSlide(target.value.no)?.no ?? target.value.no)

const clicks = computed(() => {
  const raw = props.clicks ?? target.value.clicks
  if (raw == null || raw === '')
    return undefined
  const value = Number(raw)
  return Number.isInteger(value) && value >= 0 ? value : undefined
})

const stateOrdinal = computed(() => target.value.state)

const printHref = computed(() => `#${getPrintSlideLinkAnchorId({
  no: slideNo.value,
  clicks: clicks.value,
  state: stateOrdinal.value,
})}`)

const routerTo = computed(() => {
  const no = slideNo.value
  const path = typeof no === 'number' ? `/${no}` : `/${encodeURIComponent(String(no))}`
  const query: Record<string, string> = {}
  if (stateOrdinal.value !== undefined)
    query.clicks = String(stateOrdinal.value - 1)
  else if (clicks.value !== undefined && clicks.value > 0)
    query.clicks = String(clicks.value)
  return Object.keys(query).length > 0 ? { path, query } : path
})
</script>

<template>
  <RouterLink v-if="!isPrintMode && title" :to="routerTo" @click="($event.target as HTMLElement)?.blur()" v-html="title" />
  <RouterLink v-else-if="!isPrintMode && !title" :to="routerTo" @click="($event.target as HTMLElement)?.blur()">
    <slot />
  </RouterLink>
  <a v-else-if="isPrintMode && title" :href="printHref" v-html="title" />
  <a v-else :href="printHref"><slot /></a>
</template>
