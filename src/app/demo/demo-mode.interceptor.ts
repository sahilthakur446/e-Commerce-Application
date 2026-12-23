import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpResponse
} from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import {
  DEMO_EMAIL,
  DEMO_MODE_KEY,
  DEMO_PASSWORD,
  DEMO_USER_ID,
  DemoStore,
  createDemoJwt
} from './demo-data';

@Injectable()
export class DemoModeInterceptor implements HttpInterceptor {
  private readonly store = new DemoStore();

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (!request.url.includes('/api/')) {
      return next.handle(request);
    }

    const parsedUrl = new URL(request.url, window.location.origin);
    const path = parsedUrl.pathname;
    const params = parsedUrl.searchParams;
    const method = request.method.toUpperCase();

    // Allow logging into standalone preview mode with the single demo credential
    if (method === 'POST' && path.endsWith('/api/Users/Login')) {
      const email = String(request.body?.email ?? '').trim().toLowerCase();
      const password = String(request.body?.password ?? '');
      if (email === DEMO_EMAIL && password === DEMO_PASSWORD) {
        localStorage.setItem(DEMO_MODE_KEY, 'true');
        return of(new HttpResponse({
          status: 200,
          body: {
            message: 'Demo login successful.',
            jwtToken: createDemoJwt()
          }
        }));
      }
      return next.handle(request);
    }

    if (localStorage.getItem(DEMO_MODE_KEY) !== 'true') {
      return next.handle(request);
    }

