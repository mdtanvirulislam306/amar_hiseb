import { createApp } from 'vue'
import './style.css'
import 'vue-virtual-scroller/dist/vue-virtual-scroller.css'
import App from './App.vue'
import { router } from './router'
import { pinia } from './stores'

createApp(App).use(pinia).use(router).mount('#app')
