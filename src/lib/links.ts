export const MANAGER_EMAIL = "orkestmanager@euregiojeugdorkest.com";

/** Opens the place in Google Maps without starting a route, so users pick their own travel mode. */
export function mapsUrl(name: string, address: string) {
  const q = [name, address].filter(Boolean).join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

export function absenceMailto(subject: string, body: string) {
  return `mailto:${MANAGER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
