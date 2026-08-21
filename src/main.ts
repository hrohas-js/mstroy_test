import './assets/main.css'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-quartz.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { ModuleRegistry } from 'ag-grid-community'
import { AllEnterpriseModule } from 'ag-grid-enterprise'
import App from './App.vue'

ModuleRegistry.registerModules([AllEnterpriseModule])

const app = createApp(App)

app.use(createPinia())
app.mount('#app')
