'use client';

import { useState, useEffect, useCallback } from 'react';
import { Package, Plus, Trash2, Edit, Loader2, Save } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';

interface ProductVariant {
  id: string;
  size: string;
  price: number;
  mrp: number;
  stock: number;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  is_active: boolean;
  variants: ProductVariant[];
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Form Fields
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [sku, setSku] = useState('');
  const [description, setDescription] = useState('');
  const [price1L, setPrice1L] = useState('');
  const [mrp1L, setMrp1L] = useState('');
  const [stock1L, setStock1L] = useState('');

  const supabase = createClient();

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*, variants:product_variants(*)');

      if (!error && data) {
        setProducts(data as Product[]);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setIsLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !slug || !price1L || !mrp1L || !stock1L) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      // 1. Save product
      const { data: newProduct, error: pError } = await supabase
        .from('products')
        .insert({
          name,
          slug,
          sku: sku || null,
          description,
          is_active: true,
        })
        .select()
        .single();

      if (pError) {
        toast.error(pError.message);
        return;
      }

      // 2. Save default 1L variant
      const { error: vError } = await supabase.from('product_variants').insert({
        product_id: newProduct.id,
        size: '1L',
        price: parseFloat(price1L),
        mrp: parseFloat(mrp1L),
        stock: parseInt(stock1L),
        is_active: true,
      });

      if (!vError) {
        toast.success('Product created successfully!');
        setIsDialogOpen(false);
        fetchProducts();
        // Reset fields
        setName('');
        setSlug('');
        setSku('');
        setDescription('');
        setPrice1L('');
        setMrp1L('');
        setStock1L('');
      } else {
        toast.error(vError.message);
      }
    } catch {
      toast.error('Something went wrong');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (!error) {
        setProducts(products.filter((p) => p.id !== id));
        toast.success('Product deleted successfully!');
      }
    } catch {
      toast.error('Failed to delete product');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1 text-left">
          <h2 className="text-2xl font-serif text-[#1a3c2a] font-black">Manage Products</h2>
          <p className="text-gray-500 font-sans text-xs">Create, edit, delete, and manage inventory.</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger className="inline-flex items-center justify-center font-sans font-bold text-xs bg-[#1a3c2a] hover:bg-[#2d5016] text-white rounded-xl gap-1.5 h-10 px-4 cursor-pointer select-none">
            <Plus className="w-4 h-4" />
            Add Product
          </DialogTrigger>
          <DialogContent className="bg-white rounded-3xl p-6 md:p-8 max-w-lg border-none shadow-xl">
            <DialogHeader>
              <DialogTitle className="font-serif text-lg font-bold text-[#1a3c2a]">
                Create New Product
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSaveProduct} className="space-y-4 pt-4 font-sans text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Product Name *</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="slug">Slug (URL friendly) *</Label>
                  <Input id="slug" value={slug} onChange={(e) => setSlug(e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="sku">SKU (Stock keeping unit)</Label>
                  <Input id="sku" value={sku} onChange={(e) => setSku(e.target.value)} />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="desc">Short Description</Label>
                  <Input id="desc" value={description} onChange={(e) => setDescription(e.target.value)} />
                </div>

                {/* Default Variant Details */}
                <div className="space-y-1.5 sm:col-span-2 border-t border-gray-100 pt-3 mt-1">
                  <Label className="font-bold text-[#1a3c2a] uppercase tracking-wider text-[10px]">
                    Default Size (1L Pack) Settings
                  </Label>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="price">Offer Price (₹) *</Label>
                  <Input id="price" type="number" value={price1L} onChange={(e) => setPrice1L(e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="mrp">MRP (₹) *</Label>
                  <Input id="mrp" type="number" value={mrp1L} onChange={(e) => setMrp1L(e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="stock">Available Stock (qty) *</Label>
                  <Input id="stock" type="number" value={stock1L} onChange={(e) => setStock1L(e.target.value)} required />
                </div>
              </div>
              <Button type="submit" className="w-full bg-[#1a3c2a] hover:bg-[#2d5016] text-white h-11 rounded-xl font-bold mt-4 shadow">
                Save Product
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#1a3c2a]" />
        </div>
      ) : (
        <Card className="bg-white border-none rounded-3xl overflow-hidden shadow-sm">
          <Table className="font-sans text-xs">
            <TableHeader className="bg-gray-50 border-b border-gray-100">
              <TableRow>
                <TableHead className="font-bold text-[#1a3c2a]">Product</TableHead>
                <TableHead className="font-bold text-[#1a3c2a]">SKU</TableHead>
                <TableHead className="font-bold text-[#1a3c2a]">1L Price</TableHead>
                <TableHead className="font-bold text-[#1a3c2a]">1L Stock</TableHead>
                <TableHead className="font-bold text-[#1a3c2a]">Status</TableHead>
                <TableHead className="font-bold text-[#1a3c2a] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-100 text-gray-600">
              {products.map((p) => {
                const var1L = p.variants?.find((v) => v.size === '1L') || p.variants?.[0];
                return (
                  <TableRow key={p.id}>
                    <TableCell className="font-semibold text-gray-800">{p.name}</TableCell>
                    <TableCell>{p.sku || '-'}</TableCell>
                    <TableCell>₹{var1L?.price || '-'}</TableCell>
                    <TableCell>
                      {var1L?.stock !== undefined ? (
                        var1L.stock <= 5 ? (
                          <span className="text-red-500 font-extrabold">{var1L.stock} Low!</span>
                        ) : (
                          var1L.stock
                        )
                      ) : (
                        '-'
                      )}
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        p.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {p.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-[#1a3c2a]">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteProduct(p.id)}
                        className="h-8 w-8 text-gray-400 hover:text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
