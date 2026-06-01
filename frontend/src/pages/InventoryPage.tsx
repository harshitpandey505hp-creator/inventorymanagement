import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, AlertTriangle, CheckCircle2, Package, TrendingDown, Boxes } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { productService } from '@/services/productService';
import { Product } from '@/types';
import { formatCurrency, getErrorMessage } from '@/lib/utils';
import { toast } from '@/hooks/useToast';

export function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchInventory = useCallback(async () => {
    setLoading(true);
    try {
      const data = await productService.getAll({ page_size: 100, search: search || undefined });
      setProducts(data.items);
    } catch (error) {
      toast({ title: 'Error', description: getErrorMessage(error), variant: 'destructive' });
    } finally { setLoading(false); }
  }, [search]);

  useEffect(() => { fetchInventory(); }, [fetchInventory]);

  const lowStock  = products.filter((p) => p.is_low_stock && p.stock_quantity > 0);
  const outStock  = products.filter((p) => p.stock_quantity === 0);
  const healthy   = products.filter((p) => !p.is_low_stock);

  const summaryCards = [
    { label: 'Total SKUs',    value: products.length, icon: Boxes,         gradient: 'from-violet-500 to-indigo-600', glow: 'shadow-violet-200 dark:shadow-violet-900/30' },
    { label: 'Healthy Stock', value: healthy.length,  icon: CheckCircle2,  gradient: 'from-emerald-500 to-teal-500',  glow: 'shadow-emerald-200 dark:shadow-emerald-900/30' },
    { label: 'Low Stock',     value: lowStock.length, icon: AlertTriangle, gradient: 'from-amber-500 to-orange-500',  glow: 'shadow-amber-200 dark:shadow-amber-900/30' },
    { label: 'Out of Stock',  value: outStock.length, icon: TrendingDown,  gradient: 'from-rose-500 to-red-600',      glow: 'shadow-rose-200 dark:shadow-rose-900/30' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Inventory</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Monitor stock levels and reorder alerts</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card, i) => (
          <motion.div key={card.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
            <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${card.gradient} p-4 shadow-lg ${card.glow}`}>
              <div className="absolute -right-3 -top-3 h-16 w-16 rounded-full bg-white/10" />
              <div className="relative flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20">
                  <card.icon className="h-4.5 w-4.5 text-white" />
                </div>
                <div>
                  <p className="text-xs font-medium text-white/80">{card.label}</p>
                  <p className="text-2xl font-bold text-white">{card.value}</p>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Search */}
      <Card className="border border-border/50 shadow-sm">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search inventory..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-10" />
          </div>
        </CardContent>
      </Card>

      {/* Low Stock Alert Banner */}
      {lowStock.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="border-0 shadow-md overflow-hidden">
            <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-3 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-white" />
              <span className="text-sm font-bold text-white">{lowStock.length} items need reordering</span>
            </div>
            <CardContent className="p-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {lowStock.map((product) => {
                  const pct = Math.min(100, (product.stock_quantity / (product.reorder_level * 2)) * 100);
                  return (
                    <div key={product.id} className="flex items-center gap-3 rounded-xl border border-amber-200/60 dark:border-amber-800/40 bg-amber-50/60 dark:bg-amber-950/20 px-3 py-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/40">
                        <AlertTriangle className="h-4 w-4 text-amber-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate">{product.name}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="h-1 flex-1 rounded-full bg-amber-200 dark:bg-amber-800 overflow-hidden">
                            <div className="h-full rounded-full bg-amber-500 transition-all" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-[10px] font-bold text-amber-600 shrink-0">{product.stock_quantity}/{product.reorder_level}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Full Inventory Table */}
      <Card className="border border-border/50 shadow-sm overflow-hidden">
        <CardHeader className="pb-0 border-b border-border/50">
          <CardTitle className="text-base font-semibold">All Products</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/40">
                {['Product', 'SKU', 'Category', 'Price', 'Stock', 'Reorder At', 'Status'].map((h) => (
                  <th key={h} className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-4 py-3.5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(7)].map((_, j) => (
                      <td key={j} className="px-4 py-3.5"><Skeleton className="h-4 w-full" /></td>
                    ))}
                  </tr>
                ))
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground text-sm">No products found</td>
                </tr>
              ) : (
                products.map((product, i) => {
                  const stockPct = Math.min(100, (product.stock_quantity / Math.max(product.reorder_level * 3, 1)) * 100);
                  return (
                    <motion.tr
                      key={product.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.02 }}
                      className="hover:bg-muted/30 transition-colors"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                            <Package className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <span className="text-sm font-semibold text-foreground">{product.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="text-xs font-mono bg-muted px-2 py-1 rounded-md text-muted-foreground">{product.sku}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant="secondary" className="text-[10px]">{product.category}</Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="text-sm font-bold text-foreground">{formatCurrency(product.price)}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                product.stock_quantity === 0 ? 'bg-red-500' :
                                product.is_low_stock ? 'bg-amber-500' : 'bg-emerald-500'
                              }`}
                              style={{ width: `${stockPct}%` }}
                            />
                          </div>
                          <span className={`text-sm font-bold ${
                            product.stock_quantity === 0 ? 'text-red-500' :
                            product.is_low_stock ? 'text-amber-600' : 'text-emerald-600'
                          }`}>
                            {product.stock_quantity}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="text-sm text-muted-foreground">{product.reorder_level}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        {product.stock_quantity === 0 ? (
                          <Badge variant="destructive" className="text-[10px]">Out of Stock</Badge>
                        ) : product.is_low_stock ? (
                          <Badge variant="warning" className="text-[10px] gap-1">
                            <AlertTriangle className="h-2.5 w-2.5" />Low Stock
                          </Badge>
                        ) : (
                          <Badge variant="success" className="text-[10px] gap-1">
                            <CheckCircle2 className="h-2.5 w-2.5" />In Stock
                          </Badge>
                        )}
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
