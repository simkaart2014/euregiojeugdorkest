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
