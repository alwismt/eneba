import { apiClient } from "../api/client";
import { API_ENDPOINTS, USE_MOCK_API } from "../api/config";
import { authToken } from "../api/authToken";
import { mockSession, resolveMock } from "../data/mockApi";
import {
  mapAuthSession,
  mapLoginRequest,
  mapPasswordResetRequest,
  mapPasswordUpdateRequest,
  mapRegistrationRequest,
} from "../mappers/apiMappers";
import type { ServiceOptions } from "../types/api";
import type {
  AuthSessionDto,
  LoginRequestDto,
  PasswordResetRequestDto,
  PasswordUpdateRequestDto,
  RegistrationRequestDto,
} from "../types/apiContracts";
import type {
  AuthSession,
  LoginRequest,
  PasswordResetRequest,
  PasswordUpdateRequest,
  RegistrationRequest,
} from "../types/auth";

async function storeSession(session: AuthSession) {
  if (session.accessToken) authToken.set(session.accessToken);
  return session;
}

export const authenticationService = {
  async login(request: LoginRequest, options: ServiceOptions = {}): Promise<AuthSession> {
    const session = USE_MOCK_API
      ? await resolveMock(mockSession)
      : mapAuthSession(
          await apiClient.post<AuthSessionDto, LoginRequestDto>(
            API_ENDPOINTS.login,
            mapLoginRequest(request),
            options,
          ),
        );
    return storeSession(session);
  },
  async register(request: RegistrationRequest, options: ServiceOptions = {}): Promise<AuthSession> {
    if (USE_MOCK_API) return resolveMock(mockSession);
    const dto = await apiClient.post<AuthSessionDto, RegistrationRequestDto>(
      API_ENDPOINTS.register,
      mapRegistrationRequest(request),
      options,
    );
    return mapAuthSession(dto);
  },
  requestPasswordReset: (
    request: PasswordResetRequest,
    options: ServiceOptions = {},
  ): Promise<void> =>
    USE_MOCK_API
      ? resolveMock(undefined)
      : apiClient.post<void, PasswordResetRequestDto>(
          API_ENDPOINTS.forgotPassword,
          mapPasswordResetRequest(request),
          options,
        ),
  resetPassword: (request: PasswordUpdateRequest, options: ServiceOptions = {}): Promise<void> =>
    USE_MOCK_API
      ? resolveMock(undefined)
      : apiClient.post<void, PasswordUpdateRequestDto>(
          API_ENDPOINTS.resetPassword,
          mapPasswordUpdateRequest(request),
          options,
        ),
  resendVerification: (options: ServiceOptions = {}): Promise<void> =>
    USE_MOCK_API
      ? resolveMock(undefined)
      : apiClient.post<void>(API_ENDPOINTS.resendVerification, undefined, options),
  async getSession(options: ServiceOptions = {}): Promise<AuthSession> {
    if (USE_MOCK_API) return resolveMock(mockSession);
    const dto = await apiClient.get<AuthSessionDto>(API_ENDPOINTS.session, options);
    return mapAuthSession(dto);
  },
  logout: async (options: ServiceOptions = {}) => {
    if (!USE_MOCK_API) {
      await apiClient.post<void>(API_ENDPOINTS.logout, undefined, options);
    }
    authToken.clear();
  },
};
