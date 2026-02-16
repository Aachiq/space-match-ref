import { useState, useEffect, useCallback } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export interface ApiResponse<T> {
  result: string;
  data: T;
  error?: string;
  meta?: {
    total?: number;
    roomType?: string;
    source?: string;
    page?: number;
    limit?: number;
    totalPages?: number;
    hasMore?: boolean;
  };
}

// Updated to match backend response
export interface SubSubcategory {
  id: string;
  name: string;
}

// Updated to match backend response
export interface Subcategory {
  id: number;
  name: string;
  image_url: string;
  subSubcategories?: SubSubcategory[];
}

// Keep for backwards compatibility
export interface Category {
  id: number;
  name: string;
  slug?: string;
  description?: string;
  image_url?: string;
  created_at?: string;
  updated_at?: string;
  subcategories?: Subcategory[];
}

// Product interface matching backend
export interface Product {
  id: string;
  name: string;
  brand?: string;
  front_png?: string;
  additional_images?: string[];
  price: number;
  retail_price?: number;
  wholesale_price?: number;
  stock_quantity: number;
  category?: string;
  subcategory?: string;
  sub_subcategory?: string;
  description?: string;
  colors?: string[];
  dimensions_l?: number;
  dimensions_w?: number;
  dimensions_h?: number;
  weight?: number;
  materials?: string;
  finish?: string;
  style?: string;
  room_type?: string;
  sku?: string;
  country_of_origin?: string;
  shipping_cost?: number;
  new_in?: boolean;
  warranty?: string;
  care_instructions?: string;
  assembly_required?: boolean;
  tag?: string;
  status?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

class ApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'ApiError';
  }
}

// Generic API fetch function
async function apiRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
  try {
    
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...options?.headers,
      },
      mode: 'cors',
      credentials: 'omit',
      ...options,
    });

    

    if (!response.ok) {
      throw new ApiError(
        `HTTP error! status: ${response.status}`,
        response.status
      );
    }

    const data = await response.json();
    
    
    // Handle backend's response format: { result: 'success', data: [...] }
    if (data && typeof data === 'object') {
      if ('result' in data && data.result === 'success' && 'data' in data) {
        
        return data.data;
      } else if ('success' in data && data.success && 'data' in data) {
        
        return data.data;
      } else if ('error' in data) {
        throw new ApiError(data.error || 'API request failed');
      }
    }
    
    // Return data as-is if no special format detected
    
    return data;
  } catch (error) {
    console.error(`❌ API request failed for ${endpoint}:`, error);
    throw error;
  }
}

// Fetch all subcategories (room types)
export async function fetchSubcategories(roomType?: string): Promise<Subcategory[]> {
  try {
    const endpoint = roomType 
      ? `/api/categories/subcategories?roomtype=${roomType}`
      : '/api/categories/subcategories';
    
    const data = await apiRequest<Subcategory[]>(endpoint);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error fetching subcategories:', error);
    throw new ApiError('Failed to fetch subcategories');
  }
}

// Fetch products by category/room type
export async function fetchProductsByCategory(category: string): Promise<Product[]> {
  try {
    
    
    let endpoint = '/api/category/all';
    
    // Map category to appropriate endpoint
    if (category !== 'all') {
      const categoryNum = parseInt(category);
      
      // Map subcategory IDs to room types
      const roomTypeMap: Record<number, string> = {
        1: 'living-room',
        2: 'bedroom',
        3: 'dining-room',
        4: 'office',
        5: 'kitchen',
        6: 'entryway',
        7: 'outdoor',
      };

      if (!isNaN(categoryNum) && roomTypeMap[categoryNum]) {
        endpoint = `/api/category/${roomTypeMap[categoryNum]}`;
      } else {
        // Assume it's a room type string
        endpoint = `/api/category/${category}`;
      }
    }
    
    const data = await apiRequest<Product[]>(endpoint);
    
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('❌ Error fetching products:', error);
    if (error instanceof ApiError && error.status === 404) {
      throw new ApiError('Products not found for this category');
    }
    throw new ApiError('Failed to fetch products');
  }
}

// Legacy function - kept for backwards compatibility
export async function fetchSubcategoriesByCategory(categoryId: string): Promise<Subcategory[]> {
  return fetchSubcategories(categoryId);
}

// Legacy function - kept for backwards compatibility
export async function fetchSubcategoriesWithFilter(categoryId?: string): Promise<Subcategory[]> {
  return fetchSubcategories(categoryId);
}

// Legacy function - returns subcategories as "categories"
export async function fetchCategories(): Promise<Category[]> {
  try {
    const subcategories = await fetchSubcategories();
    // Map subcategories to categories format
    return subcategories.map(sub => ({
      id: sub.id,
      name: sub.name,
      image_url: sub.image_url,
      subcategories: sub.subSubcategories?.map((subSub, idx) => ({
        id: parseInt(subSub.id.split('-')[1]) || idx,
        name: subSub.name,
        category_id: sub.id,
        image_url: sub.image_url,
      })) || []
    }));
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw new ApiError('Failed to fetch categories');
  }
}

// Health check endpoint
export async function healthCheck(): Promise<{ status: string; timestamp: string }> {
  try {
    const data = await apiRequest<{ status: string; timestamp: string }>('/api/health');
    return data;
  } catch (error) {
    console.error('Health check failed:', error);
    throw new ApiError('Health check failed');
  }
}

// Custom hook for subcategories
export function useSubcategories(roomType?: string) {
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSubcategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await fetchSubcategories(roomType);
      setSubcategories(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load subcategories');
    } finally {
      setLoading(false);
    }
  }, [roomType]);

  useEffect(() => {
    loadSubcategories();
  }, [loadSubcategories]);

  const refetch = useCallback(async () => {
    await loadSubcategories();
  }, [loadSubcategories]);

  return { subcategories, loading, error, refetch };
}

// Custom hook for categories (legacy - uses subcategories)
export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchCategories();
      setCategories(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const refetch = useCallback(async () => {
    await loadCategories();
  }, [loadCategories]);

  return { categories, loading, error, refetch };
}

// Custom hook for products
export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async (category: string = 'all') => {
    
    
    try {
      setLoading(true);
      setError(null);
      
      const data = await fetchProductsByCategory(category);
      
      setProducts(data);
    } catch (err) {
      console.error('❌ useProducts error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to load products';
      setError(errorMessage);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  return { products, loading, error, fetchProducts };
}

// Utility to handle API errors consistently
export function handleApiError(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  
  if (error instanceof Error) {
    return error.message;
  }
  
  return 'An unexpected error occurred';
}