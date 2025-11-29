export class ApiResponse<T> {
  timestamp!: string;
  success!: boolean;
  message?: string;
  status!: number;
  data?: T;
  error?: string;
}
