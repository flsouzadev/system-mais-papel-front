
export interface Product {
  id: string;
  name: string;
  price: number;
}

export type ShippingMethod = 'Betel' | 'Correios' | 'Retirada Tatuí';
export type BetelDeliveryDay = 'Segunda-feira' | 'Terça-feira' | 'Quarta-feira';

export interface ShippingDetails {
  // Base interface for shipping details
}

export interface CorreiosShippingDetails extends ShippingDetails {
  cep: string;
  address: string;
  city: string;
  state: string;
  shippingCost: number;
  packageHeight: number;
  packageLength: number;
  packageWidth: number;
  packageWeight: number;
}

export interface BetelShippingDetails extends ShippingDetails {
  deliveryDay: BetelDeliveryDay;
  deliveryDate: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  shippingMethod: ShippingMethod;
  labelGenerated: boolean;
  productPosted: boolean;
  trackingFinalized: boolean;
  purchases: Purchase[];
  shippingDetails?: CorreiosShippingDetails | BetelShippingDetails;
  createdAt: string; // Add createdAt field for date filtering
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
