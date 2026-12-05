import { z } from "zod";

export function carpoolEmailHref(recipient: string, title: string, message: string) {
  const email = recipient.trim();
  if (!z.string().email().safeParse(email).success || !message.trim()) return null;
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(`Carpool: ${title}`)}&body=${encodeURIComponent(message)}`;
}

export function validCarpoolPost(seats: number, departure: string) {
  return Number.isInteger(seats) && seats > 0 && departure.trim().length > 0;
}

export function validHostFamily(persons: number, children: number) {
  return (
    Number.isInteger(persons) &&
    Number.isInteger(children) &&
    persons > 0 &&
    children >= 0 &&
    children <= persons
  );
}
