import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { environment } from 'src/environments/environment';

function makeJwt(payload: Record<string, unknown>): string {
  const encode = (obj: Record<string, unknown>) =>
    btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.signature`;
}

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('treats missing token as expired and logged out', () => {
    expect(service.isTokenExpired()).toBeTrue();
    expect(service.isLoggedIn()).toBeFalse();
    expect(service.isUserAdmin()).toBeFalse();
  });

  it('hydrates admin role from stored non-expired JWT token', () => {
    const token = makeJwt({
      userid: '1',
      name: 'Admin User',
      email: 'admin@example.com',
      'http://schemas.microsoft.com/ws/2008/06/identity/claims/role': 'Admin',
      exp: Math.floor(Date.now() / 1000) + 3600
    });
    service.storeJwtToken(token);

    expect(service.isTokenExpired()).toBeFalse();
    expect(service.isUserAdmin()).toBeTrue();
    expect(service.isLoggedIn()).toBeTrue();
    expect(localStorage.getItem('userId')).toBe('1');
  });

  it('sends JSON body on login and register', () => {
    service.loginUser({ email: 'a@b.com', password: 'Password123!' }).subscribe();
    const loginReq = httpMock.expectOne(`${environment.apiUrl}api/Users/Login`);
    expect(loginReq.request.method).toBe('POST');
    expect(loginReq.request.body instanceof FormData).toBeFalse();
    expect(loginReq.request.body).toEqual({ email: 'a@b.com', password: 'Password123!' });
    loginReq.flush({ message: 'Login successful.', jwtToken: 'tok' });

    service.registerUser({
      firstName: 'A',
      lastName: 'B',
      gender: 'male',
      email: 'a@b.com',
      password: 'Password123!',
      confirmPassword: 'Password123!'
    }).subscribe();
    const regReq = httpMock.expectOne(`${environment.apiUrl}api/Users/Register`);
    expect(regReq.request.method).toBe('POST');
    expect(regReq.request.body instanceof FormData).toBeFalse();
    regReq.flush({ message: 'Signup successful.' });
  });
});
