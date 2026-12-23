import type { Component } from 'vue'
import { router } from '@/shared/lib'

const pageModules = import.meta.glob('@/pages/*/ui/*Page.vue')

/** Route name -> page component name (without the `Page` suffix). */
const PAGE_BY_ROUTE: Record<string, string> = {
  dashboard: 'Dashboard',
  register: 'Register',
  input: 'Assess',
  treatment: 'Treatment',
  kri: 'Kri',
  toprisk: 'TopRisk',
  approval: 'Approval',
  holding: 'Holding',
  profile: 'Profile',
  residual: 'Residual',
  appetite: 'Appetite',
  reports: 'Reports',
  org: 'Org',
  criteria: 'Criteria',
  btr: 'Btr',
  controls: 'Controls',
  library: 'Library',
  users: 'Users',
  audit: 'Audit',
  io: 'ImportExport',
  tasks: 'Tasks',
}

function pageLoader(pageName: string) {
  const pagePath = Object.keys(pageModules).find(
    (modulePath) => modulePath.endsWith(`/${pageName}Page.vue`),
  )

  if (!pagePath) {
    throw new Error(`Page component not found: ${pageName}Page.vue`)
  }

  return pageModules[pagePath] as () => Promise<Component>
}

router.addRoute({ path: '/', redirect: '/dashboard' })

for (const [routeName, pageName] of Object.entries(PAGE_BY_ROUTE)) {
  router.addRoute({ path: `/${routeName}`, name: routeName, component: pageLoader(pageName) })
}

router.addRoute({ path: '/detail/:code', name: 'detail', component: pageLoader('Detail'), props: true })
router.addRoute({ path: '/:pathMatch(.*)*', redirect: '/dashboard' })

export { router }
