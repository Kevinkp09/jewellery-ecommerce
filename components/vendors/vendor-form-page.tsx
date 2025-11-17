'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Upload } from 'lucide-react';

interface VendorFormData {
  storeName: string;
  storeSlug: string;
  ownerName: string;
  email: string;
  phone: string;
  alternatePhone: string;
  whatsappNumber: string;
  businessType: 'individual' | 'company' | 'partnership';
  gstNumber: string;
  panNumber: string;
  businessRegistrationNumber: string;
  description: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  pinCode: string;
  country: string;
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  upiId: string;
  logo: string;
  banner: string;
  commissionRate: number;
  facebook: string;
  instagram: string;
  twitter: string;
  website: string;
  idProof: string;
  addressProof: string;
  gstCertificate: string;
  cancelledCheque: string;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  approvalNotes: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  documentsVerified: boolean;
}

const INDIAN_STATES = [
  'Andaman and Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Puducherry',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Tripura',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

interface VendorFormProps {
  vendorId?: string;
}

export function VendorFormPage({ vendorId }: VendorFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [formData, setFormData] = useState<VendorFormData>({
    storeName: '',
    storeSlug: '',
    ownerName: '',
    email: '',
    phone: '',
    alternatePhone: '',
    whatsappNumber: '',
    businessType: 'individual',
    gstNumber: '',
    panNumber: '',
    businessRegistrationNumber: '',
    description: '',
    address1: '',
    address2: '',
    city: '',
    state: '',
    pinCode: '',
    country: 'India',
    bankName: '',
    accountHolderName: '',
    accountNumber: '',
    ifscCode: '',
    upiId: '',
    logo: '',
    banner: '',
    commissionRate: 0,
    facebook: '',
    instagram: '',
    twitter: '',
    website: '',
    idProof: '',
    addressProof: '',
    gstCertificate: '',
    cancelledCheque: '',
    status: 'pending',
    approvalNotes: '',
    emailVerified: false,
    phoneVerified: false,
    documentsVerified: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!!vendorId);
  const [uploading, setUploading] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (vendorId) {
      const fetchVendor = async () => {
        try {
          const response = await fetch(`/api/admin/vendors/${vendorId}`);
          if (response.ok) {
            const data = await response.json();
            setFormData(prev => ({ ...prev, ...data.vendor }));
          } else {
            toast({
              title: 'Error',
              description: 'Failed to fetch vendor',
              variant: 'destructive',
            });
          }
        } catch (error) {
          console.error('[v0] Failed to fetch vendor:', error);
        } finally {
          setLoading(false);
        }
      };
      fetchVendor();
    }
  }, [vendorId, toast]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }

    if (name === 'storeName' && !vendorId) {
      const slug = value
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '');
      setFormData(prev => ({ ...prev, storeSlug: slug }));
    }
  };

  const handleImageUpload = async (field: string) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e: any) => {
      const file = e.target.files[0];
      if (!file) return;

      setUploading(prev => ({ ...prev, [field]: true }));
      const formData = new FormData();
      formData.append('file', file);

      try {
        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (response.ok) {
          const data = await response.json();
          setFormData(prev => ({ ...prev, [field]: data.url }));
          toast({
            title: 'Success',
            description: 'Image uploaded successfully',
          });
        } else {
          const error = await response.json();
          toast({
            title: 'Error',
            description: error.error || 'Failed to upload image',
            variant: 'destructive',
          });
        }
      } catch (error) {
        console.error('[v0] Upload error:', error);
        toast({
          title: 'Error',
          description: 'An error occurred while uploading',
          variant: 'destructive',
        });
      } finally {
        setUploading(prev => ({ ...prev, [field]: false }));
      }
    };
    input.click();
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.storeName) newErrors.storeName = 'Store name is required';
    if (!formData.ownerName) newErrors.ownerName = 'Owner name is required';
    if (!formData.email) newErrors.email = 'Email is required';
    if (!formData.phone) newErrors.phone = 'Phone is required';
    if (!formData.address1) newErrors.address1 = 'Address is required';
    if (!formData.city) newErrors.city = 'City is required';
    if (!formData.state) newErrors.state = 'State is required';
    if (!formData.pinCode) newErrors.pinCode = 'PIN code is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    setSaving(true);
    try {
      const method = vendorId ? 'PUT' : 'POST';
      const url = vendorId ? `/api/admin/vendors/${vendorId}` : '/api/admin/vendors';

      const { _id, createdAt, updatedAt, ...dataToSend } = formData as any;

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToSend),
      });

      if (response.ok) {
        toast({
          title: 'Success',
          description: vendorId ? 'Vendor updated successfully' : 'Vendor created successfully',
        });
        router.push('/admin/vendors');
      } else {
        const error = await response.json();
        toast({
          title: 'Error',
          description: error.error || 'Failed to save vendor',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('[v0] Save error:', error);
      toast({
        title: 'Error',
        description: 'An error occurred while saving',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className='text-center py-8'>Loading vendor...</div>;
  }

  return (
    <div className='space-y-6 pb-8'>
      <div className='flex items-center gap-4'>
        <Button variant='ghost' size='icon' onClick={() => router.push('/admin/vendors')}>
          <ArrowLeft className='h-5 w-5' />
        </Button>
        <h1 className='text-3xl font-bold'>{vendorId ? 'Edit Vendor' : 'Add New Vendor'}</h1>
      </div>

      {/* Basic Information */}
      <Card className='p-6'>
        <h2 className='text-xl font-semibold mb-6 text-slate-700'>Basic Information</h2>
        <div className='space-y-4'>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
              <Label htmlFor='storeName' className='mb-2'>
                Store Name *
              </Label>
              <Input
                id='storeName'
                name='storeName'
                value={formData.storeName}
                onChange={handleInputChange}
                placeholder='Enter store name'
                className={errors.storeName ? 'border-red-500' : ''}
              />
              {errors.storeName && <span className='text-red-500 text-sm'>{errors.storeName}</span>}
            </div>
            <div>
              <Label htmlFor='storeSlug' className='mb-2'>
                Store Slug *
              </Label>
              <Input
                id='storeSlug'
                name='storeSlug'
                value={formData.storeSlug}
                onChange={handleInputChange}
                placeholder='auto-generated-slug'
              />
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
              <Label htmlFor='ownerName' className='mb-2'>
                Owner Name *
              </Label>
              <Input
                id='ownerName'
                name='ownerName'
                value={formData.ownerName}
                onChange={handleInputChange}
                placeholder='Enter owner name'
                className={errors.ownerName ? 'border-red-500' : ''}
              />
              {errors.ownerName && <span className='text-red-500 text-sm'>{errors.ownerName}</span>}
            </div>
            <div>
              <Label htmlFor='email' className='mb-2'>
                Email *
              </Label>
              <Input
                id='email'
                name='email'
                type='email'
                value={formData.email}
                onChange={handleInputChange}
                placeholder='email@example.com'
                className={errors.email ? 'border-red-500' : ''}
              />
              {errors.email && <span className='text-red-500 text-sm'>{errors.email}</span>}
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <div>
              <Label htmlFor='phone' className='mb-2'>
                Phone *
              </Label>
              <Input
                id='phone'
                name='phone'
                value={formData.phone}
                onChange={handleInputChange}
                placeholder='+91 XXXXXXXXXX'
                className={errors.phone ? 'border-red-500' : ''}
              />
              {errors.phone && <span className='text-red-500 text-sm'>{errors.phone}</span>}
            </div>
            <div>
              <Label htmlFor='alternatePhone' className='mb-2'>
                Alternate Phone
              </Label>
              <Input
                id='alternatePhone'
                name='alternatePhone'
                value={formData.alternatePhone}
                onChange={handleInputChange}
                placeholder='Alternate number'
              />
            </div>
            <div>
              <Label htmlFor='whatsappNumber' className='mb-2'>
                WhatsApp Number
              </Label>
              <Input
                id='whatsappNumber'
                name='whatsappNumber'
                value={formData.whatsappNumber}
                onChange={handleInputChange}
                placeholder='+91 XXXXXXXXXX'
              />
            </div>
          </div>

          <div>
            <Label htmlFor='description' className='mb-2'>
              Store Description
            </Label>
            <Textarea
              id='description'
              name='description'
              value={formData.description}
              onChange={handleInputChange}
              placeholder='Describe your business...'
              rows={4}
            />
          </div>
        </div>
      </Card>

      {/* Business Details */}
      <Card className='p-6'>
        <h2 className='text-xl font-semibold mb-6 text-slate-700'>Business Details</h2>
        <div className='space-y-4'>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <div>
              <Label htmlFor='businessType' className='mb-2'>
                Business Type
              </Label>
              <Select value={formData.businessType} onValueChange={val => setFormData(prev => ({ ...prev, businessType: val as any }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='individual'>Individual</SelectItem>
                  <SelectItem value='company'>Company</SelectItem>
                  <SelectItem value='partnership'>Partnership</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor='gstNumber' className='mb-2'>
                GST Number
              </Label>
              <Input id='gstNumber' name='gstNumber' value={formData.gstNumber} onChange={handleInputChange} placeholder='GSTIN' />
            </div>
            <div>
              <Label htmlFor='panNumber' className='mb-2'>
                PAN Number
              </Label>
              <Input id='panNumber' name='panNumber' value={formData.panNumber} onChange={handleInputChange} placeholder='PAN' />
            </div>
          </div>

          <div>
            <Label htmlFor='businessRegistrationNumber' className='mb-2'>
              Business Registration Number
            </Label>
            <Input
              id='businessRegistrationNumber'
              name='businessRegistrationNumber'
              value={formData.businessRegistrationNumber}
              onChange={handleInputChange}
              placeholder='Registration number'
            />
          </div>
        </div>
      </Card>

      {/* Address */}
      <Card className='p-6'>
        <h2 className='text-xl font-semibold mb-6 text-slate-700'>Address Details</h2>
        <div className='space-y-4'>
          <div>
            <Label htmlFor='address1' className='mb-2'>
              Address Line 1 *
            </Label>
            <Input
              id='address1'
              name='address1'
              value={formData.address1}
              onChange={handleInputChange}
              placeholder='Street address'
              className={errors.address1 ? 'border-red-500' : ''}
            />
            {errors.address1 && <span className='text-red-500 text-sm'>{errors.address1}</span>}
          </div>

          <div>
            <Label htmlFor='address2' className='mb-2'>
              Address Line 2
            </Label>
            <Input
              id='address2'
              name='address2'
              value={formData.address2}
              onChange={handleInputChange}
              placeholder='Apartment, suite, etc.'
            />
          </div>

          <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
            <div>
              <Label htmlFor='city' className='mb-2'>
                City *
              </Label>
              <Input
                id='city'
                name='city'
                value={formData.city}
                onChange={handleInputChange}
                placeholder='City'
                className={errors.city ? 'border-red-500' : ''}
              />
              {errors.city && <span className='text-red-500 text-sm'>{errors.city}</span>}
            </div>
            <div>
              <Label htmlFor='state' className='mb-2'>
                State *
              </Label>
              <Select value={formData.state} onValueChange={val => setFormData(prev => ({ ...prev, state: val }))}>
                <SelectTrigger className={errors.state ? 'border-red-500' : ''}>
                  <SelectValue placeholder='Select state' />
                </SelectTrigger>
                <SelectContent>
                  {INDIAN_STATES.map(state => (
                    <SelectItem key={state} value={state}>
                      {state}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.state && <span className='text-red-500 text-sm'>{errors.state}</span>}
            </div>
            <div>
              <Label htmlFor='pinCode' className='mb-2'>
                PIN Code *
              </Label>
              <Input
                id='pinCode'
                name='pinCode'
                value={formData.pinCode}
                onChange={handleInputChange}
                placeholder='PIN code'
                className={errors.pinCode ? 'border-red-500' : ''}
              />
              {errors.pinCode && <span className='text-red-500 text-sm'>{errors.pinCode}</span>}
            </div>
            <div>
              <Label htmlFor='country' className='mb-2'>
                Country
              </Label>
              <Input id='country' name='country' value={formData.country} onChange={handleInputChange} disabled />
            </div>
          </div>
        </div>
      </Card>

      {/* Bank Details */}
      <Card className='p-6'>
        <h2 className='text-xl font-semibold mb-6 text-slate-700'>Bank Details</h2>
        <div className='space-y-4'>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
              <Label htmlFor='bankName' className='mb-2'>
                Bank Name
              </Label>
              <Input id='bankName' name='bankName' value={formData.bankName} onChange={handleInputChange} placeholder='Bank name' />
            </div>
            <div>
              <Label htmlFor='accountHolderName' className='mb-2'>
                Account Holder Name
              </Label>
              <Input
                id='accountHolderName'
                name='accountHolderName'
                value={formData.accountHolderName}
                onChange={handleInputChange}
                placeholder='Name as per bank'
              />
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <div>
              <Label htmlFor='accountNumber' className='mb-2'>
                Account Number
              </Label>
              <Input
                id='accountNumber'
                name='accountNumber'
                value={formData.accountNumber}
                onChange={handleInputChange}
                placeholder='Account number'
              />
            </div>
            <div>
              <Label htmlFor='ifscCode' className='mb-2'>
                IFSC Code
              </Label>
              <Input id='ifscCode' name='ifscCode' value={formData.ifscCode} onChange={handleInputChange} placeholder='IFSC code' />
            </div>
            <div>
              <Label htmlFor='upiId' className='mb-2'>
                UPI ID
              </Label>
              <Input id='upiId' name='upiId' value={formData.upiId} onChange={handleInputChange} placeholder='upi@handle' />
            </div>
          </div>
        </div>
      </Card>

      {/* Media */}
      <Card className='p-6'>
        <h2 className='text-xl font-semibold mb-6 text-slate-700'>Store Media</h2>
        <div className='space-y-4'>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <div>
              <Label htmlFor='logo' className='mb-2'>
                Store Logo
              </Label>
              <div className='flex gap-2'>
                <Input id='logo' name='logo' value={formData.logo} onChange={handleInputChange} placeholder='Logo URL or upload' readOnly />
                <Button type='button' variant='outline' size='icon' onClick={() => handleImageUpload('logo')} disabled={uploading.logo}>
                  <Upload className='h-4 w-4' />
                </Button>
              </div>
              {formData.logo && (
                <div className='mt-2 border rounded-lg p-2'>
                  <img src={formData.logo || '/placeholder.svg'} alt='Logo preview' className='w-32 h-32 object-cover rounded' />
                </div>
              )}
            </div>
            <div>
              <Label htmlFor='banner' className='mb-2'>
                Store Banner
              </Label>
              <div className='flex gap-2'>
                <Input
                  id='banner'
                  name='banner'
                  value={formData.banner}
                  onChange={handleInputChange}
                  placeholder='Banner URL or upload'
                  readOnly
                />
                <Button type='button' variant='outline' size='icon' onClick={() => handleImageUpload('banner')} disabled={uploading.banner}>
                  <Upload className='h-4 w-4' />
                </Button>
              </div>
              {formData.banner && (
                <div className='mt-2 border rounded-lg p-2'>
                  <img src={formData.banner || '/placeholder.svg'} alt='Banner preview' className='w-full h-32 object-cover rounded' />
                </div>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor='commissionRate' className='mb-2'>
              Commission Rate (%)
            </Label>
            <Input
              id='commissionRate'
              name='commissionRate'
              type='number'
              value={formData.commissionRate}
              onChange={handleInputChange}
              placeholder='0'
              step='0.1'
            />
          </div>
        </div>
      </Card>

      {/* Documents */}
      <Card className='p-6'>
        <h2 className='text-xl font-semibold mb-6 text-slate-700'>Documents</h2>
        <div className='space-y-4'>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <div>
              <Label htmlFor='idProof' className='mb-2'>
                ID Proof
              </Label>
              <div className='flex gap-2'>
                <Input
                  id='idProof'
                  name='idProof'
                  value={formData.idProof}
                  onChange={handleInputChange}
                  placeholder='Upload document'
                  readOnly
                />
                <Button
                  type='button'
                  variant='outline'
                  size='icon'
                  onClick={() => handleImageUpload('idProof')}
                  disabled={uploading.idProof}>
                  <Upload className='h-4 w-4' />
                </Button>
              </div>
            </div>
            <div>
              <Label htmlFor='addressProof' className='mb-2'>
                Address Proof
              </Label>
              <div className='flex gap-2'>
                <Input
                  id='addressProof'
                  name='addressProof'
                  value={formData.addressProof}
                  onChange={handleInputChange}
                  placeholder='Upload document'
                  readOnly
                />
                <Button
                  type='button'
                  variant='outline'
                  size='icon'
                  onClick={() => handleImageUpload('addressProof')}
                  disabled={uploading.addressProof}>
                  <Upload className='h-4 w-4' />
                </Button>
              </div>
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <div>
              <Label htmlFor='gstCertificate' className='mb-2'>
                GST Certificate
              </Label>
              <div className='flex gap-2'>
                <Input
                  id='gstCertificate'
                  name='gstCertificate'
                  value={formData.gstCertificate}
                  onChange={handleInputChange}
                  placeholder='Upload certificate'
                  readOnly
                />
                <Button
                  type='button'
                  variant='outline'
                  size='icon'
                  onClick={() => handleImageUpload('gstCertificate')}
                  disabled={uploading.gstCertificate}>
                  <Upload className='h-4 w-4' />
                </Button>
              </div>
            </div>
            <div>
              <Label htmlFor='cancelledCheque' className='mb-2'>
                Cancelled Cheque
              </Label>
              <div className='flex gap-2'>
                <Input
                  id='cancelledCheque'
                  name='cancelledCheque'
                  value={formData.cancelledCheque}
                  onChange={handleInputChange}
                  placeholder='Upload cheque'
                  readOnly
                />
                <Button
                  type='button'
                  variant='outline'
                  size='icon'
                  onClick={() => handleImageUpload('cancelledCheque')}
                  disabled={uploading.cancelledCheque}>
                  <Upload className='h-4 w-4' />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Social Media */}
      <Card className='p-6'>
        <h2 className='text-xl font-semibold mb-6 text-slate-700'>Social Media</h2>
        <div className='space-y-4'>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
              <Label htmlFor='facebook' className='mb-2'>
                Facebook URL
              </Label>
              <Input
                id='facebook'
                name='facebook'
                value={formData.facebook}
                onChange={handleInputChange}
                placeholder='https://facebook.com/...'
              />
            </div>
            <div>
              <Label htmlFor='instagram' className='mb-2'>
                Instagram URL
              </Label>
              <Input
                id='instagram'
                name='instagram'
                value={formData.instagram}
                onChange={handleInputChange}
                placeholder='https://instagram.com/...'
              />
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
              <Label htmlFor='twitter' className='mb-2'>
                Twitter URL
              </Label>
              <Input
                id='twitter'
                name='twitter'
                value={formData.twitter}
                onChange={handleInputChange}
                placeholder='https://twitter.com/...'
              />
            </div>
            <div>
              <Label htmlFor='website' className='mb-2'>
                Website URL
              </Label>
              <Input id='website' name='website' value={formData.website} onChange={handleInputChange} placeholder='https://example.com' />
            </div>
          </div>
        </div>
      </Card>

      {/* Verification & Status */}
      <Card className='p-6'>
        <h2 className='text-xl font-semibold mb-6 text-slate-700'>Verification & Status</h2>
        <div className='space-y-4'>
          <div>
            <Label htmlFor='status' className='mb-2'>
              Vendor Status
            </Label>
            <Select value={formData.status} onValueChange={val => setFormData(prev => ({ ...prev, status: val as any }))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='pending'>Pending Approval</SelectItem>
                <SelectItem value='approved'>Approved</SelectItem>
                <SelectItem value='rejected'>Rejected</SelectItem>
                <SelectItem value='suspended'>Suspended</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor='approvalNotes' className='mb-2'>
              Approval Notes
            </Label>
            <Textarea
              id='approvalNotes'
              name='approvalNotes'
              value={formData.approvalNotes}
              onChange={handleInputChange}
              placeholder='Add notes about approval/rejection...'
              rows={3}
            />
          </div>

          <div className='space-y-3'>
            <div className='flex items-center justify-between'>
              <Label htmlFor='emailVerified'>Email Verified</Label>
              <Switch
                id='emailVerified'
                checked={formData.emailVerified}
                onCheckedChange={val => setFormData(prev => ({ ...prev, emailVerified: val }))}
              />
            </div>

            <div className='flex items-center justify-between'>
              <Label htmlFor='phoneVerified'>Phone Verified</Label>
              <Switch
                id='phoneVerified'
                checked={formData.phoneVerified}
                onCheckedChange={val => setFormData(prev => ({ ...prev, phoneVerified: val }))}
              />
            </div>

            <div className='flex items-center justify-between'>
              <Label htmlFor='documentsVerified'>Documents Verified</Label>
              <Switch
                id='documentsVerified'
                checked={formData.documentsVerified}
                onCheckedChange={val => setFormData(prev => ({ ...prev, documentsVerified: val }))}
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Action Buttons */}
      <Card className='p-6'>
        <div className='flex justify-end gap-3'>
          <Button variant='outline' onClick={() => router.push('/admin/vendors')} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={saving}>
            {saving ? 'Saving...' : vendorId ? 'Update Vendor' : 'Create Vendor'}
          </Button>
        </div>
      </Card>
    </div>
  );
}
