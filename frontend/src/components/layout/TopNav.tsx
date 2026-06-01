import { Menu, Moon, Sun, Bell, LogOut, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { productService } from '@/services/productService';
import { motion, AnimatePresence } from 'framer-motion';

interface TopNavProps {
  onToggleSidebar: () => void;
  onToggleMobileSidebar: () => void;
}

export function TopNav({ onToggleSidebar, onToggleMobileSidebar }: TopNavProps) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [lowStockCount, setLowStockCount] = useState(0);
  const [showNotif, setShowNotif] = useState(false);

  useEffect(() => {
    productService.getLowStock().then((items) => setLowStockCount(items.length)).catch(() => {});
  }, []);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-card/80 backdrop-blur-md px-4 lg:px-6 sticky top-0 z-30">
      {/* Left */}
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="lg:hidden rounded-xl" onClick={onToggleMobileSidebar}>
          <Menu className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" className="hidden lg:flex rounded-xl" onClick={onToggleSidebar}>
          <Menu className="h-5 w-5" />
        </Button>

        {/* Search bar */}
        <div className="hidden md:flex items-center gap-2 rounded-xl bg-muted/60 border border-border px-3 py-2 w-64 cursor-pointer hover:bg-muted transition-colors">
          <Search className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Quick search...</span>
          <kbd className="ml-auto text-[10px] font-mono bg-background border border-border rounded px-1.5 py-0.5 text-muted-foreground">⌘K</kbd>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-1">
        {/* Notification bell */}
        <div className="relative">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-xl relative"
            onClick={() => { setShowNotif(!showNotif); navigate('/inventory'); }}
          >
            <Bell className="h-4.5 w-4.5" />
            {lowStockCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white shadow-sm"
              >
                {lowStockCount > 9 ? '9+' : lowStockCount}
              </motion.span>
            )}
          </Button>
        </div>

        {/* Theme toggle */}
        <Button variant="ghost" size="icon" className="rounded-xl" onClick={toggleTheme}>
          <AnimatePresence mode="wait">
            <motion.div
              key={theme}
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {theme === 'dark' ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </motion.div>
          </AnimatePresence>
        </Button>

        {/* Divider */}
        <div className="h-6 w-px bg-border mx-1" />

        {/* User */}
        <div className="flex items-center gap-2.5 pl-1">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-semibold text-foreground leading-none">{user?.name}</p>
            <p className="text-xs text-muted-foreground capitalize mt-0.5">{user?.role}</p>
          </div>
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white font-bold text-sm shadow-md cursor-pointer">
            {user?.name?.charAt(0).toUpperCase()}
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 border-2 border-card" />
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            onClick={handleLogout}
            title="Logout"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
