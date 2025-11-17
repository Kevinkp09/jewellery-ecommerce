'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, X, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Product {
  _id?: string;
  name: string;
  sku: string;
  shortDescription: string;
  longDescription: string;
  category: string;
  subcategory: string;
  brand: string;
  tags: string[];
  regularPrice: number;
  sellingPrice: number;
  costPrice: number;
  taxRate: number;
  stock: number;
  lowStockThreshold: number;
  allowBackorders: boolean;
  barcode: string;
  weight: number;
  dimensions: string;
  shippingClass: string;
  processingTime: string;
  metaTitle: string;
  metaDescription: string;
  urlSlug: string;
  focusKeyword: string;
  mainImage: string;
  galleryImages: string[];
  productVideo: string;
  variants: Array<{
    id: string;
    type: string;
    options: Array<{
      name: string;
      sku: string;
      price: number;
      stock: number;
      image: string;
    }>;
  }>;
  relatedProducts: string[];
  status: string;
  visibility: string;
  featured: boolean;
  allowReviews: boolean;
  returnPolicyDays: number;
  warrantyPeriod: string;
  vendor: string;
  createdAt?: string; // Added for potential API response
  updatedAt?: string; // Added for potential API response
}

const INITIAL_PRODUCT: Product = {
  name: '',
  sku: '',
  shortDescription: '',
  longDescription: '',
  category: 'Electronics',
  subcategory: '',
  brand: '',
  tags: [],
  regularPrice: 0,
  sellingPrice: 0,
  costPrice: 0,
  taxRate: 18,
  stock: 0,
  lowStockThreshold: 10,
  allowBackorders: false,
  barcode: '',
  weight: 0,
  dimensions: '',
  shippingClass: 'Standard',
  processingTime: '1-2 days',
  metaTitle: '',
  metaDescription: '',
  urlSlug: '',
  focusKeyword: '',
  mainImage: '',
  galleryImages: [],
  productVideo: '',
  variants: [],
  relatedProducts: [],
  status: 'active',
  visibility: 'Public',
  featured: false,
  allowReviews: true,
  returnPolicyDays: 30,
  warrantyPeriod: '1 year',
  vendor: 'Main Store',
};

interface ProductFormPageProps {
  productId?: string;
}

