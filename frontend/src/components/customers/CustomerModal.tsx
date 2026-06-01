import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { customerService } from '@/services/customerService';
import { Customer } from '@/types';
import { toast } from '@/hooks/useToast';
import { getErrorMessage } from '@/lib/utils';

const customerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
});

type CustomerForm = z.infer<typeof customerSchema>;

interface CustomerModalProps {
  open: boolean;
  customer: Customer | null;
  onClose: (refresh?: boolean) => void;
}

export function CustomerModal({ open, customer, onClose }: CustomerModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const isEdit = !!customer;

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CustomerForm>({
    resolver: zodResolver(customerSchema),
  });

  useEffect(() => {
    if (customer) {
      reset({ name: customer.name, email: customer.email, phone: customer.phone || '', address: customer.address || '', city: customer.city || '' });
    } else {
      reset({ name: '', email: '', phone: '', address: '', city: '' });
    }
  }, [customer, reset]);

  const onSubmit = async (data: CustomerForm) => {
    setIsLoading(true);
    try {
      if (isEdit) {
        await customerService.update(customer.id, data);
        toast({ title: 'Customer updated', variant: 'success' });
      } else {
        await customerService.create(data);
        toast({ title: 'Customer created', variant: 'success' });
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
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Customer' : 'Add New Customer'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Full Name *</Label>
            <Input placeholder="John Doe" {...register('name')} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label>Email *</Label>
            <Input type="email" placeholder="john@example.com" {...register('email')} />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input placeholder="+1-555-0100" {...register('phone')} />
            </div>
            <div className="space-y-1.5">
              <Label>City</Label>
              <Input placeholder="New York" {...register('city')} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Address</Label>
            <Input placeholder="123 Main St" {...register('address')} />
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