    return this.handleDemoRequest(method, path, params, request.body);
  }

  private ok(body: any, status = 200): Observable<HttpResponse<any>> {
    return of(new HttpResponse({ status, body }));
  }

  private fail(status: number, detail: string): Observable<never> {
    return throwError(() => ({ status, error: { status, detail } }));
  }

  private extractNumericSuffix(path: string): number {
    const seg = path.split('/').filter(Boolean).pop() ?? '0';
    return Number(seg);
  }

  private filterProducts(params: URLSearchParams) {
    let list = [...this.store.products];
    const minPrice = params.get('minPrice');
    const maxPrice = params.get('maxPrice');
    const category = params.get('category');
    const categoryId = params.get('categoryId');
    const brandId = params.get('brandId');
    const gender = params.get('gender');
    const isNew = params.get('isNew');

    if (minPrice) list = list.filter(p => p.price >= Number(minPrice));
    if (maxPrice) list = list.filter(p => p.price <= Number(maxPrice));
    if (category) list = list.filter(p => p.categoryName.toLowerCase() === category.toLowerCase());
    if (categoryId && Number(categoryId) > 0) list = list.filter(p => p.categoryId === Number(categoryId));
    if (brandId && Number(brandId) > 0) list = list.filter(p => p.brandId === Number(brandId));
    if (gender) list = list.filter(p => p.targetGender.toLowerCase() === gender.toLowerCase());
    if (isNew === 'true') list = list.filter(p => p.isNew);

    return list;
  }

  private handleDemoRequest(method: string, path: string, params: URLSearchParams, body: any): Observable<HttpEvent<any>> {
    // Users
    if (path.includes('/api/Users/GetUserInfo/')) {
      return this.ok({ ...this.store.user });
    }
    if (method === 'PUT' && path.includes('/api/Users/UpdateUserInfo/')) {
      this.store.user = {
        ...this.store.user,
        ...(body?.firstName !== undefined ? { firstName: body.firstName } : {}),
        ...(body?.lastName !== undefined ? { lastName: body.lastName } : {}),
        ...(body?.email !== undefined ? { email: body.email } : {}),
        ...(body?.gender !== undefined ? { gender: body.gender } : {})
      };
      return this.ok({ message: 'User updated successfully.' });
    }
    if (method === 'PUT' && path.includes('/api/Users/ChangePassword/')) {
      return this.ok({ message: 'Password updated successfully.' });
    }
    if (method === 'DELETE' && path.includes('/api/Users/DeleteUser/')) {
      return this.ok({ message: 'Demo account session ended.' });
    }

    // Products
    if (path.endsWith('/api/Product/GetAllProducts')) {
      return this.ok([...this.store.products]);
    }
    if (path.endsWith('/api/Product/GetProductsWithPagination')) {
      const page = Number(params.get('currentPage') ?? '1');
      const size = Number(params.get('pageSize') ?? '20');
      const start = (page - 1) * size;
      return this.ok({
        productList: this.store.products.slice(start, start + size),
        totalCount: this.store.products.length,
        totalPages: Math.max(1, Math.ceil(this.store.products.length / size))
      });
    }
    if (path.endsWith('/api/Product/GetFilteredProducts')) {
      return this.ok(this.filterProducts(params));
    }
    if (path.endsWith('/api/Product/GetFilteredProductsWithPagination')) {
      const filtered = this.filterProducts(params);
      const page = Number(params.get('currentPage') ?? '1');
      const size = Number(params.get('pageSize') ?? '20');
      const start = (page - 1) * size;
      return this.ok({
        productList: filtered.slice(start, start + size),
        totalCount: filtered.length,
        totalPages: filtered.length === 0 ? 0 : Math.ceil(filtered.length / size)
      });
    }
    if (path.includes('/api/Product/GetProduct/')) {
      const id = this.extractNumericSuffix(path);
      const product = this.store.products.find(p => p.productId === id);
      return product ? this.ok({ ...product }) : this.fail(404, 'Product not found.');
    }
    if (method === 'POST' && path.endsWith('/api/Product/AddProduct')) {
      const fd = body as FormData;
      const categoryId = Number(fd?.get('CategoryId') ?? 1);
      const brandId = Number(fd?.get('BrandId') ?? 1);
      const genderVal = String(fd?.get('TargetGender') ?? 'Unisex');
      const genderMap: Record<string, string> = { '0': 'Male', '1': 'Female', '2': 'Unisex' };
      const category = this.store.categories.find(c => c.categoryId === categoryId);
      const brand = this.store.brands.find(b => b.brandId === brandId);
      this.store.products.unshift({
        productId: this.store.nextProductId(),
        productName: String(fd?.get('ProductName') ?? 'New Product'),
        productDescription: String(fd?.get('ProductDescription') ?? ''),
        targetGender: genderMap[genderVal] ?? genderVal,
        price: Number(fd?.get('Price') ?? 999),
        stockQuantity: Number(fd?.get('StockQuantity') ?? 10),
        imagePath: 'assets/images/img_tshirt.svg',
        categoryId,
        categoryName: category?.categoryName ?? 'Shirt',
        brandId,
        brandName: brand?.brandName ?? 'Roadster',
        isNew: true,
        timesBought: 0
      });
      return this.ok({ message: 'Product added successfully.' }, 201);
    }
    if (method === 'PUT' && path.includes('/api/Product/UpdateProduct/')) {
      const id = this.extractNumericSuffix(path);
      const idx = this.store.products.findIndex(p => p.productId === id);
      if (idx === -1) return this.fail(404, 'Product not found.');
      const fd = body as FormData;
      const existing = this.store.products[idx];
      const categoryId = fd?.get('CategoryId') ? Number(fd.get('CategoryId')) : existing.categoryId;
      const brandId = fd?.get('BrandId') ? Number(fd.get('BrandId')) : existing.brandId;
      this.store.products[idx] = {
        ...existing,
        productName: fd?.get('ProductName') ? String(fd.get('ProductName')) : existing.productName,
        productDescription: fd?.get('ProductDescription') ? String(fd.get('ProductDescription')) : existing.productDescription,
        price: fd?.get('Price') ? Number(fd.get('Price')) : existing.price,
        stockQuantity: fd?.get('StockQuantity') ? Number(fd.get('StockQuantity')) : existing.stockQuantity,
        categoryId,
        categoryName: this.store.categories.find(c => c.categoryId === categoryId)?.categoryName ?? existing.categoryName,
        brandId,
        brandName: this.store.brands.find(b => b.brandId === brandId)?.brandName ?? existing.brandName
      };
      return this.ok({ message: 'Product updated successfully.' });
    }
    if (method === 'DELETE' && path.includes('/api/Product/DeleteProduct/')) {
      const id = this.extractNumericSuffix(path);
      this.store.products = this.store.products.filter(p => p.productId !== id);
      return this.ok({ message: 'Product deleted successfully.' });
    }

    // Categories
    if (path.endsWith('/api/Category/GetCategoryList')) {
      return this.ok(this.store.getCategorySummaries());
    }
    if (path.endsWith('/api/Category/GetCategoriesWithProductCounts')) {
      return this.ok(this.store.getCategoriesWithCounts());
    }
    if (method === 'POST' && path.endsWith('/api/Category/AddCategory')) {
      this.store.categories.push({
        categoryId: this.store.nextCategoryId(),
        categoryName: body?.categoryName ?? 'New Category',
        targetGender: body?.targetGender ?? 'Unisex'
      });
      return this.ok({ message: 'Category added successfully.' }, 201);
    }
    if (method === 'PUT' && path.includes('/api/Category/UpdateCategory/')) {
      const id = this.extractNumericSuffix(path);
      const cat = this.store.categories.find(c => c.categoryId === id);
      if (!cat) return this.fail(404, 'Category not found.');
      if (body?.categoryName) cat.categoryName = body.categoryName;
      if (body?.targetGender) cat.targetGender = body.targetGender;
      return this.ok({ message: 'Category updated successfully.' });
    }
    if (method === 'DELETE' && path.includes('/api/Category/DeleteCategory/')) {
      const id = this.extractNumericSuffix(path);
      if (this.store.products.some(p => p.categoryId === id)) {
        return this.fail(409, 'Cannot delete category that still has products.');
      }
      this.store.categories = this.store.categories.filter(c => c.categoryId !== id);
      return this.ok({ message: 'Category deleted successfully.' });
    }

    // Brands
    if (path.endsWith('/api/Brand/GetBrandList')) {
      return this.ok(this.store.getBrandSummaries());
    }
    if (path.endsWith('/api/Brand/GetBrandsWithProductCounts')) {
      return this.ok(this.store.getBrandsWithCounts());
    }
    if (method === 'POST' && path.endsWith('/api/Brand/AddBrand')) {
      this.store.brands.push({
        brandId: this.store.nextBrandId(),
        brandName: body?.brandName ?? 'New Brand'
      });
      return this.ok({ message: 'Brand added successfully.' }, 201);
    }
    if (method === 'PUT' && path.includes('/api/Brand/UpdateBrand/')) {
      const id = this.extractNumericSuffix(path);
      const brand = this.store.brands.find(b => b.brandId === id);
      if (!brand) return this.fail(404, 'Brand not found.');
      if (body?.brandName) brand.brandName = body.brandName;
      return this.ok({ message: 'Brand updated successfully.' });
    }
    if (method === 'DELETE' && path.includes('/api/Brand/DeleteBrand/')) {
      const id = this.extractNumericSuffix(path);
      if (this.store.products.some(p => p.brandId === id)) {
        return this.fail(409, 'Cannot delete brand that still has products.');
      }
      this.store.brands = this.store.brands.filter(b => b.brandId !== id);
      return this.ok({ message: 'Brand deleted successfully.' });
    }

    // Addresses
    if (path.includes('/api/UserProfile/GetDefaultUserAddress/')) {
      const def = this.store.addresses.find(a => a.isDefault) ?? this.store.addresses[0];
      return def ? this.ok({ ...def }) : this.fail(404, 'No default address found.');
    }
    if (path.includes('/api/UserProfile/GetUserAllAddresses/')) {
      return this.ok(this.store.addresses.map(a => ({ ...a })));
    }
    if (path.includes('/api/UserProfile/GetAddress/')) {
      const id = this.extractNumericSuffix(path);
      const addr = this.store.addresses.find(a => a.userAddressId === id);
      return addr ? this.ok({ ...addr }) : this.fail(404, 'Address not found.');
    }
    if (method === 'POST' && path.includes('/api/UserProfile/SaveUserAddress/')) {
      if (body?.isDefault) {
        this.store.addresses.forEach(a => (a.isDefault = false));
      }
      this.store.addresses.push({
        userAddressId: this.store.nextAddressId(),
        fullName: body?.fullName ?? '',
        mobileNumber: String(body?.mobileNumber ?? ''),
        houseNumber: body?.houseNumber,
        area: body?.area,
        landmark: body?.landmark,
        city: body?.city ?? '',
        state: body?.state ?? '',
        pincode: String(body?.pincode ?? ''),
        isDefault: Boolean(body?.isDefault) || this.store.addresses.length === 0
      });
      return this.ok({ message: 'Address saved successfully.' }, 201);
    }
    if (method === 'PUT' && path.includes('/api/UserProfile/UpdateUserAddress/')) {
      const id = this.extractNumericSuffix(path);
      const addr = this.store.addresses.find(a => a.userAddressId === id);
      if (!addr) return this.fail(404, 'Address not found.');
      if (body?.isDefault) {
        this.store.addresses.forEach(a => (a.isDefault = false));
      }
      Object.assign(addr, body);
      return this.ok({ message: 'Address updated successfully.' });
    }
    if (method === 'PUT' && path.includes('/api/UserProfile/SetDefaultAddress/')) {
      const id = this.extractNumericSuffix(path);
      this.store.addresses.forEach(a => (a.isDefault = a.userAddressId === id));
      return this.ok({ message: 'Address set to default successfully.' });
    }
    if (method === 'DELETE' && path.includes('/api/UserProfile/DeleteUserAddress/')) {
      const id = this.extractNumericSuffix(path);
      this.store.addresses = this.store.addresses.filter(a => a.userAddressId !== id);
      return this.ok({ message: 'Address deleted successfully.' });
    }

    // Wishlist
    if (path.includes('/api/UserProfile/GetUserAllWishlistProducts/')) {
      return this.ok(this.store.wishlist.map(w => ({ ...w })));
    }
    if (method === 'POST' && path.includes('/api/UserProfile/AddToWishlist/')) {
      const productId = Number(body?.productId);
      if (this.store.wishlist.some(w => w.productId === productId)) {
        return this.ok({ message: 'Already in wishlist.' });
      }
      const product = this.store.products.find(p => p.productId === productId);
      if (!product) return this.fail(404, 'Product not found.');
      this.store.wishlist.push({
        userWishlistId: this.store.nextWishlistId(),
        productId: product.productId,
        productName: product.productName,
        price: product.price,
        stockQuantity: product.stockQuantity,
        imagePath: product.imagePath,
        brandName: product.brandName,
        userId: DEMO_USER_ID
      });
      return this.ok({ message: 'Added to wishlist.' }, 201);
    }
    if (method === 'DELETE' && path.includes('/api/UserProfile/RemoveWishlistItem/')) {
      const id = this.extractNumericSuffix(path);
      this.store.wishlist = this.store.wishlist.filter(w => w.userWishlistId !== id);
      return this.ok({ message: 'Removed successfully.' });
    }

    // Cart
    if (path.includes('/api/UserCart/GetUserCartCount/')) {
      const count = this.store.cart.reduce((sum, item) => sum + item.quantity, 0);
      return this.ok(count);
    }
    if (path.includes('/api/UserCart/GetUserCartProducts/')) {
      return this.ok(this.store.cart.map(c => ({ ...c })));
    }
    if (method === 'POST' && path.includes('/api/UserCart/AddProductInCart/')) {
      const productId = Number(body?.productId);
      const existing = this.store.cart.find(c => c.productId === productId);
      if (existing) {
        existing.quantity = Math.min(5, existing.quantity + 1);
      } else {
        const product = this.store.products.find(p => p.productId === productId);
        if (!product) return this.fail(404, 'Product not found.');
        this.store.cart.push({
          userCartId: this.store.nextCartId(),
          quantity: 1,
          productId: product.productId,
          productName: product.productName,
          price: product.price,
          stockQuantity: product.stockQuantity,
          imagePath: product.imagePath,
          brandName: product.brandName,
          userId: DEMO_USER_ID
        });
      }
      return this.ok({ message: 'Product added to cart.' });
    }
    if (method === 'PUT' && path.includes('/api/UserCart/UpdateProductInCart/')) {
      const id = this.extractNumericSuffix(path);
      const qty = Number(body?.quantity ?? 1);
      if (qty <= 0) {
        this.store.cart = this.store.cart.filter(c => c.userCartId !== id);
      } else {
        const item = this.store.cart.find(c => c.userCartId === id);
        if (item) item.quantity = Math.min(5, qty);
      }
      return this.ok({ message: 'Quantity updated.' });
    }
    if (method === 'DELETE' && path.includes('/api/UserCart/RemoveProductInCart/')) {
      const id = this.extractNumericSuffix(path);
      this.store.cart = this.store.cart.filter(c => c.userCartId !== id);
      return this.ok({ message: 'Product removed successfully.' });
    }
    if (method === 'DELETE' && path.includes('/api/UserCart/RemoveUserCart/')) {
      this.store.cart = [];
      return this.ok({ message: 'Cart removed successfully.' });
    }

    // Orders
    if (path.includes('/api/UserOrder/GetUserOrders/')) {
      return this.ok(this.store.orders.map(o => ({ ...o })));
    }
    if (path.endsWith('/api/UserOrder/GetUserOrderListWithPaymentStatus')) {
      return this.ok(this.store.orders.map(o => ({ ...o })));
    }
    if (method === 'POST' && path.includes('/api/UserOrder/AddUserOrder/')) {
      const total = this.store.cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
      const created = {
        userOrderId: this.store.nextOrderId(),
        userId: DEMO_USER_ID,
        paymentId: String(body?.paymentId ?? `pay_demo_${Date.now()}`),
        paymentStatus: 'captured',
        totalAmount: total,
        userAddressId: Number(body?.userAddressId ?? 1),
        orderDate: new Date(),
        status: 'Pending',
        orderItems: this.store.cart.map(i => ({
          productId: i.productId,
          productName: i.productName,
          brandName: i.brandName,
          quantity: i.quantity,
          price: i.price,
          imagePath: i.imagePath
        }))
      };
      this.store.orders.unshift(created);
      this.store.cart = [];
      return this.ok({ message: 'Order created successfully.', order: created }, 201);
    }
    if (method === 'PUT' && path.includes('/api/UserOrder/ChangeOrderStatus/')) {
      const id = this.extractNumericSuffix(path);
      const status = params.get('orderStatus') ?? '';
      const order = this.store.orders.find(o => o.userOrderId === id);
      if (!order) return this.fail(404, 'Order not found.');
      order.status = status;
      return this.ok({ message: 'Order status changed successfully.' });
    }

    // Payment (simulated in demo mode)
    if (method === 'POST' && path.endsWith('/api/Payment/initialize')) {
      return this.fail(400, 'Checkout payment is disabled in demo preview mode.');
    }

    return this.fail(404, `Demo endpoint not implemented for ${method} ${path}`);
  }
}
