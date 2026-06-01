import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, ShoppingCart, Eye, Clock, CheckCircle2, Truck, XCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { orderService } from '@/services/orderService';
import { Order, OrderStatus } from '@/types';
import { formatCurrency, formatDateTime, getErrorMessage } from '@/lib/utils';
import { toast } from '@/hooks/useToast';
import { CreateOrderModal } from '@/components/orders/CreateOrderModal';
import { OrderDetailModal } from '@/components/orders/OrderDetailModal';

const statusConfig: Record<OrderStatus, {
  label: string;
  variant: 'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'info' | 'purple';
  icon: React.ElementType;
  dot: string;
}> = {
  pending:    { label: 'Pending',    variant: 'warning',     icon: Clock,         dot: 'bg-amber-400'  },
  processing: { label: 'Processing', variant: 'info',        icon: RefreshCw,     dot: 'bg-sky-400'    },
  shipped:    { label: 'Shipped',    variant: 'purple',      icon: Truck,         dot: 'bg-violet-400' },
  delivered:  { label: 'Delivered',  variant: 'success',     icon: CheckCircle2,  dot: 'bg-emerald-400'},
  cancelled:  { label: 'Cancelled',  variant: 'destructive', icon: XCircle,       dot: 'bg-red-400'    },
};

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await orderService.getAll({ page, page_size: 15, status: statusFilter || undefined });
      setOrders(data.items);
      setTotal(data.total);
      setTotalPages(data.total_pages);
    } catch (error) {
      toast({ title: 'Error', description: getErrorMessage(error), variant: 'destructive' });
    } finally { setLoading(false); }
  }, [page, statusFilter]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleStatusUpdate = async (orderId: number, status: OrderStatus) => {
    try {
      await orderService.updateStatus(orderId, status);
      toast({ title: 'Order status updated', variant: 'success' });
      fetchOrders();
      if (selectedOrder?.id === orderId) {
        const updated = await orderService.getById(orderId);
        setSelectedOrder(updated);
      }
    } catch (error) {
      toast({ title: 'Error', description: getErrorMessage(error), variant: 'destructive' });
    }
  };

  // Status summary counts
  const statusCounts = orders.reduce((acc, o) => {
    acc[o.order_status] = (acc[o.order_status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Orders</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            <span className="font-semibold text-foreground">{total}</span> total orders
          </p>
        </div>
        <Button
          onClick={() => setCreateModalOpen(true)}
          className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 border-0 shadow-md shadow-violet-200 dark:shadow-violet-900/30"
        >
          <Plus className="h-4 w-4 mr-2" />New Order
        </Button>
      </div>

      {/* Status filter pills */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => { setStatusFilter(''); setPage(1); }}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
            statusFilter === '' ? 'bg-foreground text-background shadow-sm' : 'bg-muted text-muted-foreground hover:bg-muted/80'
          }`}
        >
          All orders
          <span className="rounded-full bg-background/20 px-1.5 py-0.5 text-[10px]">{total}</span>
        </button>
        {Object.entries(statusConfig).map(([key, cfg]) => (
          <button
            key={key}
            onClick={() => { setStatusFilter(key as OrderStatus); setPage(1); }}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
              statusFilter === key ? 'bg-foreground text-background shadow-sm' : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
            {cfg.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <Card className="border border-border/50 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                {['Order ID', 'Customer', 'Items', 'Total', 'Status', 'Date', ''].map((h) => (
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
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-20 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="rounded-3xl bg-muted p-6">
                        <ShoppingCart className="h-10 w-10 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">No orders found</p>
                        <p className="text-sm text-muted-foreground mt-1">Create your first order to get started</p>
                      </div>
                      <Button size="sm" onClick={() => setCreateModalOpen(true)} className="bg-gradient-to-r from-violet-600 to-indigo-600 border-0">
                        <Plus className="h-4 w-4 mr-2" />Create Order
                      </Button>
                    </div>
                  </td>
                </tr>
              ) : (
                orders.map((order, i) => {
                  const cfg = statusConfig[order.order_status];
                  return (
                    <motion.tr
                      key={order.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.025 }}
                      className="hover:bg-muted/30 transition-colors group"
                    >
                      <td className="px-4 py-3.5">
                        <span className="font-mono text-sm font-bold text-foreground">
                          #{order.id.toString().padStart(4, '0')}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 text-white text-xs font-bold">
                            {order.customer?.name?.charAt(0).toUpperCase() || '?'}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-foreground leading-none">{order.customer?.name || 'Unknown'}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{order.customer?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                          {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="text-sm font-bold text-foreground">{formatCurrency(order.total_amount)}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <Select value={order.order_status} onValueChange={(v) => handleStatusUpdate(order.id, v as OrderStatus)}>
                          <SelectTrigger className="h-auto w-auto border-0 bg-transparent p-0 focus:ring-0 shadow-none">
                            <Badge variant={cfg.variant} className="gap-1.5 cursor-pointer">
                              <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
                              {cfg.label}
                            </Badge>
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(statusConfig).map(([key, val]) => (
                              <SelectItem key={key} value={key} className="text-xs">
                                <div className="flex items-center gap-2">
                                  <span className={`h-1.5 w-1.5 rounded-full ${val.dot}`} />
                                  {val.label}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="text-xs text-muted-foreground">{formatDateTime(order.created_at)}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg"
                          onClick={() => setSelectedOrder(order)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>← Previous</Button>
          <span className="text-sm text-muted-foreground px-2">Page {page} of {totalPages}</span>
          <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next →</Button>
        </div>
      )}

      <CreateOrderModal open={createModalOpen} onClose={(refresh) => { setCreateModalOpen(false); if (refresh) fetchOrders(); }} />
      <OrderDetailModal order={selectedOrder} onClose={() => setSelectedOrder(null)} onStatusUpdate={handleStatusUpdate} />
    </div>
  );
}
