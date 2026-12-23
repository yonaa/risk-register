import { createRouter, createWebHashHistory } from 'vue-router'

/**
 * Router instance with no routes; `app/router` registers the pages.
 * Lives in shared so entities and features can navigate without importing the app layer.
 * Hash history keeps the single-file build working anywhere (file://, artifact frame).
 */
export const router = createRouter({
  history: createWebHashHistory(),
  routes: [],
  // a query change on the same page (heat map filter ?hm=) keeps the scroll position
  scrollBehavior: (to, from) => (to.path === from.path ? false : { top: 0 }),
})
