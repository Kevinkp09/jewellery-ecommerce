'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { Plus, Pencil, Trash2, Download, Eye, EyeOff, ToggleLeft, ToggleRight } from 'lucide-react';
import { formatIndianDate } from '@/app/utils/helper';
import { CommonDialog } from '../dialog/dialog';

interface Category {
  _id: string;
  name: string;
  slug: string;
  status: 'active' | 'inactive';
  productCount: number;
  displayOrder: number;
  position: number;
  featured: boolean;
  parentId?: string;
  // Optional fields used in the details view
  banner?: string;
  displayOnHomepage?: boolean;
  commissionRate?: number;
  createdAt?: string;
  updatedAt?: string;
  description?: string;
  shortDescription?: string;
}

export function CategoryList() {
  const router = useRouter();
  const { toast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [featuredFilter, setFeaturedFilter] = useState('all');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [detailsData, setDetailsData] = useState<Category | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  console.log(detailsData);

  useEffect(() => {
    fetchCategories();
  }, [searchTerm, statusFilter, featuredFilter]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (featuredFilter !== 'all') params.append('featured', featuredFilter);

      const response = await fetch(`/api/admin/categories?${params}`);
      if (response.ok) {
        const data = await response.json();
        setCategories(Array.isArray(data.categories) ? data.categories : []);
      } else {
        setCategories([]);
      }
    } catch (error) {
      console.error('[v0] Failed to fetch categories:', error);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      const response = await fetch(`/api/admin/categories/${deleteId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast({
          title: 'Success',
          description: 'Category deleted successfully',
        });
        fetchCategories();
      } else {
        toast({
          title: 'Error',
          description: 'Failed to delete category',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'An error occurred while deleting the category',
        variant: 'destructive',
      });
    } finally {
      setDeleteId(null);
    }
  };

  const getCategoryDetails = async (id: string): Promise<void> => {
    try {
      setLoadingDetails(true);

      const response = await fetch(`/api/admin/categories/${id}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch category details');
      }

      const data: Category = await response.json(); // typed
      setDetailsData(data);
    } catch (error) {
      console.error('Get Category Error:', error);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleView = (id: string) => {
    setDetailsId(id);
    getCategoryDetails(id);
  };

  const handleToggleStatus = async (categoryId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    try {
      const response = await fetch(`/api/admin/categories/${categoryId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        toast({
          title: 'Success',
          description: `Category ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`,
        });
        fetchCategories();
      } else {
        toast({
          title: 'Error',
          description: 'Failed to update category status',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'An error occurred',
        variant: 'destructive',
      });
    }
  };

  const handleExport = () => {
    const csvContent = [
      ['Name', 'Slug', 'Status', 'Products', 'Featured', 'Display Order'],
      ...categories.map(cat => [cat.name, cat.slug, cat.status, cat.productCount || 0, cat.featured ? 'Yes' : 'No', cat.displayOrder]),
    ]
      .map(row => row.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `categories-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <h1 className='text-3xl font-bold'>Categories</h1>
        <div className='flex gap-2'>
          <Button variant='outline' onClick={handleExport} className='gap-2'>
            <Download className='h-4 w-4' />
            Export
          </Button>
          <Button onClick={() => router.push('/admin/categories/add')} className='gap-2 bg-[#22c55e] '>
            <Plus className='h-4 w-4' />
            Add Category
          </Button>
        </div>
      </div>

      {/* Filters */}
      {/* <Card className='p-6 shadow-md border border-gray-200'>
   
      </Card> */}

      {/* Table */}
      <Card className='shadow-md border border-gray-200 overflow-hidden'>
        <div className='flex flex-row gap-2 flex-wrap px-5'>
          <Input
            placeholder='Search categories...'
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className='border-gray-300 focus:ring-green-500 max-w-[300px]'
          />

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className='border-gray-300'>
              <SelectValue placeholder='Filter by status' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>All Status</SelectItem>
              <SelectItem value='active'>Active</SelectItem>
              <SelectItem value='inactive'>Inactive</SelectItem>
            </SelectContent>
          </Select>

          <Select value={featuredFilter} onValueChange={setFeaturedFilter}>
            <SelectTrigger className='border-gray-300'>
              <SelectValue placeholder='Filter by featured' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>All Categories</SelectItem>
              <SelectItem value='true'>Featured Only</SelectItem>
              <SelectItem value='false'>Non-Featured</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {loading ? (
          <div className='text-center py-12'>Loading categories...</div>
        ) : categories.length === 0 ? (
          <div className='text-center py-12 text-muted-foreground'>No categories found</div>
        ) : (
          <div className='overflow-x-auto px-5'>
            <Table>
              <TableHeader>
                <TableRow className='bg-gray-50 border-b border-gray-200 hover:bg-gray-50'>
                  <TableHead className='font-semibold text-gray-700 py-4'>Name</TableHead>
                  <TableHead className='font-semibold text-gray-700 py-4'>Slug</TableHead>
                  <TableHead className='font-semibold text-gray-700 py-4'>Position</TableHead>
                  <TableHead className='font-semibold text-gray-700 py-4'>Status</TableHead>
                  {/* <TableHead className="font-semibold text-gray-700 py-4">Products</TableHead>
                  <TableHead className="font-semibold text-gray-700 py-4">Featured</TableHead>
                  <TableHead className="font-semibold text-gray-700 py-4">Order</TableHead> */}
                  <TableHead className='font-semibold text-gray-700 py-4 text-right'>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.map(category => (
                  <TableRow key={category._id} className='border-b border-gray-200 hover:bg-green-50 transition-colors duration-150'>
                    <TableCell className='font-semibold text-gray-900 py-4'>{category.name}</TableCell>
                    <TableCell className='text-sm text-gray-600 py-4'>{category.slug}</TableCell>
                    <TableCell className='font-medium text-gray-900 py-4'>{category.position}</TableCell>
                    <TableCell className='py-4'>
                      <Badge
                        variant={category.status === 'active' ? 'default' : 'secondary'}
                        className={category.status === 'active' ? 'bg-green-100 text-green-800 border border-green-300' : ''}>
                        {category.status}
                      </Badge>
                    </TableCell>
                    {/* <TableCell className="text-gray-900 font-medium py-4">{category.productCount || 0}</TableCell>
                      <TableCell className="py-4">
                        {category.featured ? (
                          <Badge className="bg-blue-100 text-blue-800 border border-blue-300">Featured</Badge>
                        ) : (
                          <span className="text-gray-400 text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-gray-900 py-4">{category.displayOrder}</TableCell> */}
                    <TableCell className='py-4'>
                      <div className='flex justify-end gap-6'>
                        <button
                          onClick={() => handleView(category._id)}
                          title='View category'
                          className='text-gray-600 hover:text-gray-900 cursor-pointer hover:bg-gray-100'>
                          <Eye className='h-5 w-5' />
                        </button>
                        <button
                          onClick={() => handleToggleStatus(category._id, category.status)}
                          title={category.status === 'active' ? 'Block' : 'Activate'}
                          className={`${
                            category.status === 'active'
                              ? 'text-green-600 hover:text-green-700 hover:bg-green-50'
                              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                          }`}>
                          {category.status === 'active' ? <ToggleRight className='h-6 w-8' /> : <ToggleLeft className='h-6 w-8' />}
                        </button>
                        <button
                          onClick={() => router.push(`/admin/categories/edit/${category._id}`)}
                          title='Edit category'
                          className='text-gray-600 hover:text-gray-900 hover:bg-gray-100 cursor-pointer'>
                          <Pencil className='h-5 w-5' />
                        </button>
                        <button
                          onClick={() => setDeleteId(category._id)}
                          className='text-red-500 hover:text-red-700 hover:bg-red-50'
                          title='Delete category'>
                          <Trash2 className='h-5 w-5' />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone. This will permanently delete the category.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className='bg-destructive'>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <CommonDialog
        open={!!detailsId}
        onOpenChange={open => {
          if (!open) setDetailsId(null);
          setDetailsData(null);
        }}
        title='Category Details'
        description={detailsData?._id}
        cancelText='Close'
        loading={loadingDetails}>
        {detailsData && (
          <div className='mt-1 space-y-6 text-sm text-gray-700'>
            {/* Image */}
            {detailsData.banner && (
              <div className='flex flex-col'>
                <strong>Image:</strong>
                <img src={detailsData.banner} alt='Category Banner' className='mt-2 w-32 h-32 object-cover rounded-lg border shadow-sm' />
              </div>
            )}

            {/* Grid Details */}
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
              <div>
                <strong>Name:</strong>
                <p>{detailsData.name}</p>
              </div>

              <div>
                <strong>Slug:</strong>
                <p>{detailsData.slug}</p>
              </div>

              <div>
                <strong>Status:</strong>
                <p>{detailsData.status}</p>
              </div>

              <div>
                <strong>Featured:</strong>
                <p>{detailsData.featured ? 'Yes' : 'No'}</p>
              </div>

              <div>
                <strong>Homepage Display:</strong>
                <p>{detailsData.displayOnHomepage ? 'Yes' : 'No'}</p>
              </div>

              <div>
                <strong>Commission Rate:</strong>
                <p>{detailsData.commissionRate}%</p>
              </div>

              <div>
                <strong>Created:</strong>
                <p>{formatIndianDate(detailsData.createdAt ?? '')}</p>
              </div>
            </div>
            <div>
              <strong>Description:</strong>
              <p className='mt-1 whitespace-pre-line leading-relaxed text-gray-800'>{detailsData.description}</p>
            </div>
            <div>
              <strong>Short Description:</strong>
              <p className='mt-1 whitespace-pre-line leading-relaxed text-gray-800'>{detailsData.shortDescription}</p>
            </div>
          </div>
        )}
      </CommonDialog>
    </div>
  );
}
