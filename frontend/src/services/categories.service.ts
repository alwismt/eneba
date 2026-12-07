import { apiClient } from "../api/client";
import { API_ENDPOINTS } from "../api/config";
import { mapBackendCategory } from "../mappers/apiMappers";
import type { ServiceOptions } from "../types/api";
import type { BackendCategoryDto } from "../types/apiContracts";
import type { StoreCategory } from "../types/catalog";

export const categoriesService = {
  async list(options: ServiceOptions = {}): Promise<StoreCategory[]> {
    const dto = await apiClient.get<BackendCategoryDto[]>(API_ENDPOINTS.categories, options);
    return dto.map(mapBackendCategory);
  },
  async getBySlug(slug: string, options: ServiceOptions = {}): Promise<StoreCategory> {
    const dto = await apiClient.get<BackendCategoryDto>(API_ENDPOINTS.category(slug), options);
    return mapBackendCategory(dto);
  },
};
