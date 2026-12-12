import { QueryClient, DefaultOptions } from '@tanstack/react-query';

import { APP_CONSTANTS } from '@/config/constants';

const queryConfig: DefaultOptions = {
  queries: {
    staleTime: APP_CONSTANTS.STALE_TIME_MS,
    gcTime: APP_CONSTANTS.CACHE_TIME_MS,
    retry: (failureCount, error: any) => {
      // Don't retry on 401, 403, or 404
      if (error?.statusCode === 401 || error?.statusCode === 403 || error?.statusCode === 404) {
        return false;
      }
      return failureCount < APP_CONSTANTS.QUERY_RETRY_COUNT;
    },
    refetchOnWindowFocus: false,
  },
  mutations: {
    retry: 0,
  },
};

export function createQueryClient(): QueryClient {
  return new QueryClient({ defaultOptions: queryConfig });
}
