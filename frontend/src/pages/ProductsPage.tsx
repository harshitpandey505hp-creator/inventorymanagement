import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Edit, Trash2, AlertTriangle, Package, SlidersHorizontal, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { productService } from '@/services/productService';
import { Product, ProductQueryParams } from '@/types';
import { formatCurrency, getErrorMessage } from '@/lib/utils';
import { toast } from '@/hooks/useToast';
import { useAuth } from '@/contexts/AuthContext';
import { ProductModal } from '@/components/products/ProductModal';

export function ProductsPage() {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params: ProductQueryParams = {
        page, page_size: 12,
        search: search || undefined,
        category: category || undefined,
        low_stock_only: lowStockOnly,
      };
      const data = await productService.getAll(params);
      setProducts(data.items);
      setTotal(data.total);
      setTotalPages(data.total_pages);
    } catch (error) {
      toast({ title: 'Error', description: getErrorMessage(error), variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [page, search, category, lowStockOnly]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);
  useEffect(() => { productService.getCategories().then(setCategories).catch(() => {}); }, []);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await productService.delete(deleteId);
      toast({ title: 'Product deleted', variant: 'success' });
      fetchProducts();
    } catch (error) {
      toast({ title: 'Error', description: getErrorMessage(error), variant: 'destructive' });
    } finally { setDeleteId(null); }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Products</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            <span className="font-semibold text-foreground">{total}</span> products in catalog
          </p>
        </div>
        <Button
          onClick={() => { setEditProduct(null); setModalOpen(true); }}
          className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 border-0 shadow-md shadow-violet-200 dark:shadow-violet-900/30"
        >
          <Plus className="h-4 w-4 mr-2" />Add Product
        </Button>
      </div>

      {/* Filters */}
      <Card className="border border-border/50 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, SKU, or category..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="pl-9 h-10"
              />
            </div>
            <Select value={category} onValueChange={(v) => { setCategory(v === 'all' ? '' : v); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-48 h-10">
                <Tag className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button
              variant={lowStockOnly ? 'default' : 'outline'}
              onClick={() => { setLowStockOnly(!lowStockOnly); setPage(1); }}
              className={`gap-2 h-10 ${lowStockOnly ? 'bg-amber-500 hover:bg-amber-600 border-amber-500 text-white' : ''}`}
            >
              <AlertTriangle className="h-4 w-4" />
              Low Stock
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <ProductCardSkeleton key={i} />)}
        </div>
      ) : products.length === 0 ? (
        <EmptyState onAdd={() => setModalOpen(true)} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {products.map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04, duration: 0.3 }}
            >
              <ProductCard product={product} onEdit={(p) => { setEditProduct(p); setModalOpen(true); }} onDelete={(id) => setDeleteId(id)} isAdmin={isAdmin} />
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>← Previous</Button>
          <div className="flex items-center gap-1">
            {[...Array(Math.min(totalPages, 5))].map((_, i) => {
              const p = i + 1;
              return (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`h-8 w-8 rounded-lg text-sm font-medium transition-colors ${p === page ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-muted-foreground'}`}
                >
                  {p}
                </button>
              );
            })}
          </div>
          <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next →</Button>
        </div>
      )}

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone. The product will be permanently removed.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ProductModal open={modalOpen} product={editProduct} onClose={(refresh) => { setModalOpen(false); setEditProduct(null); if (refresh) fetchProducts(); }} />
    </div>
  );
}

function ProductCard({ product, onEdit, onDelete, isAdmin }: {
  product: Product; onEdit: (p: Product) => void; onDelete: (id: number) => void; isAdmin: boolean;
}) {
  return (
    <Card className="border border-border/50 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 group overflow-hidden">
      <CardContent className="p-0">
        {/* Image area */}
        <div className="relative aspect-[4/3] bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 overflow-hidden">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Package className="h-12 w-12 text-slate-300 dark:text-slate-600" />
            </div>
          )}
          {/* Stock badge overlay */}
          <div className="absolute top-2 right-2">
            <span className={`text-[10px] font-bold px-2 py-1 rounded-full shadow-sm ${
              product.stock_quantity === 0
                ? 'bg-red-500 text-white'
                : product.is_low_stock
                ? 'bg-amber-500 text-white'
                : 'bg-emerald-500 text-white'
            }`}>
              {product.stock_quantity === 0 ? 'Out' : `${product.stock_quantity} left`}
            </span>
          </div>
          {/* Hover actions */}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <button
              onClick={() => onEdit(product)}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-800 shadow-lg hover:bg-slate-100 transition-colors"
            >
              <Edit className="h-4 w-4" />
            </button>
            {isAdmin && (
              <button
                onClick={() => onDelete(product.id)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-500 text-white shadow-lg hover:bg-red-600 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="p-3.5">
          <div className="flex items-start justify-between gap-1 mb-1">
            <h3 className="font-semibold text-sm text-foreground leading-tight line-clamp-1">{product.name}</h3>
            {product.is_low_stock && <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />}
          </div>
          <p className="text-[11px] text-muted-foreground font-mono mb-2">{product.sku}</p>
          <div className="flex items-center justify-between">
            <Badge variant="secondary" className="text-[10px] px-2 py-0.5">{product.category}</Badge>
            <span className="font-bold text-base text-foreground">{formatCurrency(product.price)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ProductCardSkeleton() {
  return (
    <Card className="border border-border/50 shadow-sm overflow-hidden">
      <Skeleton className="aspect-[4/3] rounded-none" />
      <div className="p-3.5 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <div className="flex justify-between"><Skeleton className="h-5 w-20" /><Skeleton className="h-5 w-16" /></div>
      </div>
    </Card>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="rounded-3xl bg-gradient-to-br from-violet-50 to-indigo-50 dark:from-violet-950/30 dark:to-indigo-950/30 p-8 mb-5 shadow-inner">
        <Package className="h-12 w-12 text-violet-400" />
      </div>
      <h3 className="text-xl font-bold text-foreground mb-2">No products yet</h3>
      <p className="text-muted-foreground text-sm mb-6 max-w-xs">Start building your catalog by adding your first product.</p>
      <Button onClick={onAdd} className="bg-gradient-to-r from-violet-600 to-indigo-600 border-0 shadow-md">
        <Plus className="h-4 w-4 mr-2" />Add First Product
      </Button>
    </div>
  );
}
