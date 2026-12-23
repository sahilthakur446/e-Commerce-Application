import { Component, OnInit } from '@angular/core';
import { OrderDetailsWithPaymentStatus } from 'src/app/models/userOrder/order-details.model';
import { UserOrderService } from 'src/app/services/user-order-service/user-order.service';
import { extractApiErrorMessage } from 'src/app/utils/api-error';

const ALLOWED_ORDER_TRANSITIONS: Record<string, string[]> = {
  Pending: ['Pending', 'Confirmed', 'Shipped', 'Cancelled'],
  Confirmed: ['Confirmed', 'Shipped', 'Cancelled'],
  Shipped: ['Shipped', 'Delivered'],
  Delivered: ['Delivered'],
  Cancelled: ['Cancelled']
};

@Component({
  selector: 'app-orders-management',
  templateUrl: './orders-management.component.html',
  styleUrls: ['./orders-management.component.css']
})
export class OrdersManagementComponent implements OnInit {
  ordersListWithPaymentStatus: OrderDetailsWithPaymentStatus[] = [];
  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(private userOrderService: UserOrderService) {}

  ngOnInit(): void {
    this.getUserOrdersListWithPaymentStatus();
  }

  getAllowedStatuses(currentStatus: string): string[] {
    return ALLOWED_ORDER_TRANSITIONS[currentStatus] ?? [currentStatus];
  }

  getUserOrdersListWithPaymentStatus() {
    this.isLoading = true;
    this.errorMessage = '';
    this.userOrderService.getUserOrdersListWithPaymentStatus().subscribe({
      next: (response) => {
        this.ordersListWithPaymentStatus = response;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = extractApiErrorMessage(error, 'Failed to load orders.');
        this.isLoading = false;
      }
    });
  }

  changeOrderStatus(orderId: number, orderStatus: string) {
    this.isLoading = true;
    this.errorMessage = '';
    this.userOrderService.changeOrderStatus(orderId, orderStatus).subscribe({
      next: () => {
        this.getUserOrdersListWithPaymentStatus();
      },
      error: (error) => {
        this.errorMessage = extractApiErrorMessage(error, 'Failed to update order status.');
        this.isLoading = false;
        this.getUserOrdersListWithPaymentStatus();
      }
    });
  }
}
