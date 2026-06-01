import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Edit, Trash2, Users, Mail, Phone, MapPin, ShoppingBag, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { customerService } from '@/services/customerService';
import { Customer } from '@/types';
import { formatCurrency, formatDate, getErrorMessage } from '@/lib/utils';
import { toast } from '@/hooks/useToast';
import { useAuth } from '@/contexts/AuthContext';
import { CustomerModal } from '@/components/customers/CustomerModal';

const AVATAR_GRADIENTS = [
  'from-violet-500 to-indigo-600',
  'from-pink-500 to-rose-500',
  'from-amber-500 to-orange-500',
  'from-emerald-500 to-teal-500',
  'from-sky-500 to-cyan-500',
  'from-fuchsia-500 to-purple-600',
];

export function CustomersPage() {
  const { isAdmin } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await customerService.getAll({ page, page_size: 12, search: search || undefined });
      setCustomers(data.items);
      setTotal(data.total);
      setTotalPages(data.total_pages);
    } catch (error) {
      toast({ title: 'Error', description: getErrorMessage(error), variant: 'destructive' });
    } finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await customerService.delete(deleteId);
      toast({ title: 'Customer deleted', variant: 'success' });
      fetchCustomers();
    } catch (error) {
      toast({ title: 'Error', description: getErrorMessage(error), variant: 'destructive' });
    } finally { setDeleteId(null); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Customers</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            <span className="font-semibold text-foreground">{total}</span> registered customers
          </p>
        </div>
        <Button
          onClick={() => { setEditCustomer(null); setModalOpen(true); }}
          className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 border-0 shadow-md shadow-violet-200 dark:shadow-violet-900/30"
        >
          <Plus className="h-4 w-4 mr-2" />Add Customer
        </Button>
      </div>

      <Card className="border border-border/50 shadow-sm">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, email, or city..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="pl-9 h-10"
            />
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <CustomerCardSkeleton key={i} />)}
        </div>
      ) : customers.length === 0 ? (
        <EmptyState onAdd={() => setModalOpen(true)} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {customers.map((customer, i) => (
            <motion.div
              key={customer.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
            >
              <Card className="border border-border/50 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 group overflow-hidden">
                <CardContent className="p-0">
                  {/* Top gradient bar */}
                  <div className={`h-1.5 w-full bg-gradient-to-r ${AVATAR_GRADIENTS[i % AVATAR_GRADIENTS.length]}`} />

                  <div className="p-5">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${AVATAR_GRADIENTS[i % AVATAR_GRADIENTS.length]} text-white font-bold text-base shadow-md`}>
                          {customer.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-bold text-foreground text-sm leading-tight">{customer.name}</h3>
                          <p className="text-xs text-muted-foreground mt-0.5">Since {formatDate(customer.created_at)}</p>
                        </div>
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => { setEditCustomer(customer); setModalOpen(true); }}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted hover:bg-accent transition-colors"
                        >
                          <Edit className="h-3 w-3 text-muted-foreground" />
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => setDeleteId(customer.id)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30 transition-colors"
                          >
                            <Trash2 className="h-3 w-3 text-muted-foreground" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Contact info */}
                    <div className="space-y-1.5 mb-4">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Mail className="h-3 w-3 shrink-0 text-violet-400" />
                        <span className="truncate">{customer.email}</span>
                      </div>
                      {customer.phone && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Phone className="h-3 w-3 shrink-0 text-sky-400" />
                          <span>{customer.phone}</span>
                        </div>
                      )}
                      {customer.city && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3 shrink-0 text-pink-400" />
                          <span>{customer.city}</span>
                        </div>
                      )}
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-muted/50 px-3 py-2.5 text-center">
                        <div className="flex items-center justify-center gap-1 mb-0.5">
                          <ShoppingBag className="h-3 w-3 text-violet-500" />
                          <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">Orders</span>
                        </div>
                        <p className="text-lg font-bold text-foreground">{customer.total_orders}</p>
                      </div>
                      <div className="rounded-xl bg-muted/50 px-3 py-2.5 text-center">
                        <div className="flex items-center justify-center gap-1 mb-0.5">
                          <DollarSign className="h-3 w-3 text-emerald-500" />
                          <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">Spent</span>
                        </div>
                        <p className="text-lg font-bold text-foreground">{formatCurrency(customer.total_spent)}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>← Previous</Button>
          <span className="text-sm text-muted-foreground px-2">Page {page} of {totalPages}</span>
          <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next →</Button>
        </div>
      )}

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Customer?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently delete the customer and all associated data.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <CustomerModal
        open={modalOpen}
        customer={editCustomer}
        onClose={(refresh) => { setModalOpen(false); setEditCustomer(null); if (refresh) fetchCustomers(); }}
      />
    </div>
  );
}

function CustomerCardSkeleton() {
  return (
    <Card className="border border-border/50 shadow-sm overflow-hidden">
      <Skeleton className="h-1.5 w-full rounded-none" />
      <div className="p-5 space-y-4">
        <div className="flex items-center gap-3">
          <Skeleton className="h-11 w-11 rounded-2xl shrink-0" />
          <div className="space-y-1.5 flex-1"><Skeleton className="h-4 w-32" /><Skeleton className="h-3 w-24" /></div>
        </div>
        <div className="space-y-2"><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-3/4" /></div>
        <div className="grid grid-cols-2 gap-2"><Skeleton className="h-14 rounded-xl" /><Skeleton className="h-14 rounded-xl" /></div>
      </div>
    </Card>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="rounded-3xl bg-gradient-to-br from-violet-50 to-indigo-50 dark:from-violet-950/30 dark:to-indigo-950/30 p-8 mb-5 shadow-inner">
        <Users className="h-12 w-12 text-violet-400" />
      </div>
      <h3 className="text-xl font-bold text-foreground mb-2">No customers yet</h3>
      <p className="text-muted-foreground text-sm mb-6 max-w-xs">Add your first customer to start managing relationships.</p>
      <Button onClick={onAdd} className="bg-gradient-to-r from-violet-600 to-indigo-600 border-0 shadow-md">
        <Plus className="h-4 w-4 mr-2" />Add First Customer
      </Button>
    </div>
  );
}
