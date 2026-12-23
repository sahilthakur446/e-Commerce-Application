import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { HTTP_INTERCEPTORS, HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { DEMO_EMAIL, DEMO_MODE_KEY, DEMO_PASSWORD } from './demo-data';
import { DemoModeInterceptor } from './demo-mode.interceptor';

describe('DemoModeInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: HTTP_INTERCEPTORS, useClass: DemoModeInterceptor, multi: true }
      ]
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('logs in with demo credentials without hitting backend and serves mock data', () => {
    let loginRes: any;
    http.post('https://example.com/api/Users/Login', { email: DEMO_EMAIL, password: DEMO_PASSWORD }).subscribe(res => {
      loginRes = res;
    });
    expect(loginRes.jwtToken).toBeTruthy();
    expect(localStorage.getItem(DEMO_MODE_KEY)).toBe('true');

    let products: any;
    http.get('https://example.com/api/Product/GetProductsWithPagination?currentPage=1&pageSize=20').subscribe(res => {
      products = res;
    });
    expect(products.productList.length).toBeGreaterThan(0);
    expect(products.totalPages).toBeGreaterThanOrEqual(1);
  });

  it('passes non-demo logins through to backend when demo mode is inactive', () => {
    http.post('https://example.com/api/Users/Login', { email: 'real@user.com', password: 'Password1!' }).subscribe();
    const req = httpMock.expectOne('https://example.com/api/Users/Login');
    req.flush({ message: 'ok', jwtToken: 'real' });
    expect(localStorage.getItem(DEMO_MODE_KEY)).toBeNull();
  });
});
