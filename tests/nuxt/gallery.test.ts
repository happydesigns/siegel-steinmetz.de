import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { refreshNuxtData } from '#imports'
import Gallery from '../../app/components/content/Gallery.vue'
import SitePhoto from '../../app/components/SitePhoto.vue'

const { requests } = vi.hoisted(() => ({ requests: [] as string[] }))

mockNuxtImport('queryCollection', () => (collection: string) => ({
  path: (path: string) => ({
    first: async () => {
      requests.push(`${collection}:${path}`)
      return path === '/galerie/missing' ? null : { images: [{ src: `${path}.jpg` }] }
    },
  }),
}))

it('switches albums in place and refreshes the current album after a Studio edit', async () => {
  const wrapper = await mountSuspended(Gallery, {
    props: { albumPath: '/galerie/first' },
    global: { stubs: { SitePhoto: true } },
  })

  expect(wrapper.getComponent(SitePhoto).props('src')).toBe('/galerie/first.jpg')
  await wrapper.setProps({ albumPath: '/galerie/second' })
  await flushPromises()
  expect(wrapper.getComponent(SitePhoto).props('src')).toBe('/galerie/second.jpg')
  expect(requests).toEqual(['albums:/galerie/first', 'albums:/galerie/second'])

  await refreshNuxtData('albums:/galerie/second')
  expect(requests).toEqual(['albums:/galerie/first', 'albums:/galerie/second', 'albums:/galerie/second'])

  await wrapper.setProps({ albumPath: '/galerie/missing' })
  await flushPromises()
  expect(wrapper.findComponent(SitePhoto).exists()).toBe(false)
  expect(wrapper.text()).toContain('Keine Bilder gefunden')
  wrapper.unmount()
})
