import type { components } from "./schema";

type Schemas = components["schemas"];

// Aliases sobre os tipos gerados de openapi/mais-papel.openapi.json (ver script generate:api).
export type ApiProduct = Schemas["ProductResponseDTO"];
export type ApiProductRequest = Schemas["ProductRequestDTO"];
export type ApiPageProduct = Schemas["PageResponseProductResponseDTO"];
export type ApiAddress = Schemas["AddressDTO"];
export type ApiPurchaseItem = Schemas["PurchaseItemDTO"];
export type ApiClientRequest = Schemas["ClientRequestDTO"];
export type ApiClientResponse = Schemas["ClientResponseDTO"];
export type ApiPurchaseDetail = Schemas["PurchaseDetailDTO"];
export type ApiStatusUpdate = Schemas["ClientStatusUpdateDTO"];
export type ApiAuthResponse = Schemas["AuthResponseDTO"];
export type ApiMe = Schemas["MeResponseDTO"];
export type ApiDashboardSummary = Schemas["DashboardSummaryDTO"];
export type ApiShippingMethodSummary = Schemas["ShippingMethodSummaryDTO"];
export type ApiReport = Schemas["ReportResponseDTO"];
export type ApiClientReport = Schemas["ClientReportDTO"];
export type ApiShippingMethodReport = Schemas["ShippingMethodReportDTO"];

export type ApiShippingMethod = NonNullable<Schemas["ClientResponseDTO"]["shippingMethod"]>;
export type ApiDeliveryDay = NonNullable<Schemas["ClientRequestDTO"]["deliveryDay"]>;
