import { apiClient } from "../api/client";
import { API_ENDPOINTS, USE_MOCK_API } from "../api/config";
import { mockUser, resolveMock } from "../data/mockApi";
import { mapUserProfile } from "../mappers/apiMappers";
import type { ServiceOptions } from "../types/api";
import type { UserProfileDto } from "../types/apiContracts";
import type { UserProfile } from "../types/auth";

export const userProfilesService = {
  async getCurrent(options: ServiceOptions = {}): Promise<UserProfile> {
    if (USE_MOCK_API) return resolveMock(mockUser);
    const dto = await apiClient.get<UserProfileDto>(API_ENDPOINTS.currentUser, options);
    return mapUserProfile(dto);
  },
  async updateCurrent(
    profile: Partial<UserProfile>,
    options: ServiceOptions = {},
  ): Promise<UserProfile> {
    if (USE_MOCK_API) return resolveMock({ ...mockUser, ...profile });
    const dto = await apiClient.patch<UserProfileDto, Partial<UserProfileDto>>(
      API_ENDPOINTS.currentUser,
      profile,
      options,
    );
    return mapUserProfile(dto);
  },
};
