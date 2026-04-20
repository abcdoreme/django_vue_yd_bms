import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import RecordListView from '@/views/RecordListView.vue'
import RecordDetailView from '@/views/RecordDetailView.vue'
import AddDeviceVIew from '@/views/AddDeviceVIew.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: RecordListView,
    },
    {
      path: '/recordDetail/:mac',
      name: 'RecordDetail',
      component: RecordDetailView,
    },
    {
      path: '/addDevice',
      name: 'AddDevice',
      component: AddDeviceVIew,
    },
    {
      path: '/about',
      name: 'about',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/AboutView.vue'),
    },
  ],
})

export default router
