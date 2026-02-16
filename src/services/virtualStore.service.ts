import { API_BACKEND } from "@/utils/constants";

export interface VirtualStoreData {
    id: string;
    name: string;
    description: string;
    image: string;
    rating: number;
    banner_image?: string;
    reviews: number;
    style: string;
    iframe_url: string;
}

export const getVirtualStoresService = async (): Promise<VirtualStoreData[]> => {
    try {
        const response = await fetch(
            `${API_BACKEND}/api/virtual-stores`,
            { cache: 'force-cache' }, // SSR caching
        );

        const data = await response.json();

        if (data.success && Array.isArray(data.stores)) {
            return data.stores;
        }

        return []; // fallback if API returns success=false
    } catch (error) {
        console.error('Error fetching stores:', error);
        return []; // fallback on error
    }
};

export const getVirtualStoresByIdService = async (storeId: string): Promise<VirtualStoreData | null> => {
    try {
        const response = await fetch(`${API_BACKEND}/api/virtual-stores?id=${storeId}`, {
            cache: 'force-cache'
        });

        const data = await response.json();

        if (data.success && data.store) {
            return data.store;
        }

        return null;
    } catch (error) {
        console.error('Error fetching stores:', error);
        return null;
    }
};