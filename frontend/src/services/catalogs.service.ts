import { apiClient } from "../api/client";
import { API_ENDPOINTS, USE_BACKEND_STORE } from "../api/config";
import { mapBackendPlatforms, mapBackendRegions } from "../mappers/apiMappers";
import type { BackendPlatformDto, BackendRegionDto } from "../types/apiContracts";
import type { ServiceOptions } from "../types/api";
import type { StoreCatalogOption } from "../types/catalog";

const mockPlatforms: StoreCatalogOption[] = [
  { id: "pc", value: "PC", label: "PC", count: 0 },
  { id: "playstation", value: "PlayStation", label: "PlayStation", count: 0 },
  { id: "xbox", value: "Xbox", label: "Xbox", count: 0 },
  { id: "nintendo", value: "Nintendo", label: "Nintendo", count: 0 },
];

const mockRegions: StoreCatalogOption[] = [
  { id: "global", value: "Global", label: "Global", count: 0 },
  { id: "europe", value: "Europe", label: "Europe", count: 0 },
  { id: "united-states", value: "United States", label: "United States", count: 0 },
  { id: "united-kingdom", value: "United Kingdom", label: "United Kingdom", count: 0 },
];

export const catalogsService = {
  async platforms(options: ServiceOptions = {}): Promise<StoreCatalogOption[]> {
    if (!USE_BACKEND_STORE) return mockPlatforms;

    const dto = await apiClient.get<BackendPlatformDto[]>(API_ENDPOINTS.platforms, options);
    return mapBackendPlatforms(dto);
  },
  async regions(options: ServiceOptions = {}): Promise<StoreCatalogOption[]> {
    if (!USE_BACKEND_STORE) return mockRegions;

    const dto = await apiClient.get<BackendRegionDto[]>(API_ENDPOINTS.regions, options);
    return mapBackendRegions(dto);
  },
};
