import { apiClient } from "../api/client";
import { API_ENDPOINTS, USE_MOCK_AUTH_API, withQuery } from "../api/config";
import { mockUser, resolveMock } from "../data/mockApi";
import {
  mapAuthStatus,
  mapLoginRequest,
  mapPasswordResetRequest,
  mapPasswordUpdateRequest,
  mapRegistrationRequest,
  mapUserProfile,
} from "../mappers/apiMappers";
import type { ServiceOptions } from "../types/api";
import type {
  AuthStatusDto,
  LoginRequestDto,
  PasswordResetRequestDto,
  PasswordUpdateRequestDto,
  RegistrationRequestDto,
  UserProfileDto,
} from "../types/apiContracts";
import type {
  AuthStatusResponse,
  LoginRequest,
  PasswordResetRequest,
  PasswordUpdateRequest,
  RegistrationRequest,
  UserProfile,
} from "../types/auth";

const mockStatus = (message: string): AuthStatusResponse => ({ status: "ok", message });

export const authenticationService = {
  async login(request: LoginRequest, options: ServiceOptions = {}): Promise<AuthStatusResponse> {
    if (USE_MOCK_AUTH_API) return resolveMock(mockStatus("logged_in"));
    return mapAuthStatus(
      await apiClient.post<AuthStatusDto, LoginRequestDto>(
        API_ENDPOINTS.login,
        mapLoginRequest(request),
        options,
      ),
    );
  },
  async register(
    request: RegistrationRequest,
    options: ServiceOptions = {},
  ): Promise<AuthStatusResponse> {
    if (USE_MOCK_AUTH_API) return resolveMock(mockStatus("registered"));
    return mapAuthStatus(
      await apiClient.post<AuthStatusDto, RegistrationRequestDto>(
        API_ENDPOINTS.register,
        mapRegistrationRequest(request),
        options,
      ),
    );
  },
  async requestPasswordReset(
    request: PasswordResetRequest,
    options: ServiceOptions = {},
  ): Promise<AuthStatusResponse> {
    if (USE_MOCK_AUTH_API) return resolveMock(mockStatus("if_account_exists_reset_email_sent"));
    return mapAuthStatus(
      await apiClient.post<AuthStatusDto, PasswordResetRequestDto>(
        API_ENDPOINTS.forgotPassword,
        mapPasswordResetRequest(request),
        options,
      ),
    );
  },
  async resetPassword(
    request: PasswordUpdateRequest,
    options: ServiceOptions = {},
  ): Promise<AuthStatusResponse> {
    if (USE_MOCK_AUTH_API) return resolveMock(mockStatus("password_reset"));
    return mapAuthStatus(
      await apiClient.post<AuthStatusDto, PasswordUpdateRequestDto>(
        API_ENDPOINTS.resetPassword,
        mapPasswordUpdateRequest(request),
        options,
      ),
    );
  },
  async validateResetPassword(
    token: string,
    options: ServiceOptions = {},
  ): Promise<AuthStatusResponse> {
    if (USE_MOCK_AUTH_API) return resolveMock(mockStatus("valid_token"));
    return mapAuthStatus(
      await apiClient.get<AuthStatusDto>(
        withQuery(API_ENDPOINTS.validateResetPassword, { token }),
        options,
      ),
    );
  },
  async getCurrentUser(options: ServiceOptions = {}): Promise<UserProfile> {
    if (USE_MOCK_AUTH_API) return resolveMock(mockUser);
    return mapUserProfile(await apiClient.get<UserProfileDto>(API_ENDPOINTS.currentUser, options));
  },
  async logout(options: ServiceOptions = {}): Promise<AuthStatusResponse> {
    if (USE_MOCK_AUTH_API) return resolveMock(mockStatus("logged_out"));
    return mapAuthStatus(
      await apiClient.post<AuthStatusDto>(API_ENDPOINTS.logout, undefined, options),
    );
  },
};
