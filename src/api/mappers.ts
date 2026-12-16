import type { ApiClientResponse, ApiDeliveryDay, ApiShippingMethod } from "./types";
import type {
  BetelDeliveryDay,
  BetelShippingDetails,
  ClientWithDetails,
  CorreiosShippingDetails,
  Purchase,
  ShippingMethod,
} from "@/models/types";

const API_TO_LABEL: Record<ApiShippingMethod, ShippingMethod> = {
  BETEL: "Betel",
  CORREIOS: "Correios",
  TATUI: "Retirada Tatuí",
};

const LABEL_TO_API: Record<ShippingMethod, ApiShippingMethod> = {
  Betel: "BETEL",
  Correios: "CORREIOS",
  "Retirada Tatuí": "TATUI",
};

const API_DAY_TO_LABEL: Record<ApiDeliveryDay, BetelDeliveryDay> = {
  MONDAY: "Segunda-feira",
  TUESDAY: "Terça-feira",
  WEDNESDAY: "Quarta-feira",
};

const LABEL_TO_API_DAY: Record<BetelDeliveryDay, ApiDeliveryDay> = {
  "Segunda-feira": "MONDAY",
  "Terça-feira": "TUESDAY",
  "Quarta-feira": "WEDNESDAY",
};

export function toApiShippingMethod(method: ShippingMethod): ApiShippingMethod {
  return LABEL_TO_API[method] ?? "BETEL";
}

export function toShippingMethodLabel(method?: string): ShippingMethod {
  if (!method) return "Betel";
  return API_TO_LABEL[method as ApiShippingMethod] ?? (method as ShippingMethod);
}

export function toApiDeliveryDay(day: BetelDeliveryDay): ApiDeliveryDay {
  return LABEL_TO_API_DAY[day] ?? "MONDAY";
}

export function toDeliveryDayLabel(day?: string): BetelDeliveryDay {
  if (!day) return "Segunda-feira";
  return API_DAY_TO_LABEL[day as ApiDeliveryDay] ?? (day as BetelDeliveryDay);
}

export function isFinishedClient(client: {
  paymentReceived?: boolean;
  productReady?: boolean;
  labelGenerated?: boolean;
  productPosted?: boolean;
  trackingFinalized?: boolean;
}): boolean {
  return !!(
    client.paymentReceived &&
    client.productReady &&
    client.labelGenerated &&
    client.productPosted &&
    client.trackingFinalized
  );
}

export function calculateCommission(totalAmount: number): number {
  return Math.round(totalAmount * 0.08 * 100) / 100;
}

export function toLegacyClient(api: ApiClientResponse): ClientWithDetails {
  const purchases: Purchase[] = (api.purchases ?? []).map((p) => ({
    id: p.purchaseId ?? "",
    clientId: api.id ?? "",
    productId: p.productId ?? "",
    productName: p.productName ?? "Produto removido",
    quantity: p.quantity ?? 0,
    unitPrice: p.unitPrice ?? 0,
    observations: p.observations ?? undefined,
  }));

  const totalAmount = purchases.reduce(
    (sum, purchase) => sum + purchase.quantity * purchase.unitPrice,
    0
  );
  const commission = calculateCommission(totalAmount);

  let shippingDetails: CorreiosShippingDetails | BetelShippingDetails | undefined;

  if (api.shippingMethod === "CORREIOS") {
    const address = api.address ?? {};
    shippingDetails = {
      cep: address.cep ?? "",
      address: [address.street, address.number, address.complement, address.neighborhood]
        .filter(Boolean)
        .join(", "),
      city: address.city ?? "",
      state: address.state ?? "",
      shippingCost: api.shippingCost ?? 0,
      packageHeight: api.packageHeight ?? 0,
      packageLength: api.packageLength ?? 0,
      packageWidth: api.packageWidth ?? 0,
      packageWeight: api.packageWeight ?? 0,
    };
  } else if (api.shippingMethod === "BETEL") {
    shippingDetails = {
      deliveryDay: toDeliveryDayLabel(api.deliveryDay),
      deliveryDate: api.deliveryDate ?? "",
    };
  }

  return {
    id: api.id ?? "",
    version: api.version,
    name: api.name ?? "",
    phone: api.phone ?? "",
    shippingMethod: toShippingMethodLabel(api.shippingMethod),
    paymentReceived: !!api.paymentReceived,
    productReady: !!api.productReady,
    labelGenerated: !!api.labelGenerated,
    productPosted: !!api.productPosted,
    trackingFinalized: !!api.trackingFinalized,
    purchases,
    shippingDetails,
    createdAt: api.createdAt ?? new Date().toISOString(),
    totalAmount,
    commission,
  };
}
