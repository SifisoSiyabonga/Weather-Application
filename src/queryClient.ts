import { QueryClient } from '@tanstack/react-query';

export const createQueryClient = (retry: number = 2) =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry,
        staleTime: 10 * 60 * 1000,
        // Ask even without signal, so the service worker can answer with the last saved forecast.
        networkMode: 'offlineFirst',
      },
    },
  });
