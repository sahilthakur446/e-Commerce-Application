export interface UserAddress {
  userAddressId: number;
  fullName: string;
  mobileNumber: string;
  houseNumber?: string;
  area?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}