export function ProductFormPage({ productId }: ProductFormPageProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [formData, setFormData] = useState<Product>({
    ...INITIAL_PRODUCT,
    tags: [],
    galleryImages: [],
    variants: [],
    relatedProducts: [],
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [fetchingProduct, setFetchingProduct] = useState(!!productId);
  const [vendors, setVendors] = useState<Array<{ _id: string; storeName: string }>>([]);
  const [categories, setCategories] = useState<Array<{ _id: string; name: string }>>([]);

  useEffect(() => {
    if (productId) {
      fetchProduct();
    }
    fetchVendors();
    fetchCategories();
  }, [productId]);

  const fetchVendors = async () => {
    try {
      const response = await fetch('/api/admin/vendors');
      const data = await response.json();
      const allVendors = Array.isArray(data.vendors) ? data.vendors : [];
      
      // Filter only approved vendors
      const approvedVendors = allVendors.filter((vendor: any) => vendor.status === 'approved');
      
      setVendors(approvedVendors);
    } catch (error) {
      console.error('[v0] Failed to fetch vendors:', error);
      setVendors([]);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/admin/categories');
      const data = await response.json();
      const allCategories = Array.isArray(data) ? data : Array.isArray(data.categories) ? data.categories : [];
      
      // Filter only active categories
      const activeCategories = allCategories.filter((cat: any) => cat.status === 'active');
      
      setCategories(activeCategories);
    } catch (error) {
      console.error('[v0] Failed to fetch categories:', error);
      setCategories([]);
    }
  };

  const fetchProduct = async () => {
    try {
      console.log('[v0] Fetching product with ID:', productId);
      const response = await fetch(`/api/admin/products/${productId}`);

      if (response.ok) {
        const data = await response.json();
        console.log('[v0] Fetched product data:', data);

        const safeData = {
          ...INITIAL_PRODUCT,
          ...data,
          tags: Array.isArray(data.tags) ? data.tags : [],
          galleryImages: Array.isArray(data.galleryImages) ? data.galleryImages : [],
          variants: Array.isArray(data.variants)
            ? data.variants.map((v: any) => ({
                ...v,
                id: v.id || v._id || Date.now().toString() + Math.random(),
                options: Array.isArray(v.options) ? v.options : [],
              }))
            : [],
          relatedProducts: Array.isArray(data.relatedProducts) ? data.relatedProducts : [],
        };

        console.log('[v0] Safe product data:', safeData);
        setFormData(safeData);
        console.log('[v0] Form data set successfully');
      } else {
        const errorData = await response.json();
        console.error('[v0] Failed to fetch product:', errorData);
        toast({
          title: 'Error',
          description: 'Failed to load product',
          variant: 'destructive',
        });
        router.push('/admin/products');
      }
    } catch (error) {
      console.error('[v0] Failed to fetch product:', error);
      toast({
        title: 'Error',
        description: 'Failed to load product',
        variant: 'destructive',
      });
      router.push('/admin/products');
    } finally {
      setFetchingProduct(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name?.trim()) newErrors.name = 'Product name is required';
    if (!formData.sku?.trim()) newErrors.sku = 'SKU is required';
    if (!formData.shortDescription?.trim()) newErrors.shortDescription = 'Short description is required';
    if (!formData.longDescription?.trim()) newErrors.longDescription = 'Long description is required';
    if (formData.regularPrice <= 0) newErrors.regularPrice = 'Regular price must be greater than 0';
    if (formData.sellingPrice <= 0) newErrors.sellingPrice = 'Selling price must be greater than 0';
    if (formData.sellingPrice > formData.regularPrice) newErrors.sellingPrice = 'Selling price cannot exceed regular price';
    if (formData.stock < 0) newErrors.stock = 'Stock cannot be negative';
    if (!formData.urlSlug?.trim()) newErrors.urlSlug = 'URL slug is required';
    if (!formData.metaTitle?.trim()) newErrors.metaTitle = 'Meta title is required';
    if (!formData.metaDescription?.trim()) newErrors.metaDescription = 'Meta description is required';
    if (!formData.mainImage?.trim()) newErrors.mainImage = 'Main image is required';
    if (!formData.category?.trim()) newErrors.category = 'Category is required';
    if (!formData.vendor?.trim()) newErrors.vendor = 'Vendor is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast({
        title: 'Validation Error',
        description: 'Please fix all required fields before submitting',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);

    try {
      const method = productId ? 'PUT' : 'POST';
      const url = productId ? `/api/admin/products/${productId}` : '/api/admin/products';

      const { _id, createdAt, updatedAt, ...cleanData } = formData as any;

      console.log('[v0] Submitting product data:', cleanData);

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cleanData),
      });

      const responseData = await response.json();

      if (response.ok) {
        toast({
          title: 'Success',
          description: productId ? 'Product updated successfully' : 'Product created successfully',
          variant: 'default',
        });
        router.push('/admin/products');
      } else {
        toast({
          title: 'Error',
          description: responseData.error || `Failed to save product`,
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Network error: ' + (error instanceof Error ? error.message : 'Unknown error'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof Product, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const addTag = (tag: string) => {
    const currentTags = Array.isArray(formData.tags) ? formData.tags : [];
    if (tag && !currentTags.includes(tag)) {
      handleChange('tags', [...currentTags, tag]);
    }
  };

  const removeTag = (tag: string) => {
    const currentTags = Array.isArray(formData.tags) ? formData.tags : [];
    handleChange(
      'tags',
      currentTags.filter(t => t !== tag)
    );
  };

  const autoGenerateSlug = () => {
    const slug = formData.name
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    handleChange('urlSlug', slug);
  };

  if (fetchingProduct) {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <p className='text-lg'>Loading product...</p>
      </div>
    );
  }

  return (
    <div className='space-y-6 w-full mx-auto'>
      <div className='flex flex-row gap-4 items-center px-2'>
        <Button variant='ghost' size='icon' onClick={() => router.push('/admin/products')}>
          <ArrowLeft className='h-5 w-5' />
        </Button>
        <div>
          <h1 className='text-3xl font-bold text-slate-900 dark:text-white'>{productId ? 'Edit Product' : 'Add New Product'}</h1>
          <p className='text-slate-600 dark:text-slate-400 mt-2'>Fill in all required fields marked with *</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className='py-0 space-y-8'>
        {/* Basic Information Section */}

        <Card className='bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'>
          <div className='space-y-4 px-6'>
            <h3 className='text-xl font-semibold text-slate-700 dark:text-white pb-0'>Basic Information</h3>

            <div>
              <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>
                Product Name <span className='text-red-500'>*</span>
              </label>
              <Input
                value={formData.name}
                onChange={e => handleChange('name', e.target.value)}
                placeholder='Enter product name'
                className='bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600'
              />
              {errors.name && <span className='text-red-500 text-xs mt-1'>{errors.name}</span>}
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <div>
                <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>
                  SKU <span className='text-red-500'>*</span>
                </label>
                <Input
                  value={formData.sku}
                  onChange={e => handleChange('sku', e.target.value)}
                  placeholder='Auto-generate or enter SKU'
                  className='bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600'
                />
                {errors.sku && <span className='text-red-500 text-xs mt-1'>{errors.sku}</span>}
              </div>
              <div>
                <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>Brand</label>
                <Input
                  value={formData.brand}
                  onChange={e => handleChange('brand', e.target.value)}
                  placeholder='Product brand'
                  className='bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600'
                />
              </div>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-1 gap-4'>
              <div>
                <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>
                  Category <span className='text-red-500'>*</span>
                </label>
                <select
                  value={formData.category}
                  onChange={e => handleChange('category', e.target.value)}
                  className='w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white'>
                  <option value=''>Select Category</option>
                  {(categories || []).map(cat => (
                    <option key={cat._id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {errors.category && <span className='text-red-500 text-xs mt-1'>{errors.category}</span>}
              </div>
              {/* <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Sub-category
                </label>
                <Input
                  value={formData.subcategory}
                  onChange={(e) => handleChange('subcategory', e.target.value)}
                  placeholder="Sub-category"
                  className="bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600"
                />
              </div> */}
            </div>

            <div>
              <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>
                Short Description <span className='text-red-500'>*</span>
              </label>
              <textarea
                value={formData.shortDescription}
                onChange={e => handleChange('shortDescription', e.target.value)}
                placeholder='Brief product description'
                className='w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white'
                rows={2}
              />
              {errors.shortDescription && <span className='text-red-500 text-xs mt-1'>{errors.shortDescription}</span>}
            </div>

            <div>
              <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>
                Long Description <span className='text-red-500'>*</span>
              </label>
              <textarea
                value={formData.longDescription}
                onChange={e => handleChange('longDescription', e.target.value)}
                placeholder='Detailed product description'
                className='w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white'
                rows={4}
              />
              {errors.longDescription && <span className='text-red-500 text-xs mt-1'>{errors.longDescription}</span>}
            </div>

            <div>
              <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>Tags (Multi-select)</label>
              <div className='flex gap-2 mb-2'>
                <Input
                  id='tagInput'
                  placeholder='Enter tag and press Add'
                  className='bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600'
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const input = e.currentTarget;
                      addTag(input.value);
                      input.value = '';
                    }
                  }}
                />
                <Button
                  type='button'
                  onClick={() => {
                    const input = document.getElementById('tagInput') as HTMLInputElement;
                    if (input) {
                      addTag(input.value);
                      input.value = '';
                    }
                  }}
                  className='bg-green-600 hover:bg-green-700 text-white'>
                  <Plus className='w-4 h-4' />
                </Button>
              </div>
              <div className='flex flex-wrap gap-2'>
                {(formData.tags || []).map(tag => (
                  <span
                    key={tag}
                    className='inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-sm'>
                    {tag}
                    <button type='button' onClick={() => removeTag(tag)} className='hover:text-green-900 dark:hover:text-green-100'>
                      <X className='w-4 h-4' />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Card>
        {/* Pricing & Tax Section */}
        <Card className='bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'>
          <div className='space-y-4 px-6'>
            <h3 className='text-xl font-semibold text-slate-900 dark:text-white'>Pricing & Tax</h3>

            <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
              <div>
                <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>
                  Regular Price (MRP) <span className='text-red-500'>*</span>
                </label>
                <Input
                  type='number'
                  value={formData.regularPrice}
                  onChange={e => handleChange('regularPrice', parseFloat(e.target.value) || 0)}
                  placeholder='0.00'
                  className='bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600'
                />
                {errors.regularPrice && <span className='text-red-500 text-xs mt-1'>{errors.regularPrice}</span>}
              </div>
              <div>
                <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>
                  Selling Price <span className='text-red-500'>*</span>
                </label>
                <Input
                  type='number'
                  value={formData.sellingPrice}
                  onChange={e => handleChange('sellingPrice', parseFloat(e.target.value) || 0)}
                  placeholder='0.00'
                  className='bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600'
                />
                {errors.sellingPrice && <span className='text-red-500 text-xs mt-1'>{errors.sellingPrice}</span>}
              </div>
              <div>
                <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>Cost Price</label>
                <Input
                  type='number'
                  value={formData.costPrice}
                  onChange={e => handleChange('costPrice', parseFloat(e.target.value) || 0)}
                  placeholder='0.00'
                  className='bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600'
                />
              </div>
            </div>

            <div>
              <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>Tax/GST Rate (%)</label>
              <select
                value={formData.taxRate}
                onChange={e => handleChange('taxRate', parseFloat(e.target.value))}
                className='w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white'>
                <option value={5}>5%</option>
                <option value={12}>12%</option>
                <option value={18}>18%</option>
                <option value={28}>28%</option>
              </select>
            </div>

            <div className='p-4 rounded-lg bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-700'>
              <p className='text-sm text-slate-600 dark:text-slate-400'>
                Discount:{' '}
                <span className='font-semibold text-slate-900 dark:text-white'>
                  {formData.regularPrice > 0
                    ? (((formData.regularPrice - formData.sellingPrice) / formData.regularPrice) * 100).toFixed(1)
                    : 0}
                  %
                </span>
              </p>
            </div>
          </div>
        </Card>

        {/* Inventory Section */}
        <Card className='bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'>
          <div className='space-y-4 px-6'>
            <h3 className='text-xl font-semibold text-slate-900 dark:text-white'>Inventory</h3>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              {/* Stock Quantity */}
              <div>
                <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>
                  Stock Quantity <span className='text-red-500'>*</span>
                </label>
                <Input
                  type='number'
                  value={formData.stock}
                  onChange={e => handleChange('stock', parseInt(e.target.value) || 0)}
                  placeholder='0'
                  className='bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600'
                />
                {errors.stock && <span className='text-red-500 text-xs mt-1'>{errors.stock}</span>}
              </div>

              {/* Low Stock Threshold */}
              <div>
                <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>Low Stock Threshold</label>
                <Input
                  type='number'
                  value={formData.lowStockThreshold}
                  onChange={e => handleChange('lowStockThreshold', parseInt(e.target.value) || 0)}
                  placeholder='10'
                  className='bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600'
                />
              </div>
            </div>

            <div className='flex items-center gap-2'>
              <input
                type='checkbox'
                id='backorders'
                checked={formData.allowBackorders}
                onChange={e => handleChange('allowBackorders', e.target.checked)}
                className='w-4 h-4 rounded border-slate-300 dark:border-slate-600'
              />
              <label htmlFor='backorders' className='text-sm font-medium text-slate-700 dark:text-slate-300'>
                Allow Backorders
              </label>
            </div>

            <div>
              <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>Barcode/UPC</label>
              <Input
                value={formData.barcode}
                onChange={e => handleChange('barcode', e.target.value)}
                placeholder='Enter barcode or UPC'
                className='bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600'
              />
            </div>
          </div>
        </Card>

        {/* Images Section */}
        <Card className='bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'>
          <div className='space-y-4 px-6'>
            <h3 className='text-xl font-semibold text-slate-900 dark:text-white'>Images & Media</h3>

            <div>
              <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>
                Main Image <span className='text-red-500'>*</span>
              </label>
              <div className='border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg p-6 text-center'>
                <Input
                  type='file'
                  accept='image/*'
                  onChange={e => {
                    if (e.target.files?.[0]) {
                      const reader = new FileReader();
                      reader.onload = event => {
                        handleChange('mainImage', event.target?.result as string);
                      };
                      reader.readAsDataURL(e.target.files[0]);
                    }
                  }}
                  className='hidden'
                  id='mainImage'
                />
                <label htmlFor='mainImage' className='cursor-pointer'>
                  <p className='text-sm text-slate-600 dark:text-slate-400'>Click to upload or drag and drop</p>
                  <p className='text-xs text-slate-500 dark:text-slate-500'>Recommended: 800×800px, JPG/PNG</p>
                </label>
                {formData.mainImage && (
                  <div className='mt-4'>
                    <img src={formData.mainImage || '/placeholder.svg'} alt='Main' className='h-32 mx-auto rounded' />
                  </div>
                )}
              </div>
              {errors.mainImage && <span className='text-red-500 text-xs mt-1'>{errors.mainImage}</span>}
            </div>

            <div>
              <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>Gallery Images</label>
              <Input
                type='file'
                accept='image/*'
                multiple
                onChange={e => {
                  if (e.target.files) {
                    const newImages: string[] = [];
                    Array.from(e.target.files).forEach(file => {
                      const reader = new FileReader();
                      reader.onload = event => {
                        newImages.push(event.target?.result as string);
                        if (newImages.length === e.target.files?.length) {
                          handleChange('galleryImages', [...formData.galleryImages, ...newImages]);
                        }
                      };
                      reader.readAsDataURL(file);
                    });
                  }
                }}
                className='bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600'
              />
              <div className='grid grid-cols-3 gap-2 mt-4'>
                {(formData.galleryImages || []).map((img, idx) => (
                  <div key={`gallery-${idx}`} className='relative'>
                    <img src={img || '/placeholder.svg'} alt={`Gallery ${idx}`} className='h-24 w-full object-cover rounded' />
                    <button
                      type='button'
                      onClick={() => {
                        const currentImages = Array.isArray(formData.galleryImages) ? formData.galleryImages : [];
                        handleChange(
                          'galleryImages',
                          currentImages.filter((_, i) => i !== idx)
                        );
                      }}
                      className='absolute top-1 right-1 bg-red-600 text-white p-1 rounded'>
                      <X className='w-3 h-3' />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>Product Video URL</label>
              <Input
                value={formData.productVideo}
                onChange={e => handleChange('productVideo', e.target.value)}
                placeholder='https://youtube.com/watch?v=...'
                className='bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600'
              />
            </div>
          </div>
        </Card>

        {/* Variants Section */}
        <Card className='bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'>
          <div className='space-y-4 px-6'>
            <h3 className='text-xl font-semibold text-slate-900 dark:text-white'>Product Variants</h3>
            <p className='text-sm text-slate-600 dark:text-slate-400'>Add product variants like different sizes or colors</p>
            <Button
              type='button'
              onClick={() => {
                const newVariant = {
                  id: Date.now().toString(),
                  type: 'Color',
                  options: [],
                };
                const currentVariants = Array.isArray(formData.variants) ? formData.variants : [];
                handleChange('variants', [...currentVariants, newVariant]);
              }}
              className='bg-green-600 hover:bg-green-700 text-white'>
              <Plus className='w-4 h-4 mr-2' />
              Add Variant Type
            </Button>

            {(formData.variants || []).map((variant, variantIdx) => (
              <div key={variant.id} className='p-4 border border-slate-200 dark:border-slate-700 rounded-lg'>
                <div className='flex items-center justify-between mb-4'>
                  <input
                    type='text'
                    value={variant.type}
                    onChange={e => {
                      const currentVariants = Array.isArray(formData.variants) ? formData.variants : [];
                      const newVariants = [...currentVariants];
                      newVariants[variantIdx].type = e.target.value;
                      handleChange('variants', newVariants);
                    }}
                    placeholder='e.g., Color, Size'
                    className='px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-700'
                  />
                  <button
                    type='button'
                    onClick={() => {
                      const currentVariants = Array.isArray(formData.variants) ? formData.variants : [];
                      handleChange(
                        'variants',
                        currentVariants.filter((_, i) => i !== variantIdx)
                      );
                    }}
                    className='text-red-600 hover:text-red-700'>
                    <X className='w-4 h-4' />
                  </button>
                </div>

                <div className='space-y-2'>
                  <p className='text-sm font-medium text-slate-700 dark:text-slate-300'>Options</p>
                  {(variant.options || []).map((option, optionIdx) => (
                    <div key={`option-${variantIdx}-${optionIdx}`} className='grid grid-cols-4 gap-4 items-center'>
                      <Input
                        value={option.name}
                        onChange={e => {
                          const currentVariants = Array.isArray(formData.variants) ? formData.variants : [];
                          const newVariants = [...currentVariants];
                          newVariants[variantIdx].options[optionIdx].name = e.target.value;
                          handleChange('variants', newVariants);
                        }}
                        placeholder='Option Name'
                        className='col-span-1'
                      />
                      <Input
                        value={option.sku}
                        onChange={e => {
                          const currentVariants = Array.isArray(formData.variants) ? formData.variants : [];
                          const newVariants = [...currentVariants];
                          newVariants[variantIdx].options[optionIdx].sku = e.target.value;
                          handleChange('variants', newVariants);
                        }}
                        placeholder='SKU'
                        className='col-span-1'
                      />
                      <Input
                        type='number'
                        value={option.price}
                        onChange={e => {
                          const currentVariants = Array.isArray(formData.variants) ? formData.variants : [];
                          const newVariants = [...currentVariants];
                          newVariants[variantIdx].options[optionIdx].price = parseFloat(e.target.value) || 0;
                          handleChange('variants', newVariants);
                        }}
                        placeholder='Price'
                        className='col-span-1'
                      />
                      <div className='flex items-center gap-2'>
                        <Input
                          type='number'
                          value={option.stock}
                          onChange={e => {
                            const currentVariants = Array.isArray(formData.variants) ? formData.variants : [];
                            const newVariants = [...currentVariants];
                            newVariants[variantIdx].options[optionIdx].stock = parseInt(e.target.value) || 0;
                            handleChange('variants', newVariants);
                          }}
                          placeholder='Stock'
                          className='w-16'
                        />
                        <button
                          type='button'
                          onClick={() => {
                            const currentVariants = Array.isArray(formData.variants) ? formData.variants : [];
                            const newVariants = [...currentVariants];
                            newVariants[variantIdx].options.splice(optionIdx, 1);
                            handleChange('variants', newVariants);
                          }}
                          className='text-red-600 hover:text-red-700'>
                          <X className='w-4 h-4' />
                        </button>
                      </div>
                    </div>
                  ))}
                  <Button
                    type='button'
                    onClick={() => {
                      const currentVariants = Array.isArray(formData.variants) ? formData.variants : [];
                      const newVariants = [...currentVariants];
                      newVariants[variantIdx].options.push({
                        name: '',
                        sku: '',
                        price: 0,
                        stock: 0,
                        image: '',
                      });
                      handleChange('variants', newVariants);
                    }}
                    className='bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-800/50'>
                    <Plus className='w-4 h-4 mr-2' />
                    Add Option
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Shipping Section */}
        <Card className='bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'>
          <div className='space-y-4 px-6'>
            <h3 className='text-xl font-semibold text-slate-900 dark:text-white'>Shipping Details</h3>

            {/* 2 Column Grid */}
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              {/* Weight */}
              <div>
                <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>Weight (kg)</label>
                <Input
                  type='number'
                  value={formData.weight}
                  onChange={e => handleChange('weight', parseFloat(e.target.value) || 0)}
                  placeholder='0.00'
                  className='bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600'
                />
              </div>

              {/* Dimensions */}
              <div>
                <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>Dimensions (L × W × H in cm)</label>
                <Input
                  value={formData.dimensions}
                  onChange={e => handleChange('dimensions', e.target.value)}
                  placeholder='e.g., 10 × 10 × 10'
                  className='bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600'
                />
              </div>

              {/* Shipping Class */}
              <div>
                <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>Shipping Class</label>
                <select
                  value={formData.shippingClass}
                  onChange={e => handleChange('shippingClass', e.target.value)}
                  className='w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white'>
                  <option>Free</option>
                  <option>Standard</option>
                  <option>Express</option>
                </select>
              </div>

              {/* Processing Time */}
              <div>
                <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>Processing Time</label>
                <Input
                  value={formData.processingTime}
                  onChange={e => handleChange('processingTime', e.target.value)}
                  placeholder='e.g., 1-2 days'
                  className='bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600'
                />
              </div>
            </div>
          </div>
        </Card>

        {/* SEO Section */}
        <Card className='bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'>
          <div className='space-y-4 px-6'>
            <h3 className='text-xl font-semibold text-slate-900 dark:text-white'>SEO Settings</h3>

            <div>
              <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>
                URL Slug <span className='text-red-500'>*</span>
              </label>
              <div className='flex gap-2'>
                <Input
                  value={formData.urlSlug}
                  onChange={e => handleChange('urlSlug', e.target.value)}
                  placeholder='product-name'
                  className='bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600'
                />
                <Button
                  type='button'
                  onClick={autoGenerateSlug}
                  className='bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-900 dark:text-white'>
                  Auto
                </Button>
              </div>
              {errors.urlSlug && <span className='text-red-500 text-xs mt-1'>{errors.urlSlug}</span>}
            </div>

            <div>
              <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>Focus Keyword</label>
              <Input
                value={formData.focusKeyword}
                onChange={e => handleChange('focusKeyword', e.target.value)}
                placeholder='Main keyword to optimize for'
                className='bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600'
              />
            </div>

            <div>
              <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>
                Meta Title <span className='text-red-500'>*</span> <span className='text-slate-500'>{formData.metaTitle.length}/60</span>
              </label>
              <Input
                value={formData.metaTitle}
                onChange={e => handleChange('metaTitle', e.target.value.slice(0, 60))}
                placeholder='SEO title'
                className='bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600'
                maxLength={60}
              />
              {errors.metaTitle && <span className='text-red-500 text-xs mt-1'>{errors.metaTitle}</span>}
            </div>

            <div>
              <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>
                Meta Description <span className='text-red-500'>*</span>{' '}
                <span className='text-slate-500'>{formData.metaDescription.length}/160</span>
              </label>
              <textarea
                value={formData.metaDescription}
                onChange={e => handleChange('metaDescription', e.target.value.slice(0, 160))}
                placeholder='SEO description'
                className='w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white'
                maxLength={160}
                rows={3}
              />
              {errors.metaDescription && <span className='text-red-500 text-xs mt-1'>{errors.metaDescription}</span>}
            </div>

            <div className='p-4 rounded-lg bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-700'>
              <p className='text-sm font-medium text-slate-700 dark:text-white mb-2'>Google Preview Snippet</p>
              <div className='text-sm'>
                <p className='text-blue-600 dark:text-blue-400 truncate'>{formData.urlSlug || 'product-url'}</p>
                <p className='font-medium text-slate-900 dark:text-white truncate'>{formData.metaTitle || 'Your page title'}</p>
                <p className='text-slate-600 dark:text-slate-400 line-clamp-2'>
                  {formData.metaDescription || 'Your description will appear here'}
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Additional Settings Section */}
        <Card className='bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'>
          <div className='space-y-4 px-6'>
            <h3 className='text-xl font-semibold text-slate-900 dark:text-white'>Additional Settings</h3>

            <div>
              <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>Product Status</label>
              <select
                value={formData.status}
                onChange={e => handleChange('status', e.target.value)}
                className='w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white'>
                <option value='active'>Active</option>
                <option value='inactive'>Inactive</option>
              </select>
            </div>

            <div>
              <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>Visibility</label>
              <select
                value={formData.visibility}
                onChange={e => handleChange('visibility', e.target.value)}
                className='w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white'>
                <option>Public</option>
                <option>Hidden</option>
              </select>
            </div>

            <div className='flex items-center gap-2'>
              <input
                type='checkbox'
                id='featured'
                checked={formData.featured}
                onChange={e => handleChange('featured', e.target.checked)}
                className='w-4 h-4 rounded border-slate-300 dark:border-slate-600'
              />
              <label htmlFor='featured' className='text-sm font-medium text-slate-700 dark:text-slate-300'>
                Featured Product
              </label>
            </div>

            <div className='flex items-center gap-2'>
              <input
                type='checkbox'
                id='reviews'
                checked={formData.allowReviews}
                onChange={e => handleChange('allowReviews', e.target.checked)}
                className='w-4 h-4 rounded border-slate-300 dark:border-slate-600'
              />
              <label htmlFor='reviews' className='text-sm font-medium text-slate-700 dark:text-slate-300'>
                Allow Reviews
              </label>
            </div>

            <div>
              <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>Return Policy (Days)</label>
              <Input
                type='number'
                value={formData.returnPolicyDays}
                onChange={e => handleChange('returnPolicyDays', parseInt(e.target.value) || 0)}
                placeholder='30'
                className='bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600'
              />
            </div>

            <div>
              <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>Warranty Period</label>
              <Input
                value={formData.warrantyPeriod}
                onChange={e => handleChange('warrantyPeriod', e.target.value)}
                placeholder='e.g., 1 year'
                className='bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600'
              />
            </div>

            <div>
              <label className='block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2'>
                Vendor <span className='text-red-500'>*</span>
              </label>
              <select
                value={formData.vendor}
                onChange={e => handleChange('vendor', e.target.value)}
                className='w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white'>
                <option value=''>Select Vendor</option>
                {(vendors || []).map(vendor => (
                  <option key={vendor._id} value={vendor.storeName}>
                    {vendor.storeName}
                  </option>
                ))}
              </select>
              {errors.vendor && <span className='text-red-500 text-xs mt-1'>{errors.vendor}</span>}
            </div>
          </div>
        </Card>

        {/* Form Actions */}
        <div className='flex gap-3 pt-6 justify-end border-t border-slate-200 dark:border-slate-700'>
          <Button
            type='button'
            onClick={() => router.push('/admin/products')}
            variant='outline'
            className='border-slate-200 dark:border-slate-700'>
            Cancel
          </Button>
          <Button
            type='submit'
            disabled={loading}
            className='bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white'>
            {loading ? 'Saving...' : productId ? 'Update Product' : 'Create Product'}
          </Button>
        </div>
      </form>
    </div>
  );
}
