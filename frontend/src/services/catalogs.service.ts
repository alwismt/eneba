import { apiClient } from "../api/client";
import { API_ENDPOINTS } from "../api/config";
import { mapBackendPlatforms, mapBackendRegions } from "../mappers/apiMappers";
import type { BackendPlatformDto, BackendRegionDto } from "../types/apiContracts";
import type { ServiceOptions } from "../types/api";
import type { StoreCatalogOption } from "../types/catalog";

export const catalogsService = {
  async platforms(options: ServiceOptions = {}): Promise<StoreCatalogOption[]> {
    const dto = await apiClient.get<BackendPlatformDto[]>(API_ENDPOINTS.platforms, options);
    return mapBackendPlatforms(dto);
  },
  async regions(options: ServiceOptions = {}): Promise<StoreCatalogOption[]> {
    const dto = await apiClient.get<BackendRegionDto[]>(API_ENDPOINTS.regions, options);
    return mapBackendRegions(dto);
  },
};
