import type { Product } from "@/lib/catalog";
import type {
  CategoryTranslations,
  ProductTranslations,
  WhatsNewTranslations,
} from "@/lib/localized-content";
export type ProfileTab = "profile" | "password";
export type ProductFields = {
  name: string;
  slug: string;
  category: string;
  cuisine: string;
  description: string;
  price: number;
  pack: string;
  weightGrams: number;
  vegetarian: boolean;
  frozen: boolean;
  badge: string | null;
  image: string;
  ingredients: string | null;
  storageInstructions: string | null;
  allergenAdvice: string | null;
  galleryImages: string[] | null;
  isActive: boolean;
};

export type ProductRecord = ProductFields & Pick<Product, "nutrition"> & {
  id: number;
  translations: ProductTranslations | null;
};

export type OrderRecord = {
  id: number;
  orderNumber: string;
  customerName: string;
  phone: string;
  deliveryAddress: string;
  requestedDeliveryAt: string;
  total: number;
  paymentMethod: string;
  status: string;
  paymentStatus: string;
  refundStatus: string | null;
  createdAt: string;
  items: { productName: string; quantity: number }[];
};

export type PromotionRecord = {
  id: number;
  title: string;
  code: string | null;
  message: string;
  enabled: boolean;
};

export type CategoryRecord = {
  id: number;
  name: string;
  slug: string;
  translations: CategoryTranslations | null;
  sortOrder: number;
  isActive: boolean;
};

export type TransactionRecord = {
  id: number;
  userId: number | null;
  orderId: number | null;
  orderNumber: string | null;
  customerName: string | null;
  transactionId: string;
  transactionName: string | null;
  paymentGateway: string | null;
  types: string | null;
  amount: number;
  currency: string | null;
  status: string;
  response: string | null;
  failureReason: string | null;
  paidAt: string | null;
  provider: "phonepe" | "razorpay" | "cod" | "manual";
  type: "payment" | "refund";
  providerTransactionId: string | null;
  metadata: Record<string, unknown> | null;
  paymentMode: string | null;
  upiId: string | null;
  utr: string | null;
  bankId: string | null;
  bankName: string | null;
  cardType: string | null;
  cardNetwork: string | null;
  cardLast4: string | null;
  gatewayOrderId: string | null;
  gatewayPaymentId: string | null;
  errorCode: string | null;
  requestPayload: Record<string, unknown> | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ProductReviewRecord = {
  id: number;
  productId: number;
  productName: string;
  reviewerName: string;
  rating: number;
  comment: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
};

export type Section =
  | "Dashboard"
  | "Products"
  | "Categories"
  | "Orders"
  | "Reviews"
  | "Transactions"
  | "Promotions"
  | "What's New"
  | "Profile"
    | "Why Us" | "About Us" | "FAQ"
  | "Settings";

export type RequestResult<T> = T & { error?: string };

export type WhatsNewRecord = {
  id: number;
  title: string;
  description: string;
  translations: WhatsNewTranslations | null;
  version: string | null;
  releasedAt: string;
  isPublished: boolean;
  createdAt?: string;
  updatedAt?: string;
};