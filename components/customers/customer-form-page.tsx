'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';
import { ArrowLeft, Upload } from 'lucide-react';

interface CustomerFormPageProps {
  customerId?: string;
  isViewMode?: boolean;
}

export function CustomerFormPage({ customerId, isViewMode = false }: CustomerFormPageProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    avatar: '',
    address: {
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: '',
    },
    billingAddress: {
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: '',
    },
    status: 'active' as 'active' | 'blocked',
    notes: '',
  });

  useEffect(() => {
    if (customerId) {
      fetchCustomer();
    }
  }, [customerId]);

  const fetchCustomer = async () => {
    try {
      const response = await fetch(`/api/admin/customers/${customerId}`);
      if (response.ok) {
        const data = await response.json();
        setFormData({
          name: data.name || '',
          email: data.email || '',
          phone: data.phone || '',
          password: '',
          avatar: data.avatar || '',
          address: data.address || { street: '', city: '', state: '', postalCode: '', country: '' },
          billingAddress: data.billingAddress || { street: '', city: '', state: '', postalCode: '', country: '' },
          status: data.status || 'active',
          notes: data.notes || '',
        });
      }
    } catch (error) {
      console.error('[v0] Failed to fetch customer:', error);
      toast({ title: 'Error', description: 'Failed to load customer data', variant: 'destructive' });
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({ title: 'Error', description: 'Please select an image file', variant: 'destructive' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({ title: 'Error', description: 'Image size must be less than 5MB', variant: 'destructive' });
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setFormData(prev => ({ ...prev, avatar: data.url }));
        toast({ title: 'Success', description: 'Image uploaded successfully' });
      } else {
        toast({ title: 'Error', description: data.error || 'Upload failed', variant: 'destructive' });
      }
    } catch (error) {
      console.error('[v0] Upload error:', error);
      toast({ title: 'Error', description: 'Failed to upload image', variant: 'destructive' });
    } finally {
      setUploading(false);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
    if (!customerId && !formData.password.trim()) newErrors.password = 'Password is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast({ title: 'Validation Error', description: 'Please fill in all required fields', variant: 'destructive' });
      return;
    }

    setLoading(true);

    try {
      const url = customerId ? `/api/admin/customers/${customerId}` : '/api/admin/customers';
      const method = customerId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast({
          title: 'Success',
          description: `Customer ${customerId ? 'updated' : 'created'} successfully`,
        });
        router.push('/admin/customers');
      } else {
        const error = await response.json();
        toast({
          title: 'Error',
          description: error.error || 'Failed to save customer',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('[v0] Failed to save customer:', error);
      toast({
        title: 'Error',
        description: 'Failed to save customer',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-3xl font-bold">
            {isViewMode ? 'View' : customerId ? 'Edit' : 'Add'} Customer
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-6">Basic Information</h2>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Customer Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter customer name"
                  disabled={isViewMode}
                />
                {errors.name && <span className="text-sm text-red-500">{errors.name}</span>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Enter email address"
                  disabled={isViewMode}
                />
                {errors.email && <span className="text-sm text-red-500">{errors.email}</span>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="Enter phone number"
                  disabled={isViewMode}
                />
                {errors.phone && <span className="text-sm text-red-500">{errors.phone}</span>}
              </div>

              {!customerId && (
                <div className="space-y-2">
                  <Label htmlFor="password">Password *</Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Enter password"
                    disabled={isViewMode}
                  />
                  {errors.password && <span className="text-sm text-red-500">{errors.password}</span>}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Customer Avatar</Label>
              <div className="flex items-center gap-4">
                <Input
                  value={formData.avatar}
                  onChange={e => setFormData({ ...formData, avatar: e.target.value })}
                  placeholder="Avatar URL or upload image"
                  disabled={isViewMode}
                />
                {!isViewMode && (
                  <div>
                    <input
                      type="file"
                      id="avatar-upload"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById('avatar-upload')?.click()}
                      disabled={uploading}
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      {uploading ? 'Uploading...' : 'Upload'}
                    </Button>
                  </div>
                )}
              </div>
              {formData.avatar && (
                <div className="mt-4">
                  <img src={formData.avatar || "/placeholder.svg"} alt="Avatar preview" className="w-24 h-24 rounded-full object-cover" />
                </div>
              )}
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="status">Account Status</Label>
                <p className="text-sm text-muted-foreground">Block or activate customer account</p>
              </div>
              <Switch
                id="status"
                size='md'
                checked={formData.status === 'active'}
                onCheckedChange={checked => setFormData({ ...formData, status: checked ? 'active' : 'blocked' })}
                disabled={isViewMode}
              />
            </div>
          </div>
        </Card>

        {/* Shipping Address */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-6">Shipping Address</h2>
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="street">Street Address</Label>
              <Input
                id="street"
                value={formData.address.street}
                onChange={e => setFormData({ ...formData, address: { ...formData.address, street: e.target.value } })}
                placeholder="Enter street address"
                disabled={isViewMode}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={formData.address.city}
                  onChange={e => setFormData({ ...formData, address: { ...formData.address, city: e.target.value } })}
                  placeholder="Enter city"
                  disabled={isViewMode}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                <Input
                  id="state"
                  value={formData.address.state}
                  onChange={e => setFormData({ ...formData, address: { ...formData.address, state: e.target.value } })}
                  placeholder="Enter state"
                  disabled={isViewMode}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="postalCode">Postal Code</Label>
                <Input
                  id="postalCode"
                  value={formData.address.postalCode}
                  onChange={e => setFormData({ ...formData, address: { ...formData.address, postalCode: e.target.value } })}
                  placeholder="Enter postal code"
                  disabled={isViewMode}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  value={formData.address.country}
                  onChange={e => setFormData({ ...formData, address: { ...formData.address, country: e.target.value } })}
                  placeholder="Enter country"
                  disabled={isViewMode}
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Billing Address */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-6">Billing Address</h2>
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="billing-street">Street Address</Label>
              <Input
                id="billing-street"
                value={formData.billingAddress.street}
                onChange={e => setFormData({ ...formData, billingAddress: { ...formData.billingAddress, street: e.target.value } })}
                placeholder="Enter street address"
                disabled={isViewMode}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="billing-city">City</Label>
                <Input
                  id="billing-city"
                  value={formData.billingAddress.city}
                  onChange={e => setFormData({ ...formData, billingAddress: { ...formData.billingAddress, city: e.target.value } })}
                  placeholder="Enter city"
                  disabled={isViewMode}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="billing-state">State</Label>
                <Input
                  id="billing-state"
                  value={formData.billingAddress.state}
                  onChange={e => setFormData({ ...formData, billingAddress: { ...formData.billingAddress, state: e.target.value } })}
                  placeholder="Enter state"
                  disabled={isViewMode}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="billing-postalCode">Postal Code</Label>
                <Input
                  id="billing-postalCode"
                  value={formData.billingAddress.postalCode}
                  onChange={e => setFormData({ ...formData, billingAddress: { ...formData.billingAddress, postalCode: e.target.value } })}
                  placeholder="Enter postal code"
                  disabled={isViewMode}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="billing-country">Country</Label>
                <Input
                  id="billing-country"
                  value={formData.billingAddress.country}
                  onChange={e => setFormData({ ...formData, billingAddress: { ...formData.billingAddress, country: e.target.value } })}
                  placeholder="Enter country"
                  disabled={isViewMode}
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Additional Notes */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-6">Additional Notes</h2>
          <div className="space-y-2">
            <Label htmlFor="notes">Internal Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={e => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Add any internal notes about this customer..."
              rows={4}
              disabled={isViewMode}
            />
          </div>
        </Card>

        {/* Action Buttons */}
        {!isViewMode && (
          <Card className="p-6">
            <div className="flex justify-end gap-4">
              <Button type="button" variant="outline" onClick={() => router.back()}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Saving...' : customerId ? 'Update Customer' : 'Create Customer'}
              </Button>
            </div>
          </Card>
        )}
      </form>
    </div>
  );
}
