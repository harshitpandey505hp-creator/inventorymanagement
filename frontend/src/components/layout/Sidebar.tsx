import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Package, ShoppingCart, Users,
  BarChart3, Warehouse, X, Zap, ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

interface SidebarProps {
  collapsed: boolean;
  onClose?: () => void;
}

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard',  color: 'text-indigo-300' },
  { to: '/products',  icon: Package,         label: 'Products',   color: 'text-violet-300' },
  { to: '/orders',    icon: ShoppingCart,    label: 'Orders',     color: 'text-sky-300'    },
  { to: '/customers', icon: Users,           label: 'Customers',  color: 'text-pink-300'   },
  { to: '/inventory', icon: Warehouse,       label: 'Inventory',  color: 'text-amber-300'  },
  { to: '/analytics', icon: BarChart3,       label: 'Analytics',  color: 'text-emerald-300'},
];

export function Sidebar({ collapsed, onClose }: SidebarProps) {
  const { user } = useAuth();
  const location = useLocation();

  return (
    <div className="sidebar-gradient flex h-full w-full flex-col shadow-2xl">
      {/* Logo */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm shadow-inner">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                <p className="font-bold text-white text-base tracking-wide">StockFlow</p>
                <p className="text-[10px] text-indigo-300 font-medium tracking-widest uppercase">Management</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-white/60 hover:text-white hover:bg-white/10 transition-colors lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-0.5 p-3 pt-4">
        {!collapsed && (
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-indigo-400">
            Main Menu
          </p>
        )}
        {navItems.map((item) => {
          const isActive = location.pathname.startsWith(item.to);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              title={collapsed ? item.label : undefined}
              className={cn(
                'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-white/20 text-white shadow-lg shadow-black/10'
                  : 'text-indigo-200 hover:bg-white/10 hover:text-white'
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="activeNav"
                  className="absolute inset-0 rounded-xl bg-white/20"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                />
              )}
              <item.icon className={cn(
                'relative h-4 w-4 shrink-0 transition-transform group-hover:scale-110',
                isActive ? 'text-white' : item.color,
                collapsed && 'mx-auto'
              )} />
              {!collapsed && (
                <>
                  <span className="relative flex-1">{item.label}</span>
                  {isActive && <ChevronRight className="relative h-3 w-3 text-white/60" />}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User Info */}
      <div className="border-t border-white/10 p-3">
        {!collapsed ? (
          <div className="flex items-center gap-3 rounded-xl bg-white/10 px-3 py-2.5">
            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-pink-400 to-violet-500 text-white font-bold text-sm shadow-md">
              {user?.name.charAt(0).toUpperCase()}
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 border-2 border-[#312e81] pulse-dot" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
              <p className="text-xs text-indigo-300 capitalize">{user?.role}</p>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-pink-400 to-violet-500 text-white font-bold text-sm">
              {user?.name.charAt(0).toUpperCase()}
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 border-2 border-[#312e81]" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
