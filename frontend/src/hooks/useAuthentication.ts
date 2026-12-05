import { authenticationService } from "../services/authentication.service";
import { useApiAction } from "./useApiAction";

export function useLogin() {
  return useApiAction(authenticationService.login);
}

export function useRegistration() {
  return useApiAction(authenticationService.register);
}

export function usePasswordResetRequest() {
  return useApiAction(authenticationService.requestPasswordReset);
}

export function usePasswordUpdate() {
  return useApiAction(authenticationService.resetPassword);
}

export function useResendVerification() {
  return useApiAction(authenticationService.resendVerification);
}
