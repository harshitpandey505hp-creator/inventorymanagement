import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { analyticsService } from '@/services/analyticsService';
import { DashboardAnalytics } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { TrendingUp, BarChart3, PieChart as PieIcon, Award } from 'lucide-react';

const COLORS = ['#818cf8', '#a78bfa', '#f472b6', '#fb923c', '#34d399', '#38bdf8'];

const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border bg-card/95 backdrop-blur-sm px-3 py-2 shadow-xl text-xs">
      <p className="font-semibold text-foreground mb-1">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color }} className="font-medium">
          {p.name}: {p.name?.toLowerCase().includes('revenue') ? formatCurrency(p.value) : p.value?.toLocaleString()}
        </p>
      ))}
    </div>
  );
};

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay },
});

export function AnalyticsPage() {
  const [data, setData] = useState<DashboardAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsService.getDashboard().then(setData).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-40" />
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-72 rounded-2xl" />)}
        </div>
      </div>
    );
  }
  if (!data) return null;

  return (
    <div className="space-y-6">
      <motion.div {...fadeUp(0)}>
        <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Business insights and performance metrics</p>
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Revenue Trend */}
        <motion.div {...fadeUp(0.08)}>
          <Card className="border border-border/50 shadow-sm">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-100 dark:bg-violet-950/40">
                      <TrendingUp className="h-3.5 w-3.5 text-violet-600" />
                    </div>
                    Revenue Trend
                  </CardTitle>
                  <CardDescription className="mt-1">Monthly revenue over time</CardDescription>
                </div>
                <Badge variant="secondary" className="text-xs">12 months</Badge>
              </div>
            </CardHeader>
            <CardContent>
              {data.monthly_revenue.length === 0 ? (
                <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">No revenue data yet</div>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={data.monthly_revenue} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="aRevGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%"   stopColor="#818cf8" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="#818cf8" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
                    <Tooltip content={<ChartTooltip />} />
                    <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#818cf8" strokeWidth={2.5} fill="url(#aRevGrad)" dot={false} activeDot={{ r: 5, fill: '#818cf8', stroke: '#fff', strokeWidth: 2 }} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Orders per Month */}
        <motion.div {...fadeUp(0.13)}>
          <Card className="border border-border/50 shadow-sm">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-100 dark:bg-sky-950/40">
                      <BarChart3 className="h-3.5 w-3.5 text-sky-600" />
                    </div>
                    Orders per Month
                  </CardTitle>
                  <CardDescription className="mt-1">Order volume trend</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {data.monthly_revenue.length === 0 ? (
                <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">No order data yet</div>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={data.monthly_revenue} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#38bdf8" />
                        <stop offset="100%" stopColor="#818cf8" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="orders" name="Orders" fill="url(#barGrad)" radius={[6, 6, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Category Distribution */}
        <motion.div {...fadeUp(0.18)}>
          <Card className="border border-border/50 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-pink-100 dark:bg-pink-950/40">
                  <PieIcon className="h-3.5 w-3.5 text-pink-600" />
                </div>
                Inventory by Category
              </CardTitle>
              <CardDescription>Stock distribution across categories</CardDescription>
            </CardHeader>
            <CardContent>
              {data.category_distribution.length === 0 ? (
                <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">No data</div>
              ) : (
                <div className="flex items-center gap-6">
                  <ResponsiveContainer width="55%" height={240}>
                    <PieChart>
                      <Pie data={data.category_distribution} cx="50%" cy="50%" innerRadius={58} outerRadius={88} dataKey="total_stock" nameKey="category" paddingAngle={3}>
                        {data.category_distribution.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="transparent" />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex-1 space-y-2.5">
                    {data.category_distribution.map((cat, i) => (
                      <div key={cat.category}>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <div className="flex items-center gap-1.5">
                            <div className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                            <span className="text-muted-foreground font-medium truncate max-w-[90px]">{cat.category}</span>
                          </div>
                          <span className="font-bold text-foreground">{cat.total_stock.toLocaleString()}</span>
                        </div>
                        <div className="h-1 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(100, (cat.total_stock / Math.max(...data.category_distribution.map(c => c.total_stock))) * 100)}%`,
                              backgroundColor: COLORS[i % COLORS.length],
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Top Products */}
        <motion.div {...fadeUp(0.23)}>
          <Card className="border border-border/50 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-950/40">
                  <Award className="h-3.5 w-3.5 text-amber-600" />
                </div>
                Top Products by Revenue
              </CardTitle>
              <CardDescription>Best performing products</CardDescription>
            </CardHeader>
            <CardContent>
              {data.top_products.length === 0 ? (
                <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">No sales data yet</div>
              ) : (
                <div className="space-y-3 pt-1">
                  {data.top_products.map((product, i) => (
                    <div key={product.id} className="flex items-center gap-3">
                      <div
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white shadow-sm"
                        style={{ background: COLORS[i % COLORS.length] }}
                      >
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm font-semibold text-foreground truncate">{product.name}</p>
                          <span className="text-sm font-bold text-foreground ml-2 shrink-0">{formatCurrency(product.revenue)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 flex-1 rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${Math.min(100, (product.revenue / (data.top_products[0]?.revenue || 1)) * 100)}%`,
                                backgroundColor: COLORS[i % COLORS.length],
                              }}
                            />
                          </div>
                          <span className="text-[10px] text-muted-foreground shrink-0">{product.total_sold} sold</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
