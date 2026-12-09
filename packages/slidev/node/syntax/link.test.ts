import MarkdownExit from 'markdown-exit'
import { expect, it } from 'vitest'
import MarkdownItLink from './link'

it('links', async () => {
  const md = MarkdownExit()
  md.use(MarkdownItLink)

  expect(await md.renderAsync('[slide 1](#1)')).toMatchInlineSnapshot(`
    "<p><Link to="#1">slide 1</Link></p>
    "
  `)

  expect(await md.renderAsync('[external](https://example.com)')).toMatchInlineSnapshot(`
    "<p><a href="https://example.com" target="_blank">external</a></p>
    "
  `)

  expect(await md.renderAsync('[state](5?clicks=2)')).toMatchInlineSnapshot(`
    "<p><Link to="5?clicks=2">state</Link></p>
    "
  `)

  expect(await md.renderAsync('[hash state](#/8?clicks=4)')).toMatchInlineSnapshot(`
    "<p><Link to="#/8?clicks=4">hash state</Link></p>
    "
  `)
})
