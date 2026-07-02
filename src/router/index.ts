import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: { name: 'dashboard' } },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: () => import('../pages/DashboardPage.vue'),
  },
  {
    path: '/transactions',
    name: 'transactions',
    component: () => import('../pages/TransactionsPage.vue'),
  },
  {
    path: '/accounts',
    name: 'accounts',
    component: () => import('../pages/AccountsPage.vue'),
  },
  {
    path: '/categories',
    name: 'categories',
    component: () => import('../pages/CategoriesPage.vue'),
  },
  {
    path: '/budgets',
    name: 'budgets',
    component: () => import('../pages/BudgetsPage.vue'),
  },
  {
    path: '/goals',
    name: 'goals',
    component: () => import('../pages/GoalsPage.vue'),
  },
  {
    path: '/reports',
    name: 'reports',
    component: () => import('../pages/ReportsPage.vue'),
  },
  {
    path: '/analytics',
    name: 'analytics',
    component: () => import('../pages/AnalyticsPage.vue'),
  },
  {
    path: '/calendar',
    name: 'calendar',
    component: () => import('../pages/CalendarPage.vue'),
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('../pages/SettingsPage.vue'),
  },
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
})

