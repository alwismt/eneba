import { apiClient } from "../api/client";
import { API_ENDPOINTS, USE_BACKEND_STORE } from "../api/config";
import { mockHomeContent, resolveMock } from "../data/mockApi";
import { mapBackendCategory } from "../mappers/apiMappers";
import type { ServiceOptions } from "../types/api";
import type { BackendCategoryDto } from "../types/apiContracts";
import type { StoreCategory } from "../types/catalog";

export const categoriesService = {
  async list(options: ServiceOptions = {}): Promise<StoreCategory[]> {
    if (!USE_BACKEND_STORE) {
      return resolveMock(
        [...mockHomeContent.desktopCategories, ...mockHomeContent.mobileCategories].map(
          (category, index) => ({
            id: category.id ?? `mock-category-${index}`,
            slug: category.label
              .toLowerCase()
              .normalize("NFKD")
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/(^-|-$)/g, ""),
            name: category.label,
            children: [],
          }),
        ),
      );
    }

    const dto = await apiClient.get<BackendCategoryDto[]>(API_ENDPOINTS.categories, options);
    return dto.map(mapBackendCategory);
  },
  async getBySlug(slug: string, options: ServiceOptions = {}): Promise<StoreCategory> {
    if (!USE_BACKEND_STORE) {
      const categories = [
        ...mockHomeContent.desktopCategories,
        ...mockHomeContent.mobileCategories,
      ];
      const category = categories.find((item) => item.slug === slug);
      return resolveMock({
        id: category?.id ?? slug,
        slug,
        name: category?.label ?? slug,
        children: [],
      });
    }

    const dto = await apiClient.get<BackendCategoryDto>(API_ENDPOINTS.category(slug), options);
    return mapBackendCategory(dto);
  },
};
