'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  apiRequest,
  clearCachedCsrfToken,
} from '@/lib/api-client';
import { LoginInput, RegisterInput } from './auth-schemas';

export interface SafeUser {
  id: string;
  email: string;
  name: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
}

export const AUTH_ME_KEY = ['auth', 'me'] as const;

export function useCurrentUser() {
  return useQuery<SafeUser | null>({
    queryKey: AUTH_ME_KEY,
    queryFn: async () => {
      try {
        return await apiRequest<SafeUser>('/auth/me');
      } catch {
        return null;
      }
    },
    retry: false,
  });
}

export function useLoginMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginInput) =>
      apiRequest<SafeUser>('/auth/login', {
        method: 'POST',
        body: input,
      }),
    onSuccess: (user) => {
      clearCachedCsrfToken();
      queryClient.setQueryData(AUTH_ME_KEY, user);
    },
  });
}

export function useRegisterMutation() {
  return useMutation({
    mutationFn: (input: RegisterInput) =>
      apiRequest<SafeUser>('/auth/register', {
        method: 'POST',
        body: input,
      }),
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiRequest<void>('/auth/logout', {
        method: 'POST',
        requiresCsrf: true,
      }),
    onSuccess: () => {
      clearCachedCsrfToken();
      queryClient.setQueryData(AUTH_ME_KEY, null);
      queryClient.clear();
    },
  });
}
