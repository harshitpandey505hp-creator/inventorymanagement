import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { productService } from '@/services/productService';
import { Product } from '@/types';
import { toast } from '@/hooks/useToast';
import { getErrorMessage } from '@/lib/utils';
import { useState } from 'react';

const productSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  sku: z.string().min(1, 'SKU is required'),
  category: z.string().min(1, 'Category is required'),
  description: z.string().optional(),
  price: z.coerce.number().positive('Price must be positive'),
  stock_quantity: z.coerce.number().int().min(0, 'Stock cannot be negative'),
  reorder_level: z.coerce.number().int().min(0, 'Reorder level cannot be negative'),
  image_url: z.string().url('Must be a valid URL').optional().or(z.literal('')),
});

type ProductForm = z.infer<typeof productSchema>;

interface ProductModalProps {
  open: boolean;
  product: Product | null;
  onClose: (refresh?: boolean) => void;
}

export function ProductModal({ open, product, onClose }: ProductModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const isEdit = !!product;

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    defaultValues: { stock_quantity: 0, reorder_level: 10 },
  });

  useEffect(() => {
    if (product) {
      reset({
        name: product.name,
        sku: product.sku,
        category: product.category,
        description: product.description || '',
        price: product.price,
        stock_quantity: product.stock_quantity,
        reorder_level: product.reorder_level,
        image_url: product.image_url || '',
      });
    } else {
      reset({ stock_quantity: 0, reorder_level: 10 });
    }
  }, [product, reset]);

  const onSubmit = async (data: ProductForm) => {
    setIsLoading(true);
    try {
      const payload = { ...data, image_url: data.image_url || undefined };
      if (isEdit) {
        await productService.update(product.id, payload);
        toast({ title: 'Product updated', variant: 'success' });
      } else {
        await productService.create(payload);
        toast({ title: 'Product created', variant: 'success' });
      }
      onClose(true);
    } catch (error) {
      toast({ title: 'Error', description: getErrorMessage(error), variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Product' : 'Add New Product'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Name *</Label>
              <Input placeholder="Product name" {...register('name')} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>SKU *</Label>
              <Input placeholder="PROD-001" {...register('sku')} disabled={isEdit} />
              {errors.sku && <p className="text-xs text-destructive">{errors.sku.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Category *</Label>
              <Input placeholder="Electronics" {...register('category')} />
              {errors.category && <p className="text-xs text-destructive">{errors.category.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Price *</Label>
              <Input type="number" step="0.01" placeholder="0.00" {...register('price')} />
              {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Stock Quantity</Label>
              <Input type="number" placeholder="0" {...register('stock_quantity')} />
              {errors.stock_quantity && <p className="text-xs text-destructive">{errors.stock_quantity.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Reorder Level</Label>
              <Input type="number" placeholder="10" {...register('reorder_level')} />
              {errors.reorder_level && <p className="text-xs text-destructive">{errors.reorder_level.message}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea placeholder="Product description..." rows={3} {...register('description')} />
          </div>

          <div className="space-y-1.5">
            <Label>Image URL</Label>
            <Input placeholder="https://example.com/image.jpg" {...register('image_url')} />
            {errors.image_url && <p className="text-xs text-destructive">{errors.image_url.message}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onClose()}>Cancel</Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEdit ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
