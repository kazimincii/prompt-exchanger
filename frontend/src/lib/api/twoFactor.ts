import { apiClient } from './client';

export interface TwoFactorSetupResponse {
  success: boolean;
  secret: string;
  qrCode: string;
  message: string;
}

export interface TwoFactorVerifyResponse {
  success: boolean;
  message: string;
}

export const twoFactorApi = {
  setup: async (): Promise<TwoFactorSetupResponse> => {
    const response = await apiClient.post<TwoFactorSetupResponse>('/2fa/setup');
    return response;
  },

  verify: async (token: string): Promise<TwoFactorVerifyResponse> => {
    const response = await apiClient.post<TwoFactorVerifyResponse>('/2fa/verify', { token });
    return response;
  },

  disable: async (password: string): Promise<TwoFactorVerifyResponse> => {
    const response = await apiClient.post<TwoFactorVerifyResponse>('/2fa/disable', { password });
    return response;
  },
  
  validateLogin: async (userId: string, token: string) => {
    const response = await apiClient.post<TwoFactorVerifyResponse>('/2fa/validate', { userId, token });
    return response;
  }
};
