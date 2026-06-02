"use client"
import { createContext, useContext, useReducer, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { API_BACKEND } from '@/utils/constants';

// Wishlist Types
interface WishlistItem {
  id: string;
  type: 'product' | 'room-style' | 'designer-collection' | 'design-look';
  product_id?: string;  // Changed from productId
  room_style_id?: string;  // Changed from roomStyleId
  designer_collection_id?: string;  // Changed from designerCollectionId
  look_id?: string;  // Changed from lookId
  name: string;
  designer: string;
  price: number | string;
  originalPrice?: number;
  image: string | null;
  selectedColor?: {
    name: string;
    hex: string;
  };
  category?: string;
  subcategory?: string;
  style?: string;
  roomType?: string;
  addedAt?: Date;
  source?: 'designer' | 'site';
  sourceDesignerId?: string;
  description?: string;
  inStock?: boolean;
  rating?: number;
  reviews?: number;
  created_at?: string;
  updated_at?: string;
  collectionName?: string;
  collectionId?: string;
  product: {
    id: string,
    slug: string,
    public_id: string
  }
}

interface WishlistState {
  items: WishlistItem[];
  itemCount: number;
  loading: boolean;
}

interface WishlistContextType {
  wishlist: WishlistState;
  addToWishlist: (item: Omit<WishlistItem, 'id' | 'addedAt'>, skipAuthCheck?: boolean) => Promise<{ success: boolean; requiresAuth?: boolean; error?: string }>;
  removeFromWishlist: (itemId: string) => Promise<void>;
  clearWishlist: () => Promise<void>;
  isInWishlist: (id: string, type?: string) => boolean;
  getWishlistItemCount: () => number;
  refreshWishlist: () => Promise<void>;
}

type WishlistAction =
  | { type: 'SET_ITEMS'; payload: WishlistItem[] }
  | { type: 'ADD_ITEM'; payload: WishlistItem }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'CLEAR_WISHLIST' }
  | { type: 'SET_LOADING'; payload: boolean };

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

function wishlistReducer(state: WishlistState, action: WishlistAction): WishlistState {
  switch (action.type) {
    case 'SET_ITEMS': {
      return {
        ...state,
        items: action.payload,
        itemCount: action.payload.length,
        loading: false,
      };
    }

    case 'ADD_ITEM': {
      // Check if item already exists
      const exists = state.items.some(item => item.id === action.payload.id);
      if (exists) {
        return state;
      }

      const newState = {
        ...state,
        items: [...state.items, action.payload],
        itemCount: state.itemCount + 1,
      };
      return newState;
    }

    case 'REMOVE_ITEM': {
      const newItems = state.items.filter(item => item.id !== action.payload);
      const newState = {
        ...state,
        items: newItems,
        itemCount: newItems.length,
      };
      return newState;
    }

    case 'CLEAR_WISHLIST': {
      return {
        ...state,
        items: [],
        itemCount: 0,
      };
    }

    case 'SET_LOADING': {
      return {
        ...state,
        loading: action.payload,
      };
    }

    default:
      return state;
  }
}

