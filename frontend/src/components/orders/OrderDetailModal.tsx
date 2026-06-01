import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Order, OrderStatus } from '@/types';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Download, User, Calendar, Package } from 'lucide-react';

const statusConfig: Record<OrderStatus, { label: string; variant: 'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'info' | 'purple' }> = {
  pending: { label: 'Pending', variant: 'warning' },
  processing: { label: 'Processing', variant: 'info' },
  shipped: { label: 'Shipped', variant: 'purple' },
  delivered: { label: 'Delivered', variant: 'success' },
  cancelled: { label: 'Cancelled', variant: 'destructive' },
};

interface OrderDetailModalProps {
  order: Order | null;
  onClose: () => void;
  onStatusUpdate: (orderId: number, status: OrderStatus) => void;
}

export function OrderDetailModal({ order, onClose, onStatusUpdate }: OrderDetailModalProps) {
  if (!order) return null;

  const handlePrint = () => {
    const content = `
      ORDER INVOICE
      =============
      Order #${order.id.toString().padStart(4, '0')}
      Date: ${formatDateTime(order.created_at)}
      
      Customer: ${order.customer?.name}
      Email: ${order.customer?.email}
      
      ITEMS:
      ${order.items.map(item => `  - ${item.product_name} (${item.product_sku}) x${item.quantity} @ ${formatCurrency(item.price_at_purchase)} = ${formatCurrency(item.price_at_purchase * item.quantity)}`).join('\n')}
      
      TOTAL: ${formatCurrency(order.total_amount)}
      Status: ${statusConfig[order.order_status].label}
      ${order.notes ? `Notes: ${order.notes}` : ''}
    `;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${order.id.toString().padStart(4, '0')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={!!order} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>Order #{order.id.toString().padStart(4, '0')}</DialogTitle>
            <Badge variant={statusConfig[order.order_status].variant}>
              {statusConfig[order.order_status].label}
            </Badge>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Customer Info */}
          <div className="rounded-lg bg-muted/30 p-3 space-y-1.5">
            <div className="flex items-center gap-2 text-sm">
              <User className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="font-medium">{order.customer?.name}</span>
            </div>
            <p className="text-xs text-muted-foreground pl-5">{order.customer?.email}</p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              <span>{formatDateTime(order.created_at)}</span>
            </div>
          </div>

          {/* Items */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
              <Package className="h-4 w-4" />
              Order Items
            </h4>
            <div className="space-y-2">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-sm py-2 border-b border-border last:border-0">
                  <div>
                    <p className="font-medium text-foreground">{item.product_name}</p>
                    <p className="text-xs text-muted-foreground font-mono">{item.product_sku}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatCurrency(item.price_at_purchase * item.quantity)}</p>
                    <p className="text-xs text-muted-foreground">{item.quantity} × {formatCurrency(item.price_at_purchase)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Total */}
          <div className="flex justify-between items-center">
            <span className="font-semibold text-foreground">Total Amount</span>
            <span className="text-xl font-bold text-primary">{formatCurrency(order.total_amount)}</span>
          </div>

          {order.notes && (
            <div className="rounded-lg bg-muted/30 p-3">
              <p className="text-xs font-medium text-muted-foreground mb-1">Notes</p>
              <p className="text-sm text-foreground">{order.notes}</p>
            </div>
          )}

          {/* Status Update */}
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-foreground">Update Status</p>
            <Select
              value={order.order_status}
              onValueChange={(v) => onStatusUpdate(order.id, v as OrderStatus)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(statusConfig).map(([key, val]) => (
                  <SelectItem key={key} value={key}>{val.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Download Invoice */}
          <Button variant="outline" className="w-full" onClick={handlePrint}>
            <Download className="h-4 w-4 mr-2" />
            Download Invoice
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
