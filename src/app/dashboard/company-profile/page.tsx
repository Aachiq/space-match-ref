'use client';
export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { trackEvent } from "@/lib/analytics";
import {
  Home, Package, Heart, MapPin, CreditCard, User, HelpCircle, MessageCircle,
  Building, ChevronRight, Loader2, Lock,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { profileService, Profile } from '@/services/profileService';
import { companyProfileService, CompanyProfile, BrandingSettings as BrandingSettingsType, TeamMember } from '@/services/companyProfile.service';
import CompanyOverview from '@/components/dashboard/CompanyOverview';
import BrandingSettingsCard from '@/components/dashboard/BrandingSettings';
import TeamManagement from '@/components/dashboard/TeamManagement';

const defaultCompanyProfile: CompanyProfile = {
  name: '', logo_url: null, industry: '', size: '', website: '', phone: '', email: '', address: '', description: '',
};

const defaultBranding: BrandingSettingsType = {
  primary_color: '#000000', secondary_color: '#d6ac60', favicon_url: null, email_signature: '',
};

export default function CompanyProfilePage() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading: authLoading } = useAuth();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [authorized, setAuthorized] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const [companyData, setCompanyData] = useState<CompanyProfile>(defaultCompanyProfile);
  const [brandingData, setBrandingData] = useState<BrandingSettingsType>(defaultBranding);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [dataLoaded, setDataLoaded] = useState(false);

  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: Home, path: '/dashboard' },
    { id: 'orders', label: 'My Orders', icon: Package, path: '/dashboard/orders' },
    { id: 'wishlist', label: 'Wishlist', icon: Heart, path: '/dashboard/wishlist' },
    { id: 'addresses', label: 'Addresses', icon: MapPin, path: '/dashboard/addresses' },
    { id: 'payment', label: 'Payment Methods', icon: CreditCard, path: '/dashboard/payment' },
    { id: 'profile', label: 'Profile Settings', icon: User, path: '/dashboard/profile' },
    { id: 'security', label: 'Security', icon: Lock, path: '/dashboard/security' },
    { id: 'company', label: 'Company Profile', icon: Building, path: '/dashboard/company-profile' },
    { id: 'support', label: 'Help & Support', icon: HelpCircle, path: '/dashboard/support' },
    { id: 'consultations', label: 'Consultations Chat', icon: MessageCircle, path: '/dashboard/consultations' },
  ];

  useEffect(() => {
    if (authLoading) return;
    const token = localStorage.getItem('access_token');
    if (!token || !user) {
      router.push('/signin');
      return;
    }

    (async () => {
      try {
        const p = await profileService.getMyProfile();
        setProfile(p);
        if (p && (p.user_type === 'admin' || p.user_type === 'manager')) {
          setAuthorized(true);
        } else {
          router.push('/dashboard');
          return;
        }
      } catch {
        router.push('/dashboard');
        return;
      } finally {
        setPageLoading(false);
      }
    })();
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!authorized) return;

    (async () => {
      try {
        const [cp, br, tm] = await Promise.allSettled([
          companyProfileService.getCompanyProfile(),
          companyProfileService.getBrandingSettings(),
          companyProfileService.getTeamMembers(),
        ]);
        if (cp.status === 'fulfilled' && cp.value) setCompanyData(cp.value);
        if (br.status === 'fulfilled' && br.value) setBrandingData(br.value);
        if (tm.status === 'fulfilled') setTeamMembers(tm.value);
      } catch {
      } finally {
        setDataLoaded(true);
      }
    })();
  }, [authorized]);

  if (authLoading || pageLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!authorized) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container-custom py-8">
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link href="/dashboard" className="hover:text-black transition-colors">Dashboard</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-gray-900 font-medium">Company Profile</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="p-4">
                {sidebarItems.map((item) => {
                  const isActive = pathname === item.path;
                  return (
                    <Link
                      key={item.id}
                      href={item.path}
                      onClick={() => {
                        const previous = sidebarItems.find((i) => pathname === i.path)?.id || null;
                        if (previous !== item.id) {
                          trackEvent('dashboard_tab_switched', {
                            tab: item.id,
                            previous_tab: previous,
                          });
                        }
                      }}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors mb-0.5 ${
                        isActive ? 'bg-black text-white' : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <item.icon className="w-4 h-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-6">
            <h1 className="text-2xl font-semibold text-gray-900">Company Profile</h1>

            {!dataLoaded ? (
              <div className="space-y-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 animate-pulse">
                    <div className="h-5 bg-gray-200 rounded w-40 mb-4" />
                    <div className="grid grid-cols-2 gap-4">
                      <div className="h-4 bg-gray-100 rounded" />
                      <div className="h-4 bg-gray-100 rounded" />
                      <div className="h-4 bg-gray-100 rounded" />
                      <div className="h-4 bg-gray-100 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <CompanyOverview data={companyData} onUpdate={setCompanyData} />
                <BrandingSettingsCard data={brandingData} onUpdate={setBrandingData} />
                <TeamManagement members={teamMembers} onUpdate={setTeamMembers} />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
