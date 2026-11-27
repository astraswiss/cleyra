import type { Client } from '@/features/clients/api';

// Lower case without accents, so "muller" finds "Müller".
function simplify(text: string) {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

// Every word of the query must appear in a name, the address, phone or email.
export function filterClients(clients: Client[], query: string) {
  const words = simplify(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return clients;
  const digits = query.replace(/[^\d+]/g, '');
  const isPhoneQuery = digits.length >= 3 && /^[\d+\s()./-]+$/.test(query.trim());

  return clients.filter((client) => {
    // Phone numbers also match without spaces: "0791234567" finds "079 123 45 67".
    if (isPhoneQuery && client.phone?.replace(/[^\d+]/g, '').includes(digits)) return true;
    const haystack = simplify(
      [
        client.contact_name,
        client.company_name,
        client.street,
        client.postal_code,
        client.city,
        client.phone,
        client.email,
      ]
        .filter(Boolean)
        .join(' '),
    );
    return words.every((word) => haystack.includes(word));
  });
}
