/**
 * Shared TypeScript domain models for Kaladarshan marketplace.
 */

export type CraftCategory =
  | 'Pottery'
  | 'Weaving'
  | 'Wood Carving'
  | 'Jewelry'
  | 'Embroidery'
  | 'Metalwork'
  | 'Paintings'
  | 'Bidriware';

export type EcoScore = 'A' | 'B' | 'C' | 'D' | 'E';

export type OrderStatus =
  | 'Placed'
  | 'Packed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type ReturnStatus =
  | 'Requested'
  | 'Pickup Scheduled'
  | 'Received'
  | 'Refunded';

export type UserRole = 'buyer' | 'artisan' | 'admin';

export interface Artisan {
  id: string;
  name: string;
  photo: string;
  coverPhoto: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  craftFamily: CraftCategory;
  specialty: string;
  story: string;
  verified: boolean;
  yearsOfExperience: number;
  salesCount: number;
  followers: number;
  workInProgressImages: string[];
  approvalStatus: 'approved' | 'pending' | 'rejected';
  partnerShopName: string;
  verificationDocName?: string;
}

export interface OwnerHistoryEvent {
  date: string;
  title: string;
  actor: string;
  location: string;
  note: string;
}

export interface OwnerHistory {
  maker: string;
  currentSeller: string;
  sellerType: 'Direct Artisan' | 'Artisan Cooperative' | 'Heritage Guild';
  verifiedProvenance: boolean;
  timeline: OwnerHistoryEvent[];
}

export interface Product {
  id: string;
  name: string;
  category: CraftCategory;
  artisanId: string;
  price: number;
  originalPrice: number;
  stock: number;
  rating: number;
  reviewCount: number;
  materials: string[];
  dimensions: string;
  careInstructions: string;
  description: string;
  descriptionHi: string;
  hoursOfWork: number;
  ecoScore: EcoScore;
  image: string;
  imageAlt?: string;
  images: string[];
  model3d: string | null;
  ownerHistory: OwnerHistory;
  isFeatured?: boolean;
  isTrending?: boolean;
  isFlashSale?: boolean;
  createdAt: string;
  salesCount: number;
  artisanSharePercent: number;
  sponsored: {
    enabled: boolean;
    dailyBudget: number;
  };
  moderationStatus: 'approved' | 'pending' | 'flagged';
}

export interface Review {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  date: string;
  text: string;
  photo?: string;
  verifiedPurchase: boolean;
}

export interface ProductQuestion {
  id: string;
  productId: string;
  question: string;
  askedBy: string;
  date: string;
  answer?: string;
  answeredBy?: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  city: string;
  quote: string;
  craftPurchased: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  pickupShopArtisanId?: string;
}

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  houseNumber?: string;
  buildingName?: string;
  road?: string;
  area?: string;
  landmark?: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  lat?: number | null;
  lng?: number | null;
  accuracy?: number | null;
  addressStatus?: string;
  isDefault: boolean;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  artisanId: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  createdAt: string;
  expectedDelivery: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  gst: number;
  discount: number;
  total: number;
  couponCode?: string;
  paymentMethod: 'Card' | 'UPI' | 'Cash on Delivery';
  shippingAddress: Omit<Address, 'id' | 'label' | 'isDefault'>;
  pickupShopName?: string;
  status: OrderStatus;
  confirmedByArtisan?: boolean;
  trackingNumber: string;
}

export interface ReturnRequest {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  reason: string;
  resolution: 'Refund' | 'Exchange';
  photoPreview?: string;
  status: ReturnStatus;
  requestedAt: string;
  notes: string;
}

export interface CustomOrderRequest {
  id: string;
  productType: CraftCategory;
  preferredArtisanId?: string;
  size: string;
  colors: string;
  budget: number;
  deadline: string;
  description: string;
  referenceImage?: string;
  status: 'Submitted' | 'Matched with Artisan' | 'In Progress';
  createdAt: string;
}

