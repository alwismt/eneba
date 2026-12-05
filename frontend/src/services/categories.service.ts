import { apiClient } from "../api/client";
import { API_ENDPOINTS, USE_MOCK_API } from "../api/config";
import { mockHomeContent, resolveMock } from "../data/mockApi";
import { mapCategory } from "../mappers/apiMappers";
import type { ServiceOptions } from "../types/api";
import type { CategoryDto } from "../types/apiContracts";
import type { Category } from "../types/marketplace";

export const categoriesService = {
  async list(options: ServiceOptions = {}): Promise<Category[]> {
    if (USE_MOCK_API) {
      return resolveMock([
        ...mockHomeContent.desktopCategories,
        ...mockHomeContent.mobileCategories,
      ]);
    }

    const dto = await apiClient.get<CategoryDto[]>(API_ENDPOINTS.categories, options);
    return dto.map(mapCategory);
  },
};
