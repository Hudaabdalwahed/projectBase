export interface IToastPayload {
  message: string;
  type?: ToastType;
  duration?: number;
}
export type ToastType = 'success' | 'error' | 'info';
