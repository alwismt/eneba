import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "../api/errors";
import { authenticationService } from "../services/authentication.service";
import { useAuthStore } from "../stores/authStore";
import type {
  LoginRequest,
  PasswordResetRequest,
  PasswordUpdateRequest,
  RegistrationRequest,
} from "../types/auth";
import { authSessionQueryKey, cartQueryKey } from "../api/queryKeys";

export { authSessionQueryKey } from "../api/queryKeys";

export function useAuthenticationSession() {
  return useQuery({
    queryKey: authSessionQueryKey,
    queryFn: ({ signal }) => authenticationService.getCurrentUser({ signal }),
    staleTime: 0,
    retry: false,
    refetchOnWindowFocus: true,
  });
}

export function useInitializeAuthentication() {
  const session = useAuthenticationSession();
  const setAuthenticated = useAuthStore((state) => state.setAuthenticated);
  const clearAuthentication = useAuthStore((state) => state.clearAuthentication);
  const setInitializing = useAuthStore((state) => state.setInitializing);

  useEffect(() => {
    if (session.isPending) {
      setInitializing();
      return;
    }
    if (session.error instanceof ApiError && session.error.status === 401) {
      clearAuthentication();
      return;
    }
    if (session.data) {
      setAuthenticated(session.data);
      return;
    }
    if (!session.error) clearAuthentication();
  }, [
    clearAuthentication,
    session.data,
    session.error,
    session.isPending,
    setAuthenticated,
    setInitializing,
  ]);

  return session;
}

function useAuthenticationMutation<TRequest extends LoginRequest | RegistrationRequest>(
  action: (request: TRequest, options?: { signal?: AbortSignal }) => Promise<unknown>,
) {
  const queryClient = useQueryClient();
  const setAuthenticated = useAuthStore((state) => state.setAuthenticated);

  return useMutation({
    mutationFn: async (request: TRequest) => {
      await queryClient.cancelQueries({ queryKey: authSessionQueryKey, exact: true });
      await action(request);
      return authenticationService.getCurrentUser();
    },
    onSuccess: (user) => {
      queryClient.setQueryData(authSessionQueryKey, user);
      queryClient.removeQueries({ queryKey: cartQueryKey, exact: true });
      setAuthenticated(user);
    },
  });
}

export function useLogin() {
  return useAuthenticationMutation<LoginRequest>(authenticationService.login);
}

export function useRegistration() {
  return useAuthenticationMutation<RegistrationRequest>(authenticationService.register);
}

export function usePasswordResetRequest() {
  return useMutation({
    mutationFn: (request: PasswordResetRequest) =>
      authenticationService.requestPasswordReset(request),
  });
}

export function usePasswordUpdate() {
  const queryClient = useQueryClient();
  const clearAuthentication = useAuthStore((state) => state.clearAuthentication);

  return useMutation({
    mutationFn: (request: PasswordUpdateRequest) => authenticationService.resetPassword(request),
    onSuccess: async () => {
      clearAuthentication();
      queryClient.removeQueries({ queryKey: cartQueryKey, exact: true });
      await queryClient.invalidateQueries({ queryKey: authSessionQueryKey, exact: true });
    },
  });
}

export function useResetTokenValidation(token: string | null) {
  return useQuery({
    queryKey: ["auth", "reset-token", token],
    queryFn: () => authenticationService.validateResetPassword(token!),
    enabled: Boolean(token),
    retry: false,
    staleTime: 0,
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const clearAuthentication = useAuthStore((state) => state.clearAuthentication);

  return useMutation({
    mutationFn: () => authenticationService.logout(),
    onSuccess: async () => {
      clearAuthentication();
      queryClient.removeQueries({ queryKey: cartQueryKey, exact: true });
      await queryClient.invalidateQueries({ queryKey: authSessionQueryKey, exact: true });
    },
  });
}
