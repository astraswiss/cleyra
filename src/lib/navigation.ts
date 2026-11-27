import { router, type Href } from 'expo-router';

// Back to the previous screen; if there is none (page opened directly), to `fallback`.
export function goBackOr(fallback: Href) {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}
