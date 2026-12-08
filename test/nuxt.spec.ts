import { beforeEach, describe, expect, it, vi } from 'vitest'
import { components } from '../src/index.ts'
import { markdownNames } from '../src/names.ts'

const kit = vi.hoisted(() => ({
  addComponent: vi.fn(),
  defineNuxtModule: vi.fn((definition: unknown) => definition),
}))
vi.mock('@nuxt/kit', () => kit)

const { markdownSetup, default: module } = await import('../src/nuxt.ts')

function nuxtWith(momoUI?: Record<string, unknown>) {
  return { options: { alias: {} as Record<string, string>, css: [] as string[], build: { transpile: [] as (string | RegExp)[] }, ...(momoUI ? { momoUI } : {}) } }
}

describe('the Nuxt module of the markdown', () => {
  beforeEach(() => kit.addComponent.mockClear())

  it('names every component of the package', () => {
    expect([...markdownNames]).toEqual(Object.keys(components))
  })

  it('registers the components with the prefix of the kit and its styles', () => {
    const nuxt = nuxtWith()
    markdownSetup('/pkg/dist', nuxt)
    expect(kit.addComponent).toHaveBeenCalledWith({ name: 'MMarkdown', export: 'Markdown', filePath: '/pkg/dist/index.js' })
    expect(nuxt.options.css).toEqual(['/pkg/dist/styles.css'])
    expect(nuxt.options.alias['@momo-framework/markdown']).toBe('/pkg')
    expect(nuxt.options.build.transpile).toEqual(['@momo-framework/markdown', '/pkg'])
  })

  it('follows the prefix and the unstyled kit of momo-nuxt', () => {
    const nuxt = nuxtWith({ prefix: 'Ui', unstyled: true })
    markdownSetup('/pkg/dist', nuxt)
    expect(kit.addComponent).toHaveBeenCalledWith({ name: 'UiMarkdown', export: 'Markdown', filePath: '/pkg/dist/index.js' })
    expect(nuxt.options.css).toEqual([])
  })

  it('is a module of its own that needs momo-nuxt', () => {
    const definition = module as unknown as { meta: { name: string }, moduleDependencies: Record<string, unknown>, setup: (options: unknown, nuxt: unknown) => void }
    expect(definition.meta.name).toBe('@momo-framework/markdown')
    expect(Object.keys(definition.moduleDependencies)).toEqual(['@momo-framework/nuxt'])
    const nuxt = nuxtWith()
    definition.setup({}, nuxt)
    expect(nuxt.options.css[0]).toMatch(/styles\.css$/)
  })
})
