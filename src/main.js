import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { provideBrewStore } from './store/brewStore'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap' // bootstrap JS for modal functionality

const app = createApp(App)

// Provide the brew store to the app
provideBrewStore(app)

app.use(router)
app.mount('#app')