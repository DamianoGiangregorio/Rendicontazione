// frontend/src/hooks/useAuth.js
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

export function useAuth() {
  const { data, isLoading } = useQuery({
    queryKey: ['auth'],
    queryFn:  api.auth.me,
    staleTime: 60_000,
  });
  return {
    user:          data?.user ?? null,
    isLoading,
    isAuthenticated: !!data?.user,
  };
}
