import { createRouter, createWebHistory } from 'vue-router'
import Home from '../pages/Home.vue'
import Brew from '../pages/Brew.vue'
import Explore from '../pages/Explore.vue'

const routes = [
    { path: '/', component: Home },
    { path: '/brew', component: Brew },
    { path: '/explore', component: Explore },
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

export default router