import { USE_MOCK_API } from "../api/config";
import { mockHomeContent } from "../data/mockApi";
import { homeService } from "../services/home.service";
import { useApiResource } from "./useApiResource";

export function useHomeData() {
  return useApiResource(
    (signal) => homeService.getContent({ signal }),
    [],
    USE_MOCK_API ? mockHomeContent : undefined,
  );
}
