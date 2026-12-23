import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UserAddress } from 'src/app/models/address/getUserAddress.model';
import { UserCart } from 'src/app/models/cart/user-cart.model';
import { AddUserOrder } from 'src/app/models/userOrder/addorder.model';
import { StorageService } from 'src/app/services/storage-service/storage.service';
import { UserCartService } from 'src/app/services/user-cart-service/user-cart.service';
import { UserOrderService } from 'src/app/services/user-order-service/user-order.service';
import { UserProfileManagementService } from 'src/app/services/user-profile-management-service/user-profile-management.service';
import { environment } from 'src/environments/environment';
declare var Razorpay: any;
@Component({
  selector: 'app-user-cart',
  templateUrl: './user-cart.component.html',
  styleUrls: ['./user-cart.component.css']
})
export class UserCartComponent implements OnInit {
  userId: string
  userEmail: string
  cartId!: number;
  totalMRP: number = 0;
  totalAmount: number = 0;
  userCartList: UserCart[] = [];
  quantity: number = 1;
  defaultAddress!: UserAddress;
  otherAddresses: UserAddress[] = [];
  showQuantityModal: boolean = false;
  selectAddress: boolean = false;
  isLoading:boolean =false;
  paymentId: any;
  selectedAddress!: UserAddress;
  paymentSuccess: boolean = false;
  paymentError: string = '';
  environmentVariable:string = environment.apiUrl
  constructor(
    private userCartService: UserCartService,
    private userProfileService: UserProfileManagementService,
    private httpClient: HttpClient,
    private storageService: StorageService,
    private userOrderService: UserOrderService,
    private router: Router
  ) {
    this.userId = this.storageService.getItem('userId') ?? ''
    this.userEmail = this.storageService.getItem('userEmail') ?? ''
  }
  ngOnInit(): void {
    this.getUserCartList();
    this.getPriceOfAllProductInCart();
    this.getAddresses();
  }
  saveCartId(cartId: number): void {
    this.cartId = cartId;
  }
  removeCartItem(cartId: number): void {
    this.userCartService.removeCartItem(cartId).subscribe({
      next: () => {
        this.getUserCartList();
        this.getPriceOfAllProductInCart();
        this.userCartService.getUserCartCount();
      },
      error: (error) => console.error(error)
    });
  }
  updateQuantity(quantity: number): void {
    this.userCartService.updateCartItem(this.cartId, quantity).subscribe({
      next: () => {
        this.getUserCartList();
        this.getPriceOfAllProductInCart();
        this.userCartService.getUserCartCount();
      },
      error: (error) => console.error(error)
    });
  }
  toggleQuantityModal(): void {
    this.showQuantityModal = !this.showQuantityModal;
  }
  getPriceOfAllProductInCart(): void {
    this.totalMRP = 0;
    this.totalAmount = 0;
    this.userCartService.getPriceOfAllProductInCart(this.userId).subscribe({
      next: (response: any) => {
        response.forEach((item: any) => {
          this.totalMRP += item.price * item.quantity;
        });
        this.totalAmount = this.totalMRP;
      },
      error: (error) => console.error(error)
    });
  }
  getUserCartList(): void {
    this.isLoading = true;
    this.userCartService.getUserCart(this.userId).subscribe({
      next: (response: UserCart[]) => {
        this.userCartList = response;
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }
  getAddresses(): void {
    this.userProfileService.getUserDefaultAddress(this.userId).subscribe({
      next: (response: UserAddress) => {
        this.defaultAddress = response;
        this.selectedAddress = this.defaultAddress
      },
      error: (error) => console.error(error)
    });
    this.userProfileService.getUserAddressesExcludingDefault(this.userId).subscribe({
      next: (response: UserAddress[]) => {
        this.otherAddresses = response;
      },
      error: (error) => console.error(error)
    });
  }
  choosenAddress(address: UserAddress) {
    this.selectedAddress = address
  }

  saveOrderDetails() {
    let userOrderDetails: AddUserOrder = {
      paymentId: this.paymentId,
      userAddressId: this.selectedAddress.userAddressId
    }
    this.userOrderService.addUserOrder(this.userId, userOrderDetails).subscribe({
      next: () => {
        this.paymentSuccess = false;
        this.userCartService.getUserCartCount();
        this.router.navigate(['/userdashboard/orders']);
      },
      error: (error) => {
        this.paymentSuccess = false;
        this.paymentError = error?.error?.detail || error?.error?.message || 'Failed to place order.';
        console.error(error);
      }
    })
  }
  initPayment() {
    this.paymentError = '';
    if (!this.selectedAddress) {
      this.paymentError = 'Please select a delivery address before placing your order.';
      return;
    }
    let url = `${environment.apiUrl}api/Payment/initialize`
    this.httpClient.post<{ orderId: string; amount: number; currency: string; keyId: string }>(url, {}).subscribe({
      next: (initResponse) => {
        this.payWithRazor(initResponse.orderId, Math.round(initResponse.amount * 100), initResponse.currency, initResponse.keyId);
      },
      error: (error) => {
        this.paymentError = error?.error?.detail || error?.error?.message || 'Failed to initialize payment.';
        console.error(error);
      }
    })
  }
  payWithRazor(orderId: string, amountInPaise: number, currency: string, keyId: string) {
    let options = {
      "key": keyId,
      "amount": amountInPaise,
      "currency": currency,
      "name": "Elliye",
      "description": "Order Payment",
      "image": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTw8ya9YncOZfbiDJIlq8UDM5cEzz8TBd9eSMZm2UlyJQ&s",
      "order_id": orderId,
      handler: async (response: any) => {
        this.paymentId = response.razorpay_payment_id;
        const data = {
          razorpayPaymentId: response.razorpay_payment_id,
          razorpayOrderId: response.razorpay_order_id,
          razorpaySignature: response.razorpay_signature,
        };
        this.httpClient.post<{ paymentStatus: string }>(`${environment.apiUrl}api/Payment/confirm`, data).subscribe({
          next: (confirmResponse) => {
            if (confirmResponse.paymentStatus?.toLowerCase() === 'captured') {
              this.paymentSuccess = true;
              this.saveOrderDetails();
            } else {
              this.paymentError = `Payment status is ${confirmResponse.paymentStatus || 'unknown'}.`;
            }
          },
          error: (error) => {
            this.paymentError = error?.error?.detail || error?.error?.message || 'Payment confirmation failed.';
            console.error(error);
          }
        })
      },
      "prefill": {
        "name": this.selectedAddress.fullName,
        "email": this.userEmail,
        "contact": this.selectedAddress.mobileNumber
      },
      "notes": {
        "address": "Razorpay Corporate Office"
      },
      "theme": {
        "color": "#334155"
      }
    };
    let rzp = new Razorpay(options);
    rzp.open();
  }
  paymentSuccessModal() {
    this.paymentSuccess = true;
    setTimeout(() => {
      this.router.navigate(['Home'])
    }, 3000);
  }
}