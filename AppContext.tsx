import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
} from 'react';
import {
  getInitialArtisans,
  getInitialProducts,
} from '../services/marketplaceService.js';
import {
  INITIAL_BUYER_MESSAGES,
  INITIAL_COUPONS,
  INITIAL_DISCUSSIONS,
  INITIAL_EVENTS,
  INITIAL_ORDERS,
  INITIAL_QUESTIONS,
  INITIAL_RETURNS,
  INITIAL_REVIEWS,
} from '../data/reviewsAndQA';
import {
  Address,
  Artisan,
  ArtisanApplication,
  ArtisanApplicationStatus,
  BuyerMessage,
  CartItem,
  Coupon,
  CraftEvent,
  CustomOrderRequest,
  DiscussionComment,
  DiscussionPost,
  EventBooking,
  LocationStatus,
  Order,
  OrderStatus,
  Product,
  ProductQuestion,
  ReturnRequest,
  ReturnStatus,
  Review,
  ToastMessage,
  UserAddressDetails,
  UserLocation,
  UserProfile,
  UserRole,
} from '../types';

/**
 * Global React state store (Context + useReducer) for Kaladarshan.
 * Strictly keeps all cart, wishlist, user, order, artisan, and admin state in memory (no localStorage/sessionStorage).
 */

export interface HeroBannerConfig {
  headline: string;
  subheadline: string;
  ctaLabel: string;
  announcementText: string;
  flashSaleActive: boolean;
  flashSaleTitle: string;
}

export interface AppState {
  theme: 'light' | 'dark';
  language: 'en' | 'hi';
  userLocation: UserLocation;
  locationStatus: LocationStatus;
  locationError: string | null;
  locationDetecting: boolean;
  locationProgress: string | null;
  addressLoading: boolean;
  addressError: string | null;
  userAddressDetails: UserAddressDetails;
  selectedPickupShopId: string | null;
  user: UserProfile;
  activeArtisanId: string;
  cart: CartItem[];
  appliedCouponCode: string | null;
  wishlist: string[];
  recentlyViewed: string[];
  orders: Order[];
  returns: ReturnRequest[];
  customOrders: CustomOrderRequest[];
  products: Product[];
  artisans: Artisan[];
  reviews: Review[];
  questions: ProductQuestion[];
  coupons: Coupon[];
  commissionRate: number;
  heroBanner: HeroBannerConfig;
  buyerMessages: BuyerMessage[];
  events: CraftEvent[];
  eventBookings: EventBooking[];
  discussions: DiscussionPost[];
  toasts: ToastMessage[];
  newsletterEmails: string[];
}

const initialUser: UserProfile = {
  isAuthenticated: false,
  role: 'buyer',
  artisanStatus: 'none',
  name: 'Aditi Rao',
  email: 'aditi.rao@example.in',
  phone: '+91 98450 11223',
  city: '',
  loyaltyPoints: 420,
  referralCode: 'ADITI-CRAFT-2026',
  addresses: [],
  followedArtisanIds: ['art-1', 'art-2'],
  notifications: {
    soundEnabled: true,
    demoMode: false,
    order_placed: true,
    order_confirmed: true,
    order_packed: true,
    order_shipped: true,
    order_out_for_delivery: true,
    order_delivered: true,
    order_cancelled: true,
    return_requested: true,
    return_status_changed: true,
    refund_processed: true,
    wishlist_price_drop: true,
    wishlist_back_in_stock: true,
    artisanStories: true,
    workshopAlerts: true,
    promotionalOffers: false,
  },
};

