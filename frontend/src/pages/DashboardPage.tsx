import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Package, ShoppingCart, Users, DollarSign,
  AlertTriangle, TrendingUp, ArrowUpRight, Sparkles,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { analyticsService } from '@/services/analyticsService';
import { DashboardAnalytics } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

const COLORS = ['#818cf8', '#a78bfa', '#f472b6', '#fb923c', '#34d399', '#38bdf8'];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay, ease: 'easeOut' },
});

const statCards = (stats: DashboardAnalytics['stats']) => [
  {
    title: 'Total Revenue',
    value: formatCurrency(stats.total_revenue),
    sub: `+${formatCurrency(stats.revenue_this_month)} this month`,
    icon: DollarSign,
    gradient: 'from-violet-500 to-indigo-600',
    glow: 'shadow-violet-200 dark:shadow-violet-900/40',
    iconBg: 'bg-white/20',
    trend: '+12.5%',
  },
  {
    title: 'Total Orders',
    value: stats.total_orders.toLocaleString(),
    sub: `${stats.orders_this_month} new this month`,
    icon: ShoppingCart,
    gradient: 'from-sky-500 to-cyan-500',
    glow: 'shadow-sky-200 dark:shadow-sky-900/40',
    iconBg: 'bg-white/20',
    trend: '+8.2%',
  },
  {
    title: 'Products',
    value: stats.total_products.toLocaleString(),
    sub: `${stats.low_stock_count} items low stock`,
    icon: Package,
    gradient: 'from-pink-500 to-rose-500',
    glow: 'shadow-pink-200 dark:shadow-pink-900/40',
    iconBg: 'bg-white/20',
    trend: stats.low_stock_count > 0 ? `${stats.low_stock_count} alerts` : 'All healthy',
  },
  {
    title: 'Customers',
    value: stats.total_customers.toLocaleString(),
    sub: 'Total registered',
    icon: Users,
    gradient: 'from-amber-500 to-orange-500',
    glow: 'shadow-amber-200 dark:shadow-amber-900/40',
    iconBg: 'bg-white/20',
    trend: '+5.1%',
  },
];

// Custom tooltip for charts
const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border bg-card/95 backdrop-blur-sm px-3 py-2 shadow-xl text-xs">
      <p className="font-semibold text-foreground mb-1">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color }} className="font-medium">
          {p.name}: {typeof p.value === 'number' && p.name?.toLowerCase().includes('revenue')
            ? formatCurrency(p.value)
            : p.value?.toLocaleString()}
        </p>
      ))}
    </div>
  );
};

