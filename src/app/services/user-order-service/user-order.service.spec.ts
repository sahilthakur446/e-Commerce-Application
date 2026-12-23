import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from 'src/environments/environment';
import { UserOrderService } from './user-order.service';

describe('UserOrderService', () => {
  let service: UserOrderService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(UserOrderService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('calls renamed GetUserOrderListWithPaymentStatus endpoint', () => {
    service.getUserOrdersListWithPaymentStatus().subscribe();
    const req = httpMock.expectOne(`${environment.apiUrl}api/UserOrder/GetUserOrderListWithPaymentStatus`);
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('uses PUT for ChangeOrderStatus', () => {
    service.changeOrderStatus(42, 'Shipped').subscribe();
    const req = httpMock.expectOne(`${environment.apiUrl}api/UserOrder/ChangeOrderStatus/42?orderStatus=Shipped`);
    expect(req.request.method).toBe('PUT');
    req.flush({ message: 'Order status changed successfully.' });
  });

  it('posts trimmed AddUserOrder payload', () => {
    service.addUserOrder(7, { paymentId: 'pay_1', userAddressId: 3 }).subscribe();
    const req = httpMock.expectOne(`${environment.apiUrl}api/UserOrder/AddUserOrder/7`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ paymentId: 'pay_1', userAddressId: 3 });
    req.flush({ message: 'Order created successfully.' });
  });
});