const initialState: AppState = {
  theme: 'light',
  language: 'en',
  userLocation: {
    lat: null,
    lng: null,
    accuracy: null,
    timestamp: null,
    readingsCount: 0,
    timeSinceFirstMs: null,
    house_number: '',
    road: '',
    neighbourhood: '',
    locality: '',
    city: '',
    state: '',
    postcode: '',
    formattedAddress: '',
    source: null,
  },
  locationStatus: 'not_asked',
  locationError: null,
  locationDetecting: false,
  locationProgress: null,
  addressLoading: false,
  addressError: null,
  userAddressDetails: {
    houseNumber: '',
    buildingName: '',
    road: '',
    area: '',
    landmark: '',
    city: '',
    state: '',
    pincode: '',
  },
  selectedPickupShopId: null,
  user: initialUser,
  activeArtisanId: 'art-1',
  cart: [
    { productId: 'prod-1', quantity: 1 },
  ],
  appliedCouponCode: null,
  wishlist: ['prod-7', 'prod-13', 'prod-31'],
  recentlyViewed: ['prod-1', 'prod-7'],
  orders: INITIAL_ORDERS,
  returns: INITIAL_RETURNS,
  customOrders: [],
  products: getInitialProducts(),
  artisans: getInitialArtisans(),
  reviews: INITIAL_REVIEWS,
  questions: INITIAL_QUESTIONS,
  coupons: INITIAL_COUPONS,
  commissionRate: 10,
  heroBanner: {
    headline: 'Every piece has a maker',
    subheadline:
      'Discover museum-grade Indian pottery, handloom weaves, carved timber, and heritage metalwork—complete with maker stories, studio hours, and verified ownership provenance.',
    ctaLabel: 'Shop Now',
    announcementText:
      'Winter Craft Guild Dispatch · Complimentary insured shipping above ₹2,500 · Use CRAFT10 for 10% off',
    flashSaleActive: true,
    flashSaleTitle: 'Heritage Kiln & Loom Showcase — 15% Off Selected Pieces',
  },
  buyerMessages: INITIAL_BUYER_MESSAGES,
  events: INITIAL_EVENTS,
  eventBookings: [],
  discussions: INITIAL_DISCUSSIONS,
  toasts: [],
  newsletterEmails: [],
};

