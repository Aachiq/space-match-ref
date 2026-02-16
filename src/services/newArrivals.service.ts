import { Product } from "@/types";
import { API_BACKEND } from "@/utils/constants";

export const getNewArrivalsService = async (): Promise<Product[]> => {
    try {
        const response = await fetch(`${API_BACKEND}/api/nesw-arrivals`);

        if (!response.ok) {
            return [];
        }

        const result = await response.json();
        return result.data;

    } catch (err) {
        throw new Error('Failed to fetch new arrivals');
    }
}