export interface BuyerMessage {
  id: string;
  artisanId: string;
  buyerName: string;
  buyerEmail: string;
  subject: string;
  message: string;
  reply?: string;
  createdAt: string;
  read: boolean;
}

export interface Coupon {
  code: string;
  discountPercent: number;
  minOrder: number;
  description: string;
  active: boolean;
}

export interface Story {
  id: string;
  title: string;
  category: 'Heritage' | 'Materials' | 'Artisan Voices' | 'Sustainability';
  author: string;
  date: string;
  readTime: string;
  image: string;
  excerpt: string;
  content: string[];
  relatedArtisanId: string;
}

export interface CraftEvent {
  id: string;
  title: string;
  type: 'Workshop' | 'Craft Fair' | 'Exhibition';
  date: string;
  time: string;
  city: string;
  venue: string;
  hostArtisanId: string;
  fee: number;
  seatsLeft: number;
  description: string;
}

export interface EventBooking {
  id: string;
  eventId: string;
  eventTitle: string;
  attendeeName: string;
  attendeeEmail: string;
  seats: number;
  bookedAt: string;
}

export interface DiscussionComment {
  id: string;
  author: string;
  date: string;
  text: string;
}

export interface DiscussionPost {
  id: string;
  title: string;
  author: string;
  city: string;
  topic: string;
  date: string;
  body: string;
  comments: DiscussionComment[];
}

export type NotificationType =
  | 'order_placed'
  | 'order_confirmed'
  | 'order_packed'
  | 'order_shipped'
  | 'order_out_for_delivery'
  | 'order_delivered'
  | 'order_cancelled'
  | 'return_requested'
  | 'return_status_changed'
  | 'refund_processed'
  | 'wishlist_price_drop'
  | 'wishlist_back_in_stock';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  link?: string;
  orderId?: string;
  productId?: string;
}

export type NotificationSettings = Record<NotificationType, boolean> & {
  soundEnabled: boolean;
  demoMode: boolean;
  artisanStories: boolean;
  workshopAlerts: boolean;
  promotionalOffers: boolean;
};

export type ArtisanApplicationStatus = 'none' | 'pending' | 'approved' | 'rejected';

export interface ArtisanApplication {
  artisanId: string;
  fullName: string;
  shopName: string;
  phone: string;
  craftFamily: CraftCategory;
  specialty: string;
  yearsOfExperience: number;
  city: string;
  state: string;
  story: string;
  photo: string;
  verificationDocName: string;
  verificationDocPreview?: string;
  submittedAt: string;
}

export interface UserProfile {
  isAuthenticated: boolean;
  role: UserRole;
  artisanId?: string;
  artisanStatus: ArtisanApplicationStatus;
  artisanApplication?: ArtisanApplication;
  name: string;
  email: string;
  phone: string;
  city: string;
  loyaltyPoints: number;
  referralCode: string;
  addresses: Address[];
  followedArtisanIds: string[];
  notifications: NotificationSettings;
}

export type LocationStatus =
  | 'not_asked'
  | 'detecting'
  | 'granted'
  | 'denied'
  | 'unavailable'
  | 'timeout'
  | 'manual';

export interface ReverseGeocodedAddress {
  house_number: string;
  road: string;
  neighbourhood: string;
  locality: string;
  city: string;
  state: string;
  postcode: string;
  formatted: string;
  provider?: 'nominatim' | 'bigdatacloud';
}

export interface UserAddressDetails {
  houseNumber: string;
  buildingName: string;
  road: string;
  area: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
}

export interface UserLocation {
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
  timestamp: number | null;
  readingsCount?: number;
  timeSinceFirstMs?: number | null;
  house_number: string;
  road: string;
  neighbourhood: string;
  locality: string;
  city: string;
  state: string;
  postcode: string;
  formattedAddress?: string;
  source: 'gps' | 'map' | 'manual' | null;
}

export interface PartnerShop {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  phone: string;
  openingHours: string;
  openHour: number;
  closeHour: number;
  craftsSold: string[];
  artisanId?: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'success' | 'warning' | 'error';
}
