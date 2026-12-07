import { apiClient } from "../api/client";
import { API_ENDPOINTS } from "../api/config";
import { mapUserProfile } from "../mappers/apiMappers";
import type { ServiceOptions } from "../types/api";
import type { UserProfileDto } from "../types/apiContracts";
import type { UserProfile } from "../types/auth";

export const userProfilesService = {
  async getCurrent(options: ServiceOptions = {}): Promise<UserProfile> {
    const dto = await apiClient.get<UserProfileDto>(API_ENDPOINTS.currentUser, options);
    return mapUserProfile(dto);
  },
  async updateCurrent(
    profile: Partial<UserProfile>,
    options: ServiceOptions = {},
  ): Promise<UserProfile> {
    const dto = await apiClient.patch<UserProfileDto, Partial<UserProfileDto>>(
      API_ENDPOINTS.currentUser,
      profile,
      options,
    );
    return mapUserProfile(dto);
  },
};
