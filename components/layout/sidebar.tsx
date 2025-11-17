'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import {
  LogOut,
  LayoutDashboard,
  Package,
  Tag,
  Store,
  Users,
  Search,
  ChevronLeft,
  ChevronRight,
  Settings,
  ChevronDown,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { useTheme } from 'next-themes';

export function Sidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(true);
  const [vendorsOpen, setVendorsOpen] = useState(pathname.startsWith('/admin/vendors'));
  const [vendorHoverOpen, setVendorHoverOpen] = useState(false);
  const [pendingVendorCount, setPendingVendorCount] = useState(0);
  const [userData, setUserData] = useState<{
    name: string;
    email: string;
  } | null>(null);

  useEffect(() => {
    setMounted(true);
    const savedOpen = localStorage.getItem('sidebarOpen') !== 'false';
    setIsOpen(savedOpen);

    const userStr = localStorage.getItem('adminUser');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setUserData(user);
        console.log('[v0] User data loaded:', user.name);
      } catch (error) {
        console.error('[v0] Error parsing user data:', error);
      }
    }

    const fetchPendingVendorCount = async () => {
      try {
        const response = await fetch('/api/admin/vendors?status=pending');
        const data = await response.json();
        setPendingVendorCount(data.vendors?.filter((v: any) => v.status === 'pending').length || 0);
      } catch (error) {
        console.error('[v0] Failed to fetch pending vendors:', error);
      }
    };

    fetchPendingVendorCount();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    router.push('/login');
  };

  const toggleSidebar = () => {
    const newState = !isOpen;
    setIsOpen(newState);
    localStorage.setItem('sidebarOpen', String(newState));
  };

  const menuItems = [
    { label: 'Dashboard', href: '/admin', badge: null, icon: LayoutDashboard },
    { label: 'Products', href: '/admin/products', badge: null, icon: Package },
    { label: 'Categories', href: '/admin/categories', badge: null, icon: Tag },
    { label: 'Users', href: '/admin/users', badge: null, icon: Users },
    { label: 'Customers', href: '/admin/customers', badge: null, icon: Users },
    {
      label: 'Vendors',
      href: '/admin/vendors',
      badge: null,
      icon: Store,
      submenu: true,
    },
    {
      label: 'Reports & Analytics',
      href: '/admin/seo',
      badge: null,
      icon: Search,
    },
  ];

  const vendorSubmenu = [
    {
      label: 'All Vendors',
      href: '/admin/vendors',
      icon: Store,
      status: 'all',
    },
    {
      label: 'Pending',
      href: '/admin/vendors/pending',
      icon: Clock,
      status: 'pending',
      badge: pendingVendorCount > 0 ? String(pendingVendorCount) : null,
    },
    {
      label: 'Approved',
      href: '/admin/vendors/approved',
      icon: CheckCircle2,
      status: 'approved',
    },
    {
      label: 'Rejected',
      href: '/admin/vendors/rejected',
      icon: XCircle,
      status: 'rejected',
    },
    {
      label: 'Suspended',
      href: '/admin/vendors/suspended',
      icon: AlertCircle,
      status: 'suspended',
    },
  ];

  if (!mounted) {
    return null;
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <aside
      className={`${isOpen ? 'w-64' : 'w-20'} min-h-screen flex flex-col transition-all duration-300 bg-white border-r border-gray-200`}>
      <div className='p-4 flex items-center justify-between border-gray-200'>
        {isOpen ? (
          <>
            <div className='flex items-center gap-2.5'>
              <div className='w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-base bg-gradient-to-br from-[#22C55E] to-[#16A34A]'>
                E
              </div>
              <span className='text-gray-900 font-bold text-base'>Jewellery Ecommerce</span>
            </div>
            <button onClick={toggleSidebar} className='p-1.5 rounded-lg hover:bg-gray-100 transition-colors' aria-label='Collapse sidebar'>
              <ChevronLeft className='w-5 h-5 text-gray-600' />
            </button>
          </>
        ) : (
          <button onClick={toggleSidebar} className='w-full flex flex-col items-center gap-2' aria-label='Expand sidebar'>
            <div className='w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-base bg-gradient-to-br from-[#22C55E] to-[#16A34A]'>
              E
            </div>
            <ChevronRight className='w-4 h-4 text-gray-600' />
          </button>
        )}
      </div>

      {isOpen && <div className='px-4 py-2 text-xs font-bold text-gray-600 uppercase tracking-wider'>MENU</div>}

      <nav className='flex-1 px-3 py-2 space-y-1 overflow-y-auto'>
        {menuItems.map(item => {
          const isActive = item.href === '/admin' ? pathname === '/admin' : pathname === item.href || pathname.startsWith(item.href + '/');
          const IconComponent = item.icon;

          if (item.submenu) {
            return (
              <div key={item.href} className='relative'>
                <button
                  onClick={() => {
                    if (isOpen) {
                      setVendorsOpen(!vendorsOpen);
                    }
                  }}
                  onMouseEnter={() => !isOpen && setVendorHoverOpen(true)}
                  onMouseLeave={() => !isOpen && setVendorHoverOpen(false)}
                  className={`w-full relative flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 group ${
                    isOpen ? '' : 'justify-center'
                  } ${
                    pathname.startsWith('/admin/vendors')
                      ? 'bg-[#22C55E] text-white font-medium shadow-md shadow-green-200'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                  title={!isOpen ? item.label : undefined}>
                  <IconComponent className='w-5 h-5 flex-shrink-0' />

                  {isOpen && (
                    <>
                      <span className=' truncate text-sm'>{item.label}</span>

                      {pendingVendorCount > 0 && (
                        <Badge className='bg-red-500 hover:bg-red-600 text-white px-2 py-0.5 text-xs font-bold rounded-full flex-shrink-0'>
                          {pendingVendorCount}
                        </Badge>
                      )}

                      <ChevronDown className={`w-4 h-4 flex-shrink-0 transition-transform ${vendorsOpen ? 'rotate-180' : ''}`} />
                    </>
                  )}
                </button>

                {isOpen && vendorsOpen && (
                  <div className='mt-2 space-y-0 pl-4 border-l-2 border-[#22C55E]'>
                    {vendorSubmenu.map(subItem => {
                      const SubIcon = subItem.icon;
                      const isSubActive =
                        pathname === '/admin/vendors' ? subItem.status === 'all' : pathname === `/admin/vendors/${subItem.status}`;

                      return (
                        <Link
                          key={subItem.href}
                          href={subItem.href}
                          className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 text-sm font-medium ${
                            isSubActive ? 'bg-blue-50 text-[#22C55E]' : 'text-gray-700 hover:bg-gray-50'
                          }`}>
                          <SubIcon className='w-4 h-4 flex-shrink-0' />
                          <span className='flex-1 truncate text-left'>{subItem.label}</span>
                          {subItem.badge && (
                            <Badge className='bg-red-500 hover:bg-red-600 text-white px-1.5 py-0 text-xs font-bold rounded-full flex-shrink-0'>
                              {subItem.badge}
                            </Badge>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                )}

                {!isOpen && vendorHoverOpen && (
                  <div
                    className='absolute left-20 top-0 bg-white border border-gray-200 rounded-lg shadow-xl p-2 z-50 w-56 space-y-0'
                    onMouseEnter={() => setVendorHoverOpen(true)}
                    onMouseLeave={() => setVendorHoverOpen(false)}>
                    {vendorSubmenu.map(subItem => {
                      const SubIcon = subItem.icon;
                      const isSubActive =
                        pathname === '/admin/vendors' ? subItem.status === 'all' : pathname === `/admin/vendors/${subItem.status}`;

                      return (
                        <Link
                          key={subItem.href}
                          href={subItem.href}
                          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-sm font-medium ${
                            isSubActive ? 'bg-blue-50 text-[#22C55E] border-l-2 border-[#22C55E]' : 'text-gray-700 hover:bg-gray-50'
                          }`}>
                          <SubIcon className='w-5 h-5 flex-shrink-0' />
                          <span className='flex-1 truncate text-left'>{subItem.label}</span>
                          {subItem.badge && (
                            <Badge className='bg-red-500 hover:bg-red-600 text-white px-2 py-0.5 text-xs font-bold rounded-full flex-shrink-0'>
                              {subItem.badge}
                            </Badge>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 group ${
                isOpen ? '' : 'justify-center'
              } ${isActive ? 'bg-[#22C55E] text-white font-medium shadow-md shadow-green-200' : 'text-gray-700 hover:bg-gray-100'}`}
              title={!isOpen ? item.label : undefined}>
              <IconComponent className='w-5 h-5 flex-shrink-0' />

              {isOpen && (
                <>
                  <span className='flex-1 truncate text-sm'>{item.label}</span>

                  {item.badge && (
                    <Badge className='ml-auto bg-red-500 hover:bg-red-600 text-white px-2 py-0.5 text-xs font-bold rounded-full flex-shrink-0'>
                      {item.badge}
                    </Badge>
                  )}
                </>
              )}
            </Link>
          );
        })}
      </nav>

      <div className='p-3 border-t border-gray-200'>
        <div
          className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all
    ${isOpen ? 'bg-gray-50 hover:bg-gray-100' : 'hover:bg-gray-100'}
  `}>
          {/* Profile Avatar */}
          <div className='w-10 h-10 rounded-full bg-gradient-to-br from-[#22C55E] to-[#16A34A] flex items-center justify-center text-white font-semibold text-sm shadow-sm'>
            {userData ? getInitials(userData.name) : 'A'}
          </div>

          {isOpen && (
            <div className='flex-1 min-w-0 cursor-pointer'>
              <p className='text-sm font-semibold text-gray-900 truncate'>{userData?.name || 'Admin'}</p>

              <button
                onClick={handleLogout}
                className='flex items-center gap-2 text-xs cursor-pointer text-gray-600 hover:text-red-600 font-medium transition-colors'>
                <LogOut className='w-3.5 h-3.5' />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
