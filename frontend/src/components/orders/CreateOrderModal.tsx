import { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { orderService } from '@/services/orderService';
import { customerService } from '@/services/customerService';
import { productService } from '@/services/productService';
import { Customer, Product } from '@/types';
import { toast } from '@/hooks/useToast';
import { getErrorMessage, formatCurrency } from '@/lib/utils';

const orderSchema = z.object({
  customer_id: z.coerce.number().positive('Select a customer'),
  notes: z.string().optional(),
  items: z.array(z.object({
    product_id: z.coerce.number().positive('Select a product'),
    quantity: z.coerce.number().int().positive('Quantity must be positive'),
  })).min(1, 'Add at least one item'),
});

type OrderForm = z.infer<typeof orderSchema>;

interface CreateOrderModalProps {
  open: boolean;
  onClose: (refresh?: boolean) => void;
}

export function CreateOrderModal({ open, onClose }: CreateOrderModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const { register, handleSubmit, control, setValue, watch, reset, formState: { errors } } = useForm<OrderForm>({
    resolver: zodResolver(orderSchema),
    defaultValues: { items: [{ product_id: 0, quantity: 1 }] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });
  const watchedItems = watch('items');

  useEffect(() => {
    if (open) {
      customerService.getAll({ page_size: 100 }).then((d) => setCustomers(d.items)).catch(() => {});
      productService.getAll({ page_size: 100 }).then((d) => setProducts(d.items)).catch(() => {});
    }
  }, [open]);

  const getProduct = (id: number) => products.find((p) => p.id === id);

  const calculateTotal = () => {
    return watchedItems.reduce((sum, item) => {
      const product = getProduct(item.product_id);
      return sum + (product ? product.price * (item.quantity || 0) : 0);
    }, 0);
  };

  const onSubmit = async (data: OrderForm) => {
    setIsLoading(true);
    try {
      await orderService.create(data);
      toast({ title: 'Order created successfully!', variant: 'success' });
      reset();
      onClose(true);
    } catch (error) {
      toast({ title: 'Failed to create order', description: getErrorMessage(error), variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Order</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Customer */}
          <div className="space-y-1.5">
            <Label>Customer *</Label>
            <Select onValueChange={(v) => setValue('customer_id', parseInt(v))}>
              <SelectTrigger>
                <SelectValue placeholder="Select a customer" />
              </SelectTrigger>
              <SelectContent>
                {customers.map((c) => (
                  <SelectItem key={c.id} value={c.id.toString()}>{c.name} — {c.email}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.customer_id && <p className="text-xs text-destructive">{errors.customer_id.message}</p>}
          </div>

          {/* Order Items */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Order Items *</Label>
              <Button type="button" variant="outline" size="sm" onClick={() => append({ product_id: 0, quantity: 1 })}>
                <Plus className="h-3 w-3 mr-1" />Add Item
              </Button>
            </div>

            {fields.map((field, index) => {
              const selectedProduct = getProduct(watchedItems[index]?.product_id);
              return (
                <div key={field.id} className="flex gap-2 items-start p-3 rounded-lg border border-border bg-muted/20">
                  <div className="flex-1 space-y-1">
                    <Select onValueChange={(v) => setValue(`items.${index}.product_id`, parseInt(v))}>
                      <SelectTrigger className="h-9">
                        <SelectValue placeholder="Select product" />
                      </SelectTrigger>
                      <SelectContent>
                        {products.map((p) => (
                          <SelectItem key={p.id} value={p.id.toString()}>
                            {p.name} — {formatCurrency(p.price)} ({p.stock_quantity} in stock)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {selectedProduct && (
                      <p className="text-xs text-muted-foreground">
                        {formatCurrency(selectedProduct.price)} × {watchedItems[index]?.quantity || 0} = {formatCurrency(selectedProduct.price * (watchedItems[index]?.quantity || 0))}
                      </p>
                    )}
                  </div>
                  <Input
                    type="number"
                    min="1"
                    className="w-20 h-9"
                    placeholder="Qty"
                    {...register(`items.${index}.quantity`)}
                  />
                  {fields.length > 1 && (
                    <Button type="button" variant="ghost" size="sm" className="h-9 w-9 p-0 text-destructive" onClick={() => remove(index)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              );
            })}
            {errors.items && <p className="text-xs text-destructive">{errors.items.message}</p>}
          </div>

          {/* Total */}
          <div className="flex justify-between items-center rounded-lg bg-primary/5 px-4 py-3">
            <span className="font-medium text-foreground">Estimated Total</span>
            <span className="text-xl font-bold text-primary">{formatCurrency(calculateTotal())}</span>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <Label>Notes (optional)</Label>
            <Textarea placeholder="Order notes..." rows={2} {...register('notes')} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onClose()}>Cancel</Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Order
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