type Action =
  | { type: 'TOGGLE_THEME' }
  | { type: 'SET_LANGUAGE'; payload: 'en' | 'hi' }
  | { type: 'SET_LOCATION'; payload: UserLocation }
  | {
      type: 'SET_LOCATION_STATE';
      payload: {
        userLocation?: UserLocation;
        locationStatus?: LocationStatus;
        locationError?: string | null;
        locationDetecting?: boolean;
        locationProgress?: string | null;
        addressLoading?: boolean;
        addressError?: string | null;
        userAddressDetails?: UserAddressDetails;
      };
    }
  | { type: 'SET_ADDRESS_DETAILS'; payload: Partial<UserAddressDetails> }
  | { type: 'SAVE_LOCATION_ADDRESS'; payload: Address }
  | { type: 'SET_SELECTED_PICKUP_SHOP'; payload: string | null }
  | { type: 'ADD_TO_CART'; payload: { productId: string; quantity?: number; pickupShopArtisanId?: string } }
  | { type: 'UPDATE_CART_QTY'; payload: { productId: string; quantity: number } }
  | { type: 'SET_CART_PICKUP'; payload: { productId: string; pickupShopArtisanId?: string } }
  | { type: 'REMOVE_FROM_CART'; payload: string }
  | { type: 'CLEAR_CART' }
  | { type: 'APPLY_COUPON'; payload: string | null }
  | { type: 'TOGGLE_WISHLIST'; payload: string }
  | { type: 'RECORD_RECENTLY_VIEWED'; payload: string }
  | { type: 'PLACE_ORDER'; payload: Order }
  | { type: 'CONFIRM_ORDER'; payload: string }
  | { type: 'UPDATE_ORDER_STATUS'; payload: { orderId: string; status: OrderStatus } }
  | { type: 'APPLY_SIMULATED_PRICE_DROP'; payload: { productId: string; newPrice: number } }
  | { type: 'SUBMIT_RETURN'; payload: ReturnRequest }
  | { type: 'UPDATE_RETURN_STATUS'; payload: { returnId: string; status: ReturnStatus } }
  | { type: 'SUBMIT_CUSTOM_ORDER'; payload: CustomOrderRequest }
  | { type: 'LOGIN_USER'; payload: { name: string; email: string; role?: UserRole } }
  | { type: 'LOGOUT_USER' }
  | {
      type: 'SET_USER_ROLE';
      payload: {
        role: UserRole;
        artisanStatus?: ArtisanApplicationStatus;
        artisanId?: string;
      };
    }
  | {
      type: 'SUBMIT_ARTISAN_APPLICATION';
      payload: { artisan: Artisan; application: ArtisanApplication };
    }
  | {
      type: 'SYNC_AUTH_USER';
      payload: {
        isAuthenticated: boolean;
        role: UserRole;
        artisanStatus: ArtisanApplicationStatus;
        artisanId?: string;
        name: string;
        email: string;
        phone: string;
        city: string;
      };
    }
  | { type: 'UPDATE_USER_PROFILE'; payload: Partial<UserProfile> }
  | { type: 'ADD_ADDRESS'; payload: Address }
  | { type: 'REMOVE_ADDRESS'; payload: string }
  | { type: 'SET_DEFAULT_ADDRESS'; payload: string }
  | { type: 'TOGGLE_FOLLOW_ARTISAN'; payload: string }
  | { type: 'SET_ACTIVE_ARTISAN'; payload: string }
  | { type: 'ADD_PRODUCT'; payload: Product }
  | { type: 'UPDATE_PRODUCT'; payload: Product }
  | { type: 'DELETE_PRODUCT'; payload: string }
  | { type: 'TOGGLE_SPONSORED'; payload: { productId: string; enabled: boolean; dailyBudget: number } }
  | { type: 'MODERATE_PRODUCT'; payload: { productId: string; status: Product['moderationStatus'] } }
  | { type: 'VERIFY_OWNERSHIP'; payload: { productId: string; verified: boolean } }
  | { type: 'APPROVE_ARTISAN'; payload: { artisanId: string; status: 'approved' | 'rejected' } }
  | { type: 'ADD_REVIEW'; payload: Review }
  | { type: 'ADD_QUESTION'; payload: ProductQuestion }
  | { type: 'SEND_BUYER_MESSAGE'; payload: BuyerMessage }
  | { type: 'REPLY_BUYER_MESSAGE'; payload: { messageId: string; reply: string } }
  | { type: 'UPDATE_HERO_BANNER'; payload: Partial<HeroBannerConfig> }
  | { type: 'CREATE_COUPON'; payload: Coupon }
  | { type: 'TOGGLE_COUPON'; payload: string }
  | { type: 'SET_COMMISSION_RATE'; payload: number }
  | { type: 'BOOK_EVENT'; payload: EventBooking }
  | { type: 'ADD_DISCUSSION_POST'; payload: DiscussionPost }
  | { type: 'ADD_DISCUSSION_COMMENT'; payload: { postId: string; comment: DiscussionComment } }
  | { type: 'ADD_NEWSLETTER_EMAIL'; payload: string }
  | { type: 'ADD_TOAST'; payload: ToastMessage }
  | { type: 'REMOVE_TOAST'; payload: string };

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'light' ? 'dark' : 'light' };

    case 'SET_LANGUAGE':
      return { ...state, language: action.payload };

    case 'SET_LOCATION':
      return { ...state, userLocation: action.payload };

    case 'SET_LOCATION_STATE':
      return {
        ...state,
        userLocation: action.payload.userLocation ?? state.userLocation,
        locationStatus: action.payload.locationStatus ?? state.locationStatus,
        locationError:
          action.payload.locationError !== undefined
            ? action.payload.locationError
            : state.locationError,
        locationDetecting:
          action.payload.locationDetecting !== undefined
            ? action.payload.locationDetecting
            : state.locationDetecting,
        locationProgress:
          action.payload.locationProgress !== undefined
            ? action.payload.locationProgress
            : state.locationProgress,
        addressLoading:
          action.payload.addressLoading !== undefined
            ? action.payload.addressLoading
            : state.addressLoading,
        addressError:
          action.payload.addressError !== undefined
            ? action.payload.addressError
            : state.addressError,
        userAddressDetails:
          action.payload.userAddressDetails ?? state.userAddressDetails,
      };

    case 'SET_ADDRESS_DETAILS':
      return {
        ...state,
        userAddressDetails: {
          ...state.userAddressDetails,
          ...action.payload,
        },
      };

    case 'SAVE_LOCATION_ADDRESS': {
      const incoming = action.payload;
      const existing = state.user.addresses.filter((a) => a.id !== incoming.id);
      const updatedAddresses = [
        { ...incoming, isDefault: true },
        ...existing.map((a) => ({ ...a, isDefault: false })),
      ];
      return {
        ...state,
        userAddressDetails: {
          houseNumber: incoming.houseNumber ?? state.userAddressDetails.houseNumber,
          buildingName: incoming.buildingName ?? state.userAddressDetails.buildingName,
          road: incoming.road ?? state.userAddressDetails.road,
          area: incoming.area ?? state.userAddressDetails.area,
          landmark: incoming.landmark ?? state.userAddressDetails.landmark,
          city: incoming.city || state.userAddressDetails.city,
          state: incoming.state || state.userAddressDetails.state,
          pincode: incoming.pincode || state.userAddressDetails.pincode,
        },
        user: {
          ...state.user,
          city: incoming.city || state.user.city,
          addresses: updatedAddresses,
        },
      };
    }

    case 'SET_SELECTED_PICKUP_SHOP':
      return { ...state, selectedPickupShopId: action.payload };

    case 'ADD_TO_CART': {
      const qty = action.payload.quantity ?? 1;
      const existing = state.cart.find(
        (item) => item.productId === action.payload.productId
      );
      if (existing) {
        return {
          ...state,
          cart: state.cart.map((item) =>
            item.productId === action.payload.productId
              ? {
                  ...item,
                  quantity: item.quantity + qty,
                  pickupShopArtisanId:
                    action.payload.pickupShopArtisanId ??
                    item.pickupShopArtisanId,
                }
              : item
          ),
        };
      }
      return {
        ...state,
        cart: [
          ...state.cart,
          {
            productId: action.payload.productId,
            quantity: qty,
            pickupShopArtisanId: action.payload.pickupShopArtisanId,
          },
        ],
      };
    }

    case 'UPDATE_CART_QTY':
      if (action.payload.quantity <= 0) {
        return {
          ...state,
          cart: state.cart.filter(
            (i) => i.productId !== action.payload.productId
          ),
        };
      }
      return {
        ...state,
        cart: state.cart.map((item) =>
          item.productId === action.payload.productId
            ? { ...item, quantity: action.payload.quantity }
            : item
        ),
      };

    case 'SET_CART_PICKUP':
      return {
        ...state,
        cart: state.cart.map((item) =>
          item.productId === action.payload.productId
            ? { ...item, pickupShopArtisanId: action.payload.pickupShopArtisanId }
            : item
        ),
      };

    case 'REMOVE_FROM_CART':
      return {
        ...state,
        cart: state.cart.filter((item) => item.productId !== action.payload),
      };

    case 'CLEAR_CART':
      return { ...state, cart: [], appliedCouponCode: null };

    case 'APPLY_COUPON':
      return { ...state, appliedCouponCode: action.payload };

    case 'TOGGLE_WISHLIST': {
      const exists = state.wishlist.includes(action.payload);
      return {
        ...state,
        wishlist: exists
          ? state.wishlist.filter((id) => id !== action.payload)
          : [action.payload, ...state.wishlist],
      };
    }

    case 'RECORD_RECENTLY_VIEWED': {
      const filtered = state.recentlyViewed.filter(
        (id) => id !== action.payload
      );
      return {
        ...state,
        recentlyViewed: [action.payload, ...filtered].slice(0, 8),
      };
    }

    case 'PLACE_ORDER': {
      // Deduct stock, increment product & artisan sales counts, award loyalty points
      const updatedProducts = state.products.map((prod) => {
        const ordered = action.payload.items.find(
          (i) => i.productId === prod.id
        );
        if (!ordered) return prod;
        return {
          ...prod,
          stock: Math.max(0, prod.stock - ordered.quantity),
          salesCount: prod.salesCount + ordered.quantity,
        };
      });

      const artisanIncrement = new Map<string, number>();
      for (const item of action.payload.items) {
        artisanIncrement.set(
          item.artisanId,
          (artisanIncrement.get(item.artisanId) || 0) + item.quantity
        );
      }

      const updatedArtisans = state.artisans.map((art) => {
        const inc = artisanIncrement.get(art.id);
        return inc ? { ...art, salesCount: art.salesCount + inc } : art;
      });

      const earnedPoints = Math.round(action.payload.total / 50);

      return {
        ...state,
        orders: [action.payload, ...state.orders],
        products: updatedProducts,
        artisans: updatedArtisans,
        cart: [],
        appliedCouponCode: null,
        user: {
          ...state.user,
          loyaltyPoints: state.user.loyaltyPoints + earnedPoints,
        },
      };
    }

    case 'CONFIRM_ORDER':
      return {
        ...state,
        orders: state.orders.map((ord) =>
          ord.id === action.payload
            ? { ...ord, confirmedByArtisan: true }
            : ord
        ),
      };

    case 'UPDATE_ORDER_STATUS':
      return {
        ...state,
        orders: state.orders.map((ord) =>
          ord.id === action.payload.orderId
            ? {
                ...ord,
                status: action.payload.status,
                confirmedByArtisan:
                  action.payload.status === 'Cancelled'
                    ? ord.confirmedByArtisan
                    : ord.confirmedByArtisan || action.payload.status !== 'Placed',
              }
            : ord
        ),
      };

    case 'APPLY_SIMULATED_PRICE_DROP':
      return {
        ...state,
        products: state.products.map((prod) =>
          prod.id === action.payload.productId
            ? {
                ...prod,
                originalPrice: Math.max(prod.originalPrice, prod.price),
                price: action.payload.newPrice,
              }
            : prod
        ),
      };

    case 'SUBMIT_RETURN':
      return { ...state, returns: [action.payload, ...state.returns] };

    case 'UPDATE_RETURN_STATUS':
      return {
        ...state,
        returns: state.returns.map((ret) =>
          ret.id === action.payload.returnId
            ? { ...ret, status: action.payload.status }
            : ret
        ),
      };

    case 'SUBMIT_CUSTOM_ORDER':
      return {
        ...state,
        customOrders: [action.payload, ...state.customOrders],
      };

    case 'LOGIN_USER':
      return {
        ...state,
        user: {
          ...state.user,
          isAuthenticated: true,
          name: action.payload.name,
          email: action.payload.email,
          role: action.payload.role ?? state.user.role,
        },
      };

    case 'LOGOUT_USER':
      return {
        ...state,
        user: {
          ...state.user,
          isAuthenticated: false,
          role: 'buyer',
          artisanStatus: 'none',
          artisanId: undefined,
        },
      };

    case 'SYNC_AUTH_USER':
      return {
        ...state,
        activeArtisanId:
          action.payload.role === 'artisan' && action.payload.artisanId
            ? action.payload.artisanId
            : state.activeArtisanId,
        user: {
          ...state.user,
          isAuthenticated: action.payload.isAuthenticated,
          role: action.payload.role,
          artisanStatus: action.payload.artisanStatus,
          artisanId: action.payload.artisanId,
          name: action.payload.name,
          email: action.payload.email,
          phone: action.payload.phone,
          city: action.payload.city,
        },
      };

    case 'SET_USER_ROLE': {
      const nextRole = action.payload.role;
      let nextStatus: ArtisanApplicationStatus =
        action.payload.artisanStatus ??
        (nextRole === 'artisan' ? 'approved' : 'none');

      let nextArtisanId = action.payload.artisanId ?? state.user.artisanId;
      if (nextRole === 'artisan') {
        if (nextStatus === 'pending') {
          const ownPending = state.user.artisanId
            ? state.artisans.find(
                (a) => a.id === state.user.artisanId && a.approvalStatus === 'pending'
              )
            : undefined;
          nextArtisanId =
            action.payload.artisanId ||
            ownPending?.id ||
            state.artisans.find((a) => a.approvalStatus === 'pending')?.id ||
            'art-pending-1';
        } else if (nextStatus === 'approved') {
          const ownApproved = state.user.artisanId
            ? state.artisans.find(
                (a) => a.id === state.user.artisanId && a.approvalStatus === 'approved'
              )
            : undefined;
          nextArtisanId =
            action.payload.artisanId ||
            ownApproved?.id ||
            state.artisans.find((a) => a.approvalStatus === 'approved')?.id ||
            'art-1';
        }
      } else {
        if (!action.payload.artisanStatus) {
          nextStatus = state.user.artisanApplication
            ? (state.artisans.find((a) => a.id === state.user.artisanId)
                ?.approvalStatus ?? state.user.artisanStatus)
            : 'none';
        }
      }

      return {
        ...state,
        activeArtisanId:
          nextRole === 'artisan' && nextArtisanId
            ? nextArtisanId
            : state.activeArtisanId,
        user: {
          ...state.user,
          role: nextRole,
          artisanStatus: nextStatus,
          artisanId: nextArtisanId,
        },
      };
    }

    case 'SUBMIT_ARTISAN_APPLICATION': {
      const { artisan, application } = action.payload;
      const exists = state.artisans.some((a) => a.id === artisan.id);
      const updatedArtisans = exists
        ? state.artisans.map((a) => (a.id === artisan.id ? artisan : a))
        : [artisan, ...state.artisans];

      return {
        ...state,
        artisans: updatedArtisans,
        activeArtisanId: artisan.id,
        user: {
          ...state.user,
          role: 'artisan',
          artisanId: artisan.id,
          artisanStatus: 'pending',
          artisanApplication: application,
        },
      };
    }

    case 'UPDATE_USER_PROFILE':
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };

    case 'ADD_ADDRESS': {
      const makeDefault =
        action.payload.isDefault || state.user.addresses.length === 0;
      const existing = makeDefault
        ? state.user.addresses.map((a) => ({ ...a, isDefault: false }))
        : state.user.addresses;
      return {
        ...state,
        user: {
          ...state.user,
          addresses: [...existing, { ...action.payload, isDefault: makeDefault }],
        },
      };
    }

    case 'REMOVE_ADDRESS':
      return {
        ...state,
        user: {
          ...state.user,
          addresses: state.user.addresses.filter((a) => a.id !== action.payload),
        },
      };

    case 'SET_DEFAULT_ADDRESS':
      return {
        ...state,
        user: {
          ...state.user,
          addresses: state.user.addresses.map((a) => ({
            ...a,
            isDefault: a.id === action.payload,
          })),
        },
      };

    case 'TOGGLE_FOLLOW_ARTISAN': {
      const following = state.user.followedArtisanIds.includes(action.payload);
      return {
        ...state,
        user: {
          ...state.user,
          followedArtisanIds: following
            ? state.user.followedArtisanIds.filter((id) => id !== action.payload)
            : [...state.user.followedArtisanIds, action.payload],
        },
        artisans: state.artisans.map((art) =>
          art.id === action.payload
            ? {
                ...art,
                followers: Math.max(0, art.followers + (following ? -1 : 1)),
              }
            : art
        ),
      };
    }

    case 'SET_ACTIVE_ARTISAN':
      return { ...state, activeArtisanId: action.payload };

    case 'ADD_PRODUCT':
      return { ...state, products: [action.payload, ...state.products] };

    case 'UPDATE_PRODUCT':
      return {
        ...state,
        products: state.products.map((p) =>
          p.id === action.payload.id ? action.payload : p
        ),
      };

    case 'DELETE_PRODUCT':
      return {
        ...state,
        products: state.products.filter((p) => p.id !== action.payload),
        cart: state.cart.filter((c) => c.productId !== action.payload),
      };

    case 'TOGGLE_SPONSORED':
      return {
        ...state,
        products: state.products.map((p) =>
          p.id === action.payload.productId
            ? {
                ...p,
                sponsored: {
                  enabled: action.payload.enabled,
                  dailyBudget: action.payload.dailyBudget,
                },
              }
            : p
        ),
      };

    case 'MODERATE_PRODUCT':
      return {
        ...state,
        products: state.products.map((p) =>
          p.id === action.payload.productId
            ? { ...p, moderationStatus: action.payload.status }
            : p
        ),
      };

    case 'VERIFY_OWNERSHIP':
      return {
        ...state,
        products: state.products.map((p) =>
          p.id === action.payload.productId
            ? {
                ...p,
                ownerHistory: {
                  ...p.ownerHistory,
                  verifiedProvenance: action.payload.verified,
                },
              }
            : p
        ),
      };

    case 'APPROVE_ARTISAN':
      return {
        ...state,
        artisans: state.artisans.map((a) =>
          a.id === action.payload.artisanId
            ? {
                ...a,
                approvalStatus: action.payload.status,
                verified: action.payload.status === 'approved',
              }
            : a
        ),
        user:
          state.user.artisanId === action.payload.artisanId
            ? {
                ...state.user,
                role:
                  action.payload.status === 'approved'
                    ? 'artisan'
                    : state.user.role,
                artisanStatus: action.payload.status,
              }
            : state.user,
      };

    case 'ADD_REVIEW': {
      const productReviews = [
        action.payload,
        ...state.reviews.filter((r) => r.productId === action.payload.productId),
      ];
      const avg =
        productReviews.reduce((acc, r) => acc + r.rating, 0) /
        productReviews.length;
      return {
        ...state,
        reviews: [action.payload, ...state.reviews],
        products: state.products.map((p) =>
          p.id === action.payload.productId
            ? {
                ...p,
                reviewCount: p.reviewCount + 1,
                rating: Number(((p.rating + avg) / 2).toFixed(1)),
              }
            : p
        ),
      };
    }

    case 'ADD_QUESTION':
      return { ...state, questions: [action.payload, ...state.questions] };

    case 'SEND_BUYER_MESSAGE':
      return {
        ...state,
        buyerMessages: [action.payload, ...state.buyerMessages],
      };

    case 'REPLY_BUYER_MESSAGE':
      return {
        ...state,
        buyerMessages: state.buyerMessages.map((msg) =>
          msg.id === action.payload.messageId
            ? { ...msg, reply: action.payload.reply, read: true }
            : msg
        ),
      };

    case 'UPDATE_HERO_BANNER':
      return {
        ...state,
        heroBanner: { ...state.heroBanner, ...action.payload },
      };

    case 'CREATE_COUPON':
      return {
        ...state,
        coupons: [action.payload, ...state.coupons],
      };

    case 'TOGGLE_COUPON':
      return {
        ...state,
        coupons: state.coupons.map((c) =>
          c.code === action.payload ? { ...c, active: !c.active } : c
        ),
      };

    case 'SET_COMMISSION_RATE':
      return { ...state, commissionRate: action.payload };

    case 'BOOK_EVENT':
      return {
        ...state,
        eventBookings: [action.payload, ...state.eventBookings],
        events: state.events.map((evt) =>
          evt.id === action.payload.eventId
            ? { ...evt, seatsLeft: Math.max(0, evt.seatsLeft - action.payload.seats) }
            : evt
        ),
      };

    case 'ADD_DISCUSSION_POST':
      return {
        ...state,
        discussions: [action.payload, ...state.discussions],
      };

    case 'ADD_DISCUSSION_COMMENT':
      return {
        ...state,
        discussions: state.discussions.map((post) =>
          post.id === action.payload.postId
            ? { ...post, comments: [...post.comments, action.payload.comment] }
            : post
        ),
      };

    case 'ADD_NEWSLETTER_EMAIL':
      return {
        ...state,
        newsletterEmails: state.newsletterEmails.includes(action.payload)
          ? state.newsletterEmails
          : [...state.newsletterEmails, action.payload],
      };

    case 'ADD_TOAST':
      return {
        ...state,
        toasts: [...state.toasts.slice(-3), action.payload],
      };

    case 'REMOVE_TOAST':
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.payload),
      };

    default:
      return state;
  }
}

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  cartCount: number;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const showToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    dispatch({ type: 'ADD_TOAST', payload: { ...toast, id } });
    window.setTimeout(() => {
      dispatch({ type: 'REMOVE_TOAST', payload: id });
    }, 3600);
  }, []);

  const cartCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <AppContext.Provider value={{ state, dispatch, showToast, cartCount }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return ctx;
}
