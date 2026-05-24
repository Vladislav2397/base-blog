import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import { setupVueQuery } from './providers/vue-query'
import router from './router'

import './styles/index.css'

const app = createApp(App)

app.use(createPinia())
setupVueQuery(app)
app.use(router)

app.mount('#app')
