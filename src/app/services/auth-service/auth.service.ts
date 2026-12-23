import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt'
import { UserService } from '../user-profile-service/user.service';
import { BehaviorSubject } from 'rxjs';
import { StorageService } from '../storage-service/storage.service';
import { environment } from 'src/environments/environment';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  gender: string;
  email: string;
  password: string;
  confirmPassword: string;
}

const ROLE_CLAIM = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';

@Injectable({
  providedIn: 'root'
})
export class AuthService { 
  registerApiUrl = `${environment.apiUrl}api/Users/Register`;
  loginApiUrl = `${environment.apiUrl}api/Users/Login`;
  jwtHelperService = new JwtHelperService();
  registeredUserEmail$ = new BehaviorSubject<string>('')
  registeredUserPassword$ = new BehaviorSubject<string>('')
  private userRole: string = ''
  constructor(private http: HttpClient, private userService: UserService, private storageService: StorageService) { }

  loginUser(loginPayload: LoginRequest) {
    return this.http.post(this.loginApiUrl, loginPayload);
  }

  registerUser(registrationPayload: RegisterRequest) {
    return this.http.post(this.registerApiUrl, registrationPayload);
  }

  setNewRegisteredEmailAndPassword(email: string, password: string) {
    this.registeredUserEmail$.next(email)
    this.registeredUserPassword$.next(password)
  }

  getNewRegisteredEmail() {
    return this.registeredUserEmail$.asObservable()
  }

  getNewRegisteredPassword() {
    return this.registeredUserPassword$.asObservable()
  }

  storeJwtToken(token: string) {
    localStorage.setItem('jwtToken', token);
  }

  removeJwtToken() {
    this.userRole = '';
    this.storageService.clear();
    this.userService.setUserRole('');
    this.userService.setUserName('');
    this.userService.setIsLoggedIn(false);
  }

  retrieveJwtToken() {
    return this.storageService.getItem('jwtToken');
  }

  isUserAdmin(): boolean {
    if (!this.userRole && !this.isTokenExpired()) {
      this.decodeJwtToken();
    }
    return this.userRole === 'Admin';
  }

  isTokenExpired(): boolean {
    const token = this.retrieveJwtToken();
    if (!token) {
      return true;
    }
    try {
      return this.jwtHelperService.isTokenExpired(token);
    } catch {
      return true;
    }
  }

  isLoggedIn(): boolean {
    const validToken = !this.isTokenExpired();
    if (!validToken) {
      this.userRole = '';
      this.userService.setUserRole('');
      this.userService.setUserName('');
      this.userService.setIsLoggedIn(false);
      return false;
    }

    if (!this.userRole) {
      this.decodeJwtToken();
    } else {
      const userName = localStorage.getItem('userName');
      this.userService.setUserName(userName ?? '');
    }
    this.userService.setIsLoggedIn(true);
    return true;
  }

  decodeJwtToken() {
    const token = this.retrieveJwtToken();
    if (!token) {
      return;
    }
    try {
      const decodedToken = this.jwtHelperService.decodeToken(token);
      if (!decodedToken) {
        return;
      }
      const role = decodedToken[ROLE_CLAIM] ?? decodedToken['role'] ?? '';
      this.userRole = role;
      this.userService.setUserName(decodedToken.name ?? '');
      if (decodedToken.email) {
        this.storageService.setItem('userEmail', decodedToken.email);
      }
      if (decodedToken.userid) {
        localStorage.setItem('userId', String(decodedToken.userid));
      }
      if (decodedToken.name) {
        localStorage.setItem('userName', decodedToken.name);
      }
      this.userService.setUserRole(role);
    } catch {
      this.removeJwtToken();
    }
  }
}