import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import ElementPlus from 'element-plus'
import 'katex/dist/katex.min.css'
import 'element-plus/dist/index.css'

createApp(App).use(router).use(ElementPlus).mount('#app')
