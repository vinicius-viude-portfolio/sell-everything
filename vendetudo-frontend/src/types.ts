export type ProductStatus = 'available' | 'reserved';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  pickupMethod: string;
  status: ProductStatus;
  images: string[];
  createdAt?: string;
}
