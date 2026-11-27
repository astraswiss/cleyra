export type Address = {
  street: string | null;
  postal_code: string | null;
  city: string | null;
};

/** "Bahnhofstrasse 12, 3930 Visp" (empty parts are left out). */
export function formatAddress(address: Address) {
  const place = [address.postal_code, address.city].filter(Boolean).join(' ');
  return [address.street, place].filter(Boolean).join(', ');
}
