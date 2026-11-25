export type ClothingSize = "XS" | "S" | "M" | "L" | "XL" | "XXL";

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  sizes: ClothingSize[];
  imageUrl?: string;
}