const initialState: WishlistState = {
  items: [],
  itemCount: 0,
  loading: true,
};

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [wishlist, dispatch] = useReducer(wishlistReducer, initialState);
  const { isAuthenticated, user } = useAuth();
  const [isInitialized, setIsInitialized] = useState(false);

  // Fetch wishlist from database
  const fetchWishlist = async () => {
    if (!isAuthenticated) {
      dispatch({ type: 'SET_ITEMS', payload: [] });
      setIsInitialized(true);
      return;
    }

    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const token = localStorage.getItem('access_token');
      
      if (!token) {
        dispatch({ type: 'SET_ITEMS', payload: [] });
        return;
      }

      const response = await fetch(`${API_BACKEND}/api/wishlist`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        const items = (data.items || []).map((item: any) => ({
          ...item,
          addedAt: new Date(item.created_at),
        }));
        dispatch({ type: 'SET_ITEMS', payload: items });
      } else {
        console.error('Failed to fetch wishlist');
        dispatch({ type: 'SET_ITEMS', payload: [] });
      }
    } catch (error) {
      console.error('Error fetching wishlist:', error);
      dispatch({ type: 'SET_ITEMS', payload: [] });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
      setIsInitialized(true);
    }
  };

  // Refresh wishlist (public method)
  const refreshWishlist = async () => {
    await fetchWishlist();
  };

  // Load wishlist when user authenticates
  useEffect(() => {
    if (isAuthenticated && user) {
      fetchWishlist();
    } else {
      dispatch({ type: 'SET_ITEMS', payload: [] });
      setIsInitialized(true);
    }
  }, [isAuthenticated, user]);

  const addToWishlist = async (
    item: Omit<WishlistItem, 'id' | 'addedAt'>,
    skipAuthCheck: boolean = false
  ): Promise<{ success: boolean; requiresAuth?: boolean; error?: string }> => {
    if (!skipAuthCheck && !isAuthenticated) {
      return { success: false, requiresAuth: true };
    }

    try {
      const token = localStorage.getItem('access_token');
      
      if (!token) {
        return { success: false, requiresAuth: true };
      }

      const response = await fetch(`${API_BACKEND}/api/wishlist`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(item),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        const newItem = {
          ...data.item,
          addedAt: new Date(data.item.created_at),
        };
        dispatch({ type: 'ADD_ITEM', payload: newItem });
        return { success: true };
      } else if (data.alreadyExists) {
        return { success: false, error: 'Item already in wishlist' };
      } else {
        return { success: false, error: data.error || 'Failed to add item to wishlist' };
      }
    } catch (error) {
      console.error('Error adding to wishlist:', error);
      return { success: false, error: 'Network error occurred' };
    }
  };

  const removeFromWishlist = async (itemId: string) => {
    if (!isAuthenticated) {
      console.error('Must be authenticated to remove from wishlist');
      return;
    }

    try {
      const token = localStorage.getItem('access_token');
      
      if (!token) {
        console.error('No auth token found');
        return;
      }

      // Optimistically update UI first
      dispatch({ type: 'REMOVE_ITEM', payload: itemId });

      const response = await fetch(`${API_BACKEND}/api/wishlist?id=${itemId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
      } else {
        console.error('Failed to remove, reverting...');
        // If failed, refresh to get correct state
        await fetchWishlist();
      }
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      // If error, refresh to get correct state
      await fetchWishlist();
    }
  };

  const clearWishlist = async () => {
    if (!isAuthenticated) {
      console.error('Must be authenticated to clear wishlist');
      return;
    }

    try {
      const token = localStorage.getItem('access_token');
      
      if (!token) {
        console.error('No auth token found');
        return;
      }

      const response = await fetch(`${API_BACKEND}/api/wishlist/clear`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        dispatch({ type: 'CLEAR_WISHLIST' });
      } else {
        console.error('Failed to clear wishlist');
      }
    } catch (error) {
      console.error('Error clearing wishlist:', error);
    }
  };

  const isInWishlist = (id: string, type: string = 'product') => {
    if (!id) {
      console.warn('isInWishlist called with undefined or empty id');
      return false;
    }

    if (!['product', 'room-style', 'designer-collection', 'design-look'].includes(type)) {
      console.warn(`Invalid type provided to isInWishlist: ${type}. Defaulting to 'product'`);
      type = 'product';
    }

    const found = wishlist.items.some(item => {
      switch (type) {
        case 'product':
          // Database uses snake_case: product_id
          return item.product_id === id && item.type === 'product';
        case 'room-style':
          // Database uses snake_case: room_style_id
          return item.room_style_id === id && item.type === 'room-style';
        case 'designer-collection':
          // Database uses snake_case: designer_collection_id
          return item.designer_collection_id === id && item.type === 'designer-collection';
        case 'design-look':
          // Database uses snake_case: look_id
          return item.look_id === id && item.type === 'design-look';
        default:
          return false;
      }
    });

    return found;
  };

  const getWishlistItemCount = () => wishlist.itemCount;

  return (
    <WishlistContext.Provider value={{
      wishlist,
      addToWishlist,
      removeFromWishlist,
      clearWishlist,
      isInWishlist,
      getWishlistItemCount,
      refreshWishlist,
    }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};