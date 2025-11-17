'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft } from 'lucide-react';

interface AdminFormData {
  _id?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  status?: 'active' | 'inactive';
  password?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface UserFormPageProps {
  adminId?: string;
}

export function UserFormPage({ adminId }: UserFormPageProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [formData, setFormData] = useState<AdminFormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    status: 'active',
    password: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!!adminId);
  const [initialData, setInitialData] = useState<AdminFormData | null>(null);

  useEffect(() => {
    if (adminId) {
      const fetchAdmin = async () => {
        try {
          const response = await fetch(`/api/admin/users/${adminId}`);
          if (response.ok) {
            const data = await response.json();
            console.log('[v0] Fetched user data:', data.user);
            setFormData(data.user);
            setInitialData(data.user);
          } else {
            toast({
              title: "Error",
              description: 'Failed to fetch user',
              variant: "destructive",
            });
          }
        } catch (error) {
          console.error('[v0] Failed to fetch admin:', error);
          toast({
            title: "Error",
            description: 'Failed to load user',
            variant: "destructive",
          });
        } finally {
          setLoading(false);
        }
      };
      fetchAdmin();
    } else {
      setLoading(false);
    }
  }, [adminId, toast]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleStatusChange = (value: string) => {
    setFormData(prev => ({ ...prev, status: value as 'active' | 'inactive' }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName) newErrors.firstName = 'First name is required';
    if (!formData.lastName) newErrors.lastName = 'Last name is required';
    if (!formData.email) newErrors.email = 'Email is required';
    if (!formData.phone) newErrors.phone = 'Phone number is required';
    if (!adminId && !formData.password) newErrors.password = 'Password is required for new users';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      toast({
        title: "Validation Error",
        description: 'Please fill in all required fields',
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      const method = adminId ? 'PUT' : 'POST';
      const url = adminId ? `/api/admin/users/${adminId}` : '/api/admin/users';

      const { _id, createdAt, updatedAt, ...dataToSend } = formData as any;

      console.log('[v0] Submitting:', method, url, dataToSend);

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToSend),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: adminId ? 'User updated successfully' : 'User created successfully',
        });
        router.push('/admin/users');
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || 'Failed to save user',
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('[v0] Save error:', error);
      toast({
        title: "Error",
        description: 'An error occurred while saving',
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <p className="text-muted-foreground">Loading user...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push('/admin/users')}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{adminId ? 'Edit User' : 'Add New User'}</h1>
            <p className="text-muted-foreground">Manage user account information</p>
          </div>
        </div>
      </div>

      {/* Form Card */}
      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div>
            <h2 className="text-lg font-semibold mb-4">Basic Information</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName" className="mb-2 block">First Name *</Label>
                  <Input
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    placeholder="John"
                    disabled={saving}
                    className={errors.firstName ? 'border-red-500' : ''}
                  />
                  {errors.firstName && <span className="text-red-500 text-sm">{errors.firstName}</span>}
                </div>
                <div>
                  <Label htmlFor="lastName" className="mb-2 block">Last Name *</Label>
                  <Input
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    placeholder="Doe"
                    disabled={saving}
                    className={errors.lastName ? 'border-red-500' : ''}
                  />
                  {errors.lastName && <span className="text-red-500 text-sm">{errors.lastName}</span>}
                </div>
              </div>

              <div>
                <Label htmlFor="email" className="mb-2 block">Email *</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="john@example.com"
                  disabled={saving || !!adminId}
                  className={errors.email ? 'border-red-500' : ''}
                />
                {errors.email && <span className="text-red-500 text-sm">{errors.email}</span>}
                {adminId && <p className="text-xs text-muted-foreground mt-1">Email cannot be changed</p>}
              </div>

              <div>
                <Label htmlFor="phone" className="mb-2 block">Phone Number *</Label>
                <Input
                  id="phone"
                  name="phone"
                  value={formData.phone || ''}
                  onChange={handleInputChange}
                  placeholder="+1 (555) 123-4567"
                  disabled={saving}
                  className={errors.phone ? 'border-red-500' : ''}
                />
                {errors.phone && <span className="text-red-500 text-sm">{errors.phone}</span>}
              </div>
            </div>
          </div>

          {/* Password Section */}
          <div>
            <h2 className="text-lg font-semibold mb-4">Password</h2>
            <div>
              <Label htmlFor="password" className="mb-2 block">
                {adminId ? 'New Password (leave empty to keep current)' : 'Password *'}
              </Label>
              <Input
                id="password"
                name="password"
                type="password"
                value={formData.password || ''}
                onChange={handleInputChange}
                placeholder="••••••••"
                disabled={saving}
                className={errors.password ? 'border-red-500' : ''}
              />
              {errors.password && <span className="text-red-500 text-sm">{errors.password}</span>}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold mb-4">Status</h2>
            <div>
              <Label htmlFor="status" className="mb-2 block">User Status *</Label>
              <Select value={formData.status || 'active'} onValueChange={handleStatusChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">Inactive users won't be able to login</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-6 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push('/admin/users')}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saving}
            >
              {saving ? 'Saving...' : adminId ? 'Update User' : 'Create User'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
