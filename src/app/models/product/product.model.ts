export interface ProductInfo {
    productId: number;
    productName: string;
    productDescription: string;
    targetGender: string;
    price: number;
    stockQuantity: number;
    imagePath: string;
    categoryId: number;
    categoryName:string;
    brandId: number;
    brandName:string;
    isNew?: boolean;
    timesBought?: number;
  }

  export interface ProductsForPagination{
    productList:ProductInfo[]
    totalCount?: number;
    totalPages:number
  }
  
  export interface AddProduct {
    productName: string;
    productDescription: string;
    targetGender: string;
    price: number;
    stockQuantity: number;
    image: File | undefined;
    categoryId: number;
    brandId: number;
  }

  export interface UpdateProduct {
    productName?: string;
    productDescription?: string;
    targetGender?: string;
    price?: number;
    stockQuantity?: number;
    image?: File | null;
    categoryId?: number;
    brandId?: number;
  }