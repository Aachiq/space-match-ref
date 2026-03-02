export interface CompanyProfile {
  id?: string;
  name: string;
  logo_url: string | null;
  industry: string;
  size: string;
  website: string;
  phone: string;
  email: string;
  address: string;
  description: string;
  created_at?: string;
  updated_at?: string;
}

export interface BrandingSettings {
  id?: string;
  primary_color: string;
  secondary_color: string;
  favicon_url: string | null;
  email_signature: string;
  created_at?: string;
  updated_at?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'designer' | 'vendor' | 'customer';
  created_at?: string;
  updated_at?: string;
}

class CompanyProfileService {
  private getAuthHeaders() {
    const token = localStorage.getItem('access_token');
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }

  async getCompanyProfile(): Promise<CompanyProfile | null> {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/company-profile`,
      { method: 'GET', headers: this.getAuthHeaders() }
    );
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error((await res.json()).message || 'Failed to fetch company profile');
    }
    const json = await res.json();
    return json.companyProfile ?? json.data ?? json;
  }

  async updateCompanyProfile(data: Partial<CompanyProfile>): Promise<CompanyProfile> {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/company-profile`,
      { method: 'PUT', headers: this.getAuthHeaders(), body: JSON.stringify(data) }
    );
    if (!res.ok) throw new Error((await res.json()).message || 'Failed to update company profile');
    const json = await res.json();
    return json.companyProfile ?? json.data ?? json;
  }

  async getBrandingSettings(): Promise<BrandingSettings | null> {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/company-profile/branding`,
      { method: 'GET', headers: this.getAuthHeaders() }
    );
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error((await res.json()).message || 'Failed to fetch branding settings');
    }
    const json = await res.json();
    return json.branding ?? json.data ?? json;
  }

  async updateBrandingSettings(data: Partial<BrandingSettings>): Promise<BrandingSettings> {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/company-profile/branding`,
      { method: 'PUT', headers: this.getAuthHeaders(), body: JSON.stringify(data) }
    );
    if (!res.ok) throw new Error((await res.json()).message || 'Failed to update branding settings');
    const json = await res.json();
    return json.branding ?? json.data ?? json;
  }

  async getTeamMembers(): Promise<TeamMember[]> {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/company-profile/team`,
      { method: 'GET', headers: this.getAuthHeaders() }
    );
    if (!res.ok) throw new Error((await res.json()).message || 'Failed to fetch team members');
    const json = await res.json();
    return json.members ?? json.data ?? json;
  }

  async addTeamMember(data: Omit<TeamMember, 'id' | 'created_at' | 'updated_at'>): Promise<TeamMember> {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/company-profile/team`,
      { method: 'POST', headers: this.getAuthHeaders(), body: JSON.stringify(data) }
    );
    if (!res.ok) throw new Error((await res.json()).message || 'Failed to add team member');
    const json = await res.json();
    return json.member ?? json.data ?? json;
  }

  async updateTeamMember(id: string, data: Partial<TeamMember>): Promise<TeamMember> {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/company-profile/team/${id}`,
      { method: 'PUT', headers: this.getAuthHeaders(), body: JSON.stringify(data) }
    );
    if (!res.ok) throw new Error((await res.json()).message || 'Failed to update team member');
    const json = await res.json();
    return json.member ?? json.data ?? json;
  }

  async removeTeamMember(id: string): Promise<void> {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/company-profile/team/${id}`,
      { method: 'DELETE', headers: this.getAuthHeaders() }
    );
    if (!res.ok) throw new Error((await res.json()).message || 'Failed to remove team member');
  }
}

export const companyProfileService = new CompanyProfileService();
