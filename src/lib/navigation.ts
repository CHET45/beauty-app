import { useRouter, type Href } from 'expo-router';

// Going "back" crashes when there is no history (e.g. the page was opened
// directly or reloaded). Fall back to a known route in that case.
export function useSafeBack(fallback: Href = '/') {
  const router = useRouter();
  return () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(fallback);
    }
  };
}
