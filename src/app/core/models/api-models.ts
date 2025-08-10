export interface APIError {
    code: string;
    message: string;
  }
  

  export interface APIResult<T> {
    success: boolean;
    data: T | null;
    errors: APIError[];
  }




