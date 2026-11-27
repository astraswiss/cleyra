import { Linking, Platform } from 'react-native';

// Opens an address in the maps app: Apple Maps on iPhone, Google Maps elsewhere
// (the Google link opens the app on Android and the website in a browser).
export function openInMaps(address: string) {
  const query = encodeURIComponent(address);
  const url =
    Platform.OS === 'ios'
      ? `https://maps.apple.com/?q=${query}`
      : `https://www.google.com/maps/search/?api=1&query=${query}`;
  return Linking.openURL(url);
}
