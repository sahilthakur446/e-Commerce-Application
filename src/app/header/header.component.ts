import { Component, OnInit, ChangeDetectorRef, HostListener, ViewChild, ElementRef } from '@angular/core';
import { AuthService } from '../services/auth-service/auth.service';
import { NavigationEnd, Router } from '@angular/router';
import { Location } from '@angular/common';
import { UserService } from '../services/user-profile-service/user.service';
import { Observable, filter } from 'rxjs';
import { UserCartService } from '../services/user-cart-service/user-cart.service';
import { StorageService } from '../services/storage-service/storage.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit{
isLoggedIn:boolean = false;
userFirstName: string = ''
isSearchBarVisible:boolean = false;
showLogoutModal:boolean = false;
showLoginLogout:boolean = false;
isUserAdmin:boolean =  false;
isLogoutModalOpen = false;
isMobileMenuOpen = false;
cartCount$!:Observable<number>; 
constructor(private authService:AuthService,private userService:UserService,
   private router:Router, private userCartService: UserCartService,
  private storageService: StorageService) {
  this.router.events.pipe(
    filter(event => event instanceof NavigationEnd)
  ).subscribe((event:any) => {
    this.showLoginLogout = event.url !== '/login';
    this.isMobileMenuOpen = false;
  });
 this.userService.getUserRole().subscribe({
  next:(response)=> {
    this.isUserAdmin = response === 'Admin';
  }
 })
 this.cartCount$ = this.userCartService.getCartCount();
}

 ngOnInit(): void {
  this.userService.getIsLoggedIn().subscribe(isLoggedIn => { 
    this.isLoggedIn = isLoggedIn;
  });
  this.userService.getUserName().subscribe((userName) =>
  {
    this.userFirstName = (userName || '').split(' ')[0]
  })
  this.authService.isLoggedIn()
}

navigateToProduct(segment:string){
  this.isMobileMenuOpen = false;
  if (segment === 'newarrival') {
    this.router.navigate(['products', segment])
  }
  if (segment === 'men') {
    this.router.navigate(['products', segment])
  }
  if (segment === 'women') {
    this.router.navigate(['products', segment])
  }
}

toggleMobileMenu() {
  this.isMobileMenuOpen = !this.isMobileMenuOpen;
}

closeMobileMenu() {
  this.isMobileMenuOpen = false;
}

toggleUserModal() {
  this.isLogoutModalOpen = !this.isLogoutModalOpen;
}

logout(){
  this.authService.removeJwtToken()
  this.storageService.clear();
  this.isUserAdmin = false;
  this.isMobileMenuOpen = false;
  this.userCartService.getUserCartCount()
  this.router.navigate(['login'])
  this.userService.getIsLoggedIn().subscribe({
    next:(response)=> response == true?this.isLoggedIn=true:this.isLoggedIn=false
  })
}

openSearchBar(){
  this.isSearchBarVisible = !this.isSearchBarVisible;
}

toggleLogoutModal(){
this.showLogoutModal = !this.showLogoutModal
}
}
