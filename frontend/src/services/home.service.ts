import { apiClient } from "../api/client";
import { API_ENDPOINTS, USE_MOCK_API } from "../api/config";
import { mockHomeContent, resolveMock } from "../data/mockApi";
import { mapHomeContent } from "../mappers/apiMappers";
import type { ServiceOptions } from "../types/api";
import type { HomeContentDto } from "../types/apiContracts";
import type { HomeContent } from "../types/home";

export const homeService = {
  async getContent(options: ServiceOptions = {}): Promise<HomeContent> {
    if (USE_MOCK_API) return resolveMock(mockHomeContent);

    const dto = await apiClient.get<HomeContentDto>(API_ENDPOINTS.home, options);
    return mapHomeContent(dto);
  },
};
