export interface ProductCatgeoriesType {
  id: number;
  name: string;
}

export interface RoomTabItem {
  title: string;
  items: string[]
}

export interface RoomTypeItem {
  id: string,
  name: string,
  image: string,
  description: string
}

// SubSubcategories mapping based on database (same as CategoryPage)
export type SubSubcategoriesMapType = { [key: string]: string[] };
export type SubcategoryToCategory = Record<string, string>