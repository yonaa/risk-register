import { createApp } from 'vue'
import { createPinia } from 'pinia'
import '@/app/styles/style.css'
import App from '@/app/App.vue'
import { router } from '@/app/router'

createApp(App).use(createPinia()).use(router).mount('#app')
