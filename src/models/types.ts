
export interface Product {
  id: string;
  name: string;
  price: number;
}

export type ShippingMethod = 'Betel' | 'Correios' | 'Retirada Tatuí';

export interface Client {
  id: string;
  name: string;
  phone: string;
  shippingMethod: ShippingMethod;
  labelGenerated: boolean;
  productPosted: boolean;
  trackingFinalized: boolean;
  purchases: Purchase[];
}

export interface Purchase {
  id: string;
  clientId: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface ClientWithDetails extends Client {
  totalAmount: number;
  commission: number;
}
