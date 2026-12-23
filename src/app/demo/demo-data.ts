import { BrandList } from '../models/brand/brand.model';
import { categoryList } from '../models/category/category.model';
import { ProductInfo } from '../models/product/product.model';
import { UserAddress } from '../models/address/getUserAddress.model';
import { UserCart } from '../models/cart/user-cart.model';
import { UserWishlist } from '../models/wishlist/user-wishlist.model';
import { OrderDetailsWithPaymentStatus } from '../models/userOrder/order-details.model';

export const DEMO_EMAIL = 'demo@elliye.local';
export const DEMO_PASSWORD = 'Demo@1234';
export const DEMO_MODE_KEY = 'isDemoMode';
export const DEMO_USER_ID = 999;

export function createDemoJwt(): string {
  const encode = (obj: Record<string, unknown>) =>
    btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

  const payload = {
    userid: String(DEMO_USER_ID),
    name: 'Demo Admin',
    email: DEMO_EMAIL,
    'http://schemas.microsoft.com/ws/2008/06/identity/claims/role': 'Admin',
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24
  };

  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.demo-signature`;
}

export interface DemoCategory {
  categoryId: number;
  categoryName: string;
  targetGender: string;
}

export interface DemoBrand {
  brandId: number;
  brandName: string;
}

export interface DemoUserProfile {
  firstName: string;
  lastName: string;
  email: string;
  gender: string;
}

export class DemoStore {
  user: DemoUserProfile = {
    firstName: 'Demo',
    lastName: 'Admin',
    email: DEMO_EMAIL,
    gender: 'Male'
  };

  brands: DemoBrand[] = [
    { brandId: 1, brandName: 'Roadster' },
    { brandId: 2, brandName: 'Highlander' },
    { brandId: 3, brandName: 'H&M' },
    { brandId: 4, brandName: "Levi's" },
    { brandId: 5, brandName: 'Zara' }
  ];

  categories: DemoCategory[] = [
    { categoryId: 1, categoryName: 'Jacket', targetGender: 'Unisex' },
    { categoryId: 2, categoryName: 'Shirt', targetGender: 'Male' },
    { categoryId: 3, categoryName: 'Pants', targetGender: 'Unisex' },
    { categoryId: 4, categoryName: 'Dress', targetGender: 'Female' },
    { categoryId: 5, categoryName: 'Accessories', targetGender: 'Unisex' }
  ];

  products: ProductInfo[] = [
    {
      productId: 1,
      productName: 'Classic Cotton Graphic T-Shirt',
      productDescription: 'Soft breathable cotton crew-neck tee crafted for everyday comfort with a relaxed fit.',
      targetGender: 'Male',
      price: 699,
      stockQuantity: 24,
      imagePath: 'assets/images/Roadster tshirt.webp',
      categoryId: 2,
      categoryName: 'Shirt',
      brandId: 1,
      brandName: 'Roadster',
      isNew: true,
      timesBought: 48
    },
    {
      productId: 2,
      productName: 'Quilted Winter Jacket',
      productDescription: 'Warm insulated jacket with clean matte finish, zip pockets, and ribbed cuffs for chilly days.',
      targetGender: 'Unisex',
      price: 2499,
      stockQuantity: 12,
      imagePath: 'assets/images/img_sweater.svg',
      categoryId: 1,
      categoryName: 'Jacket',
      brandId: 3,
      brandName: 'H&M',
      isNew: true,
      timesBought: 31
    },
    {
      productId: 3,
      productName: 'Slim Fit Chinos',
      productDescription: 'Stretch cotton twill chinos tailored for smart-casual styling from desk to dinner.',
      targetGender: 'Male',
      price: 1599,
      stockQuantity: 18,
      imagePath: 'assets/images/img_pants.svg',
      categoryId: 3,
      categoryName: 'Pants',
      brandId: 4,
      brandName: "Levi's",
      isNew: false,
      timesBought: 27
    },
    {
      productId: 4,
      productName: 'Pleated Midi Summer Dress',
      productDescription: 'Lightweight woven midi dress with a flattering A-line silhouette and soft drape.',
      targetGender: 'Female',
      price: 1899,
      stockQuantity: 15,
      imagePath: 'assets/images/img_dress.svg',
      categoryId: 4,
      categoryName: 'Dress',
      brandId: 5,
      brandName: 'Zara',
      isNew: true,
      timesBought: 36
    },
    {
      productId: 5,
      productName: 'Full-Grain Leather Belt',
      productDescription: 'Classic reversible leather belt with brushed metal buckle suited for formal and casual wear.',
      targetGender: 'Unisex',
      price: 799,
      stockQuantity: 40,
      imagePath: 'assets/images/img_belt.svg',
      categoryId: 5,
      categoryName: 'Accessories',
      brandId: 2,
      brandName: 'Highlander',
      isNew: false,
      timesBought: 52
    },
    {
      productId: 6,
      productName: 'Chelsea Everyday Boots',
      productDescription: 'Clean slip-on ankle boots with cushioned insoles and durable textured outsoles.',
      targetGender: 'Unisex',
      price: 3299,
      stockQuantity: 9,
      imagePath: 'assets/images/img_belt.svg',
      categoryId: 5,
      categoryName: 'Accessories',
      brandId: 5,
      brandName: 'Zara',
      isNew: true,
      timesBought: 19
    },
    {
      productId: 7,
      productName: 'Everyday Crewneck Tee',
      productDescription: 'Minimalist heavyweight jersey t-shirt designed to layer cleanly under jackets.',
      targetGender: 'Female',
      price: 499,
      stockQuantity: 32,
      imagePath: 'assets/images/img_tshirt.svg',
      categoryId: 2,
      categoryName: 'Shirt',
      brandId: 3,
      brandName: 'H&M',
      isNew: false,
      timesBought: 63
    },
    {
      productId: 8,
      productName: 'Denim Tapered Jeans',
      productDescription: 'Mid-rise tapered jeans washed for a soft lived-in feel with subtle stretch.',
      targetGender: 'Female',
      price: 1999,
      stockQuantity: 14,
      imagePath: 'assets/images/img_pants.svg',
      categoryId: 3,
      categoryName: 'Pants',
      brandId: 4,
      brandName: "Levi's",
      isNew: true,
      timesBought: 22
    },
    {
      productId: 9,
      productName: 'Structured Bomber Jacket',
      productDescription: 'Modern lightweight bomber jacket ideal for transitional weather and clean layering.',
      targetGender: 'Male',
      price: 2199,
      stockQuantity: 10,
      imagePath: 'assets/images/img_sweater.svg',
      categoryId: 1,
      categoryName: 'Jacket',
      brandId: 1,
      brandName: 'Roadster',
      isNew: false,
      timesBought: 18
    },
    {
      productId: 10,
      productName: 'Ribbed Knit Wrap Dress',
      productDescription: 'Elegant soft-knit wrap dress offering effortless structure and all-day comfort.',
      targetGender: 'Female',
      price: 2299,
      stockQuantity: 7,
      imagePath: 'assets/images/img_dress.svg',
      categoryId: 4,
      categoryName: 'Dress',
      brandId: 5,
      brandName: 'Zara',
      isNew: true,
      timesBought: 14
    }
  ];

  addresses: UserAddress[] = [
    {
      userAddressId: 1,
      fullName: 'Demo Admin',
      mobileNumber: '9876543210',
      houseNumber: '42B',
      area: 'Indiranagar 100 Feet Road',
      landmark: 'Near Metro Station',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560038',
      isDefault: true
    },
    {
      userAddressId: 2,
      fullName: 'Demo Admin',
      mobileNumber: '9123456780',
      houseNumber: '12',
      area: 'Bandra West',
      landmark: 'Opposite Carter Road',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400050',
      isDefault: false
    }
  ];

  wishlist: UserWishlist[] = [
    {
      userWishlistId: 1,
      productId: 4,
      productName: 'Pleated Midi Summer Dress',
      price: 1899,
      stockQuantity: 15,
      imagePath: 'assets/images/img_dress.svg',
      brandName: 'Zara',
      userId: DEMO_USER_ID
    },
    {
      userWishlistId: 2,
      productId: 6,
      productName: 'Chelsea Everyday Boots',
      price: 3299,
      stockQuantity: 9,
      imagePath: 'assets/images/img_belt.svg',
      brandName: 'Zara',
      userId: DEMO_USER_ID
    },
    {
      userWishlistId: 3,
      productId: 2,
      productName: 'Quilted Winter Jacket',
      price: 2499,
      stockQuantity: 12,
      imagePath: 'assets/images/img_sweater.svg',
      brandName: 'H&M',
      userId: DEMO_USER_ID
    }
  ];

  cart: UserCart[] = [
    {
      userCartId: 1,
      quantity: 1,
      productId: 1,
      productName: 'Classic Cotton Graphic T-Shirt',
      price: 699,
      stockQuantity: 24,
      imagePath: 'assets/images/Roadster tshirt.webp',
      brandName: 'Roadster',
      userId: DEMO_USER_ID
    },
    {
      userCartId: 2,
      quantity: 1,
      productId: 5,
      productName: 'Full-Grain Leather Belt',
      price: 799,
      stockQuantity: 40,
      imagePath: 'assets/images/img_belt.svg',
      brandName: 'Highlander',
      userId: DEMO_USER_ID
    }
  ];

  orders: OrderDetailsWithPaymentStatus[] = [
    {
      userOrderId: 1001,
      userId: DEMO_USER_ID,
      paymentId: 'pay_demo_9001',
      paymentStatus: 'captured',
      totalAmount: 2499,
      userAddressId: 1,
      orderDate: new Date('2026-12-20T10:30:00Z'),
      status: 'Pending',
      orderItems: [
        {
          productId: 2,
          productName: 'Quilted Winter Jacket',
          brandName: 'H&M',
          quantity: 1,
          price: 2499,
          imagePath: 'assets/images/img_sweater.svg'
        }
      ]
    },
    {
      userOrderId: 1002,
      userId: DEMO_USER_ID,
      paymentId: 'pay_demo_9002',
      paymentStatus: 'captured',
      totalAmount: 2398,
      userAddressId: 2,
      orderDate: new Date('2026-12-14T15:15:00Z'),
      status: 'Shipped',
      orderItems: [
        {
          productId: 3,
          productName: 'Slim Fit Chinos',
          brandName: "Levi's",
          quantity: 1,
          price: 1599,
          imagePath: 'assets/images/img_pants.svg'
        },
        {
          productId: 5,
          productName: 'Full-Grain Leather Belt',
          brandName: 'Highlander',
          quantity: 1,
          price: 799,
          imagePath: 'assets/images/img_belt.svg'
        }
      ]
    },
    {
      userOrderId: 1003,
      userId: DEMO_USER_ID,
      paymentId: 'pay_demo_9003',
      paymentStatus: 'captured',
      totalAmount: 1899,
      userAddressId: 1,
      orderDate: new Date('2026-12-01T08:45:00Z'),
      status: 'Delivered',
      orderItems: [
        {
          productId: 4,
          productName: 'Pleated Midi Summer Dress',
          brandName: 'Zara',
          quantity: 1,
          price: 1899,
          imagePath: 'assets/images/img_dress.svg'
        }
      ]
    }
  ];

  private nextId(values: number[]): number {
    return values.length > 0 ? Math.max(...values) + 1 : 1;
  }

  getCategorySummaries(): categoryList[] {
    return this.categories.map(c => ({ categoryId: c.categoryId, categoryName: c.categoryName }));
  }

  getCategoriesWithCounts() {
    return this.categories.map(c => ({
      categoryId: c.categoryId,
      categoryName: c.categoryName,
      targetGender: c.targetGender,
      productCount: this.products.filter(p => p.categoryId === c.categoryId).length
    }));
  }

  getBrandSummaries(): BrandList[] {
    return this.brands.map(b => ({ brandId: b.brandId, brandName: b.brandName }));
  }

  getBrandsWithCounts() {
    return this.brands.map(b => ({
      brandId: b.brandId,
      brandName: b.brandName,
      productCount: this.products.filter(p => p.brandId === b.brandId).length
    }));
  }

  nextProductId(): number {
    return this.nextId(this.products.map(p => p.productId));
  }

  nextBrandId(): number {
    return this.nextId(this.brands.map(b => b.brandId));
  }

  nextCategoryId(): number {
    return this.nextId(this.categories.map(c => c.categoryId));
  }

  nextAddressId(): number {
    return this.nextId(this.addresses.map(a => a.userAddressId));
  }

  nextWishlistId(): number {
    return this.nextId(this.wishlist.map(w => w.userWishlistId));
  }

  nextCartId(): number {
    return this.nextId(this.cart.map(c => c.userCartId));
  }

  nextOrderId(): number {
    return this.nextId(this.orders.map(o => o.userOrderId));
  }
}