export function DashboardPage() {
  const [data, setData] = useState<DashboardAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    analyticsService.getDashboard()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;
  if (!data) return null;

  const cards = statCards(data.stats);

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div {...fadeUp(0)} className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-5 w-5 text-violet-500" />
            <span className="text-sm font-medium text-violet-600 dark:text-violet-400">Overview</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground">
            Good morning, <span className="text-gradient">{user?.name?.split(' ')[0]}</span> 👋
          </h1>
          <p className="text-muted-foreground mt-1">Here's what's happening with your store today.</p>
        </div>
        <div className="hidden sm:flex items-center gap-2 rounded-xl bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 px-3 py-2">
          <div className="h-2 w-2 rounded-full bg-emerald-500 pulse-dot" />
          <span className="text-xs font-medium text-violet-700 dark:text-violet-300">Live data</span>
        </div>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card, i) => (
          <motion.div key={card.title} {...fadeUp(i * 0.07)}>
            <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${card.gradient} p-5 shadow-lg ${card.glow} card-hover cursor-default`}>
              {/* Background decoration */}
              <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-white/10" />
              <div className="absolute -right-2 -bottom-6 h-16 w-16 rounded-full bg-white/5" />

              <div className="relative flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-white/80">{card.title}</p>
                  <p className="text-3xl font-bold text-white mt-1 count-up">{card.value}</p>
                  <p className="text-xs text-white/70 mt-1.5">{card.sub}</p>
                </div>
                <div className={`rounded-xl ${card.iconBg} p-2.5 backdrop-blur-sm`}>
                  <card.icon className="h-5 w-5 text-white" />
                </div>
              </div>

              <div className="relative mt-3 flex items-center gap-1.5">
                <div className="flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5">
                  <TrendingUp className="h-3 w-3 text-white" />
                  <span className="text-[11px] font-semibold text-white">{card.trend}</span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Revenue Chart */}
        <motion.div className="xl:col-span-2" {...fadeUp(0.28)}>
          <Card className="border border-border/50 shadow-sm bg-card overflow-hidden">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold">Revenue Overview</CardTitle>
                <CardDescription>Monthly revenue trend</CardDescription>
              </div>
              <Badge variant="secondary" className="text-xs font-medium">
                <TrendingUp className="h-3 w-3 mr-1 text-emerald-500" />
                This year
              </Badge>
            </CardHeader>
            <CardContent className="pt-0">
              {data.monthly_revenue.length === 0 ? (
                <div className="flex items-center justify-center h-56 text-muted-foreground text-sm">No revenue data yet</div>
              ) : (
                <ResponsiveContainer width="100%" height={256}>
                  <AreaChart data={data.monthly_revenue} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%"   stopColor="#818cf8" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="#818cf8" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                    <Tooltip content={<ChartTooltip />} />
                    <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#818cf8" strokeWidth={2.5} fill="url(#revGrad)" dot={false} activeDot={{ r: 5, fill: '#818cf8', strokeWidth: 2, stroke: '#fff' }} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Category Pie */}
        <motion.div {...fadeUp(0.33)}>
          <Card className="border border-border/50 shadow-sm bg-card h-full">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Stock by Category</CardTitle>
              <CardDescription>Inventory distribution</CardDescription>
            </CardHeader>
            <CardContent>
              {data.category_distribution.length === 0 ? (
                <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">No data</div>
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie data={data.category_distribution} cx="50%" cy="50%" innerRadius={52} outerRadius={78} dataKey="total_stock" nameKey="category" paddingAngle={3}>
                        {data.category_distribution.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="transparent" />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-1.5 mt-2">
                    {data.category_distribution.map((cat, i) => (
                      <div key={cat.category} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                          <span className="text-muted-foreground truncate max-w-[100px]">{cat.category}</span>
                        </div>
                        <span className="font-semibold text-foreground">{cat.total_stock.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Top Products */}
        <motion.div {...fadeUp(0.38)}>
          <Card className="border border-border/50 shadow-sm bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Top Products</CardTitle>
              <CardDescription>By revenue generated</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              {data.top_products.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="rounded-2xl bg-muted p-4 mb-3">
                    <Package className="h-7 w-7 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">No sales data yet</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {data.top_products.map((product, i) => (
                    <div key={product.id} className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-muted/50 transition-colors group">
                      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white`}
                        style={{ background: COLORS[i % COLORS.length] }}>
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{product.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <div className="h-1.5 rounded-full bg-muted flex-1 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${Math.min(100, (product.revenue / (data.top_products[0]?.revenue || 1)) * 100)}%`,
                                background: COLORS[i % COLORS.length],
                              }}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground shrink-0">{product.total_sold} sold</span>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-foreground shrink-0">{formatCurrency(product.revenue)}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Low Stock Alerts */}
        <motion.div {...fadeUp(0.43)}>
          <Card className="border border-border/50 shadow-sm bg-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-semibold">Low Stock Alerts</CardTitle>
                  <CardDescription>Items needing reorder</CardDescription>
                </div>
                {data.low_stock_products.length > 0 && (
                  <Badge variant="warning" className="gap-1">
                    <AlertTriangle className="h-3 w-3" />
                    {data.low_stock_products.length} items
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {data.low_stock_products.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 p-4 mb-3">
                    <Package className="h-7 w-7 text-emerald-500" />
                  </div>
                  <p className="text-sm font-medium text-foreground">All stock levels healthy!</p>
                  <p className="text-xs text-muted-foreground mt-1">No reorders needed right now</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {data.low_stock_products.slice(0, 5).map((product) => {
                    const pct = Math.min(100, (product.stock_quantity / (product.reorder_level * 2)) * 100);
                    return (
                      <div
                        key={product.id}
                        className="flex items-center gap-3 rounded-xl border border-amber-200/60 dark:border-amber-800/40 bg-amber-50/60 dark:bg-amber-950/20 px-3 py-2.5 cursor-pointer hover:bg-amber-100/60 dark:hover:bg-amber-950/30 transition-colors"
                        onClick={() => navigate('/inventory')}
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/40">
                          <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-foreground truncate">{product.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="h-1 rounded-full bg-amber-200 dark:bg-amber-800 flex-1 overflow-hidden">
                              <div className="h-full rounded-full bg-amber-500" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-bold text-amber-600 dark:text-amber-400">{product.stock_quantity}</p>
                          <p className="text-[10px] text-muted-foreground">/ {product.reorder_level} min</p>
                        </div>
                      </div>
                    );
                  })}
                  {data.low_stock_products.length > 5 && (
                    <button
                      onClick={() => navigate('/inventory')}
                      className="w-full text-xs text-center text-primary hover:underline py-1"
                    >
                      View {data.low_stock_products.length - 5} more →
                    </button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div><Skeleton className="h-8 w-64 mb-2" /><Skeleton className="h-4 w-48" /></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Skeleton className="xl:col-span-2 h-72 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    </div>
  );
}
