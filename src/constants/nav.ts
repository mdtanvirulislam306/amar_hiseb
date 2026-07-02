import {
  BarChart3,
  Calendar,
  CreditCard,
  LayoutDashboard,
  List,
  PieChart,
  Settings,
  Target,
  Tags,
  Wallet,
} from '@lucide/vue'

export type NavItem = {
  label: string
  to: string
  icon: any
}

export const primaryNav: NavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Transactions', to: '/transactions', icon: List },
  { label: 'Accounts', to: '/accounts', icon: Wallet },
  { label: 'Categories', to: '/categories', icon: Tags },
  { label: 'Budgets', to: '/budgets', icon: CreditCard },
  { label: 'Goals', to: '/goals', icon: Target },
]

export const secondaryNav: NavItem[] = [
  { label: 'Reports', to: '/reports', icon: PieChart },
  { label: 'Analytics', to: '/analytics', icon: BarChart3 },
  { label: 'Calendar', to: '/calendar', icon: Calendar },
  { label: 'Settings', to: '/settings', icon: Settings },
]

