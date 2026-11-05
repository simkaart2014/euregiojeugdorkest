import type { Lang } from "./i18n";

export type FieldType = "text" | "textarea" | "email" | "tel" | "date" | "year" | "number" | "yesno" | "agree" | "select" | "photo";

export type ProfileField = {
  key: string;
  nl: string;
  en: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  /** Only shown when another yes/no field is "yes". */
  showIf?: string;
  /** Only shown when the field holds this value. */
  showIfValue?: [string, string];
};

export type Section = { id: string; nl: string; en: string; fields: ProfileField[] };

export const SHIRT_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];
export const DIETS = ["Veganistisch", "Vegetarisch", "Lactosevrij", "Glutenvrij", "Halal", "Andere"];

const phoneHint = " (+31 6 … / +32 4 …)";

export const SECTIONS: Section[] = [
  {
    id: "profile", nl: "1. Profiel", en: "1. Profile",
    fields: [
      { key: "photo", nl: "Foto", en: "Photo", type: "photo" },
      { key: "first_name", nl: "Voornaam", en: "First name", type: "text", required: true },
      { key: "last_name", nl: "Familienaam", en: "Last name", type: "text", required: true },
      { key: "address", nl: "Adres", en: "Address", type: "text", required: true },
      { key: "postal_code", nl: "Postcode", en: "Postal code", type: "text", required: true },
      { key: "city", nl: "Woonplaats", en: "City", type: "text", required: true },
      { key: "country", nl: "Land", en: "Country", type: "text", required: true },
      { key: "birth_date", nl: "Geboortedatum", en: "Date of birth", type: "date", required: true },
      { key: "phone", nl: "Mobiel telefoonnummer" + phoneHint, en: "Mobile number" + phoneHint, type: "tel", required: true },
      { key: "email", nl: "E-mailadres", en: "Email address", type: "email", required: true },
      { key: "join_year", nl: "Jaar van aansluiting bij het EJO", en: "Year you joined EJO", type: "year", required: true },
      { key: "shirt_size", nl: "Confectiemaat bovenkleding", en: "Top clothing size", type: "select", options: SHIRT_SIZES, required: true },
      { key: "id_number", nl: "Paspoortnummer (NL) of Rijksregisternummer (BE)", en: "Passport no. (NL) or national register no. (BE)", type: "text", required: true },
      { key: "parent1_name", nl: "Gegevens ouder 1", en: "Parent 1 details", type: "text" },
      { key: "parent1_phone", nl: "(Mobiel) telefoonnummer ouder 1" + phoneHint, en: "Parent 1 phone" + phoneHint, type: "tel" },
      { key: "parent1_email", nl: "E-mailadres ouder 1", en: "Parent 1 email", type: "email" },
      { key: "parent2_name", nl: "Gegevens ouder 2", en: "Parent 2 details", type: "text" },
      { key: "parent2_phone", nl: "(Mobiel) telefoonnummer ouder 2" + phoneHint, en: "Parent 2 phone" + phoneHint, type: "tel" },
      { key: "parent2_email", nl: "E-mailadres ouder 2", en: "Parent 2 email", type: "email" },
    ],
  },
  {
    id: "instrument", nl: "2. Gegevens instrument", en: "2. Instrument",
    fields: [
      { key: "instrument", nl: "Welk instrument speel je in het EJO?", en: "Which instrument do you play in EJO?", type: "text", required: true },
      { key: "instrument2", nl: "Eventueel tweede instrument", en: "Second instrument", type: "text" },
      { key: "instrument_brand", nl: "Merk en type van het instrument", en: "Make and model", type: "text" },
      { key: "instrument_value", nl: "Waarde instrument", en: "Instrument value", type: "text" },
      { key: "bow_value", nl: "Waarde strijkstok", en: "Bow value", type: "text" },
      { key: "insurance", nl: "Verzekeringsmaatschappij en polisnummer", en: "Insurer and policy number", type: "text" },
      { key: "has_safe_case", nl: "Heb je een veilige tas of koffer voor bus- of vliegreizen?", en: "Do you have a safe case for bus or air travel?", type: "yesno", required: true },
    ],
  },
  {
    id: "studies", nl: "3. Gegevens studies", en: "3. Studies",
    fields: [
      { key: "conservatory_major", nl: "Studeer je aan een conservatorium of LUCA School of Arts met dit instrument als hoofdvak?", en: "Do you study at a conservatory or LUCA School of Arts with this instrument as main subject?", type: "yesno", required: true },
      { key: "study_or_work", nl: "Welke studie volg je? Of in welke sector werk je?", en: "What do you study, or in which sector do you work?", type: "text", required: true },
      { key: "music_education", nl: "Welke muziekopleiding volg(de) je en waar?", en: "Which music education do/did you follow, and where?", type: "textarea", required: true },
      { key: "lessons_since", nl: "Sinds welk jaar volg je les op dit instrument?", en: "Since which year have you had lessons on this instrument?", type: "year", required: true },
      { key: "teacher_first_name", nl: "Voornaam docent", en: "Teacher first name", type: "text", required: true },
      { key: "teacher_last_name", nl: "Familienaam docent", en: "Teacher last name", type: "text", required: true },
      { key: "teacher_phone", nl: "(Mobiel) telefoonnummer docent" + phoneHint, en: "Teacher phone" + phoneHint, type: "tel" },
      { key: "teacher_email", nl: "E-mailadres docent", en: "Teacher email", type: "email" },
    ],
  },
  {
    id: "health", nl: "4. Gezondheid en dieet", en: "4. Health and diet",
    fields: [
      { key: "uses_medication", nl: "Gebruik je medicijnen waarvan wij op de hoogte moeten zijn?", en: "Do you use medication we should know about?", type: "yesno" },
      { key: "diagnosis", nl: "Diagnose", en: "Diagnosis", type: "text", showIf: "uses_medication" },
      { key: "medication_name", nl: "Naam medicijn", en: "Medication name", type: "text", showIf: "uses_medication" },
      { key: "has_diet", nl: "Heb je een dieet of voedselallergie waarmee we rekening moeten houden?", en: "Do you have a diet or food allergy?", type: "yesno" },
      { key: "diet", nl: "Zo ja, welk dieet?", en: "If so, which diet?", type: "select", options: DIETS, showIf: "has_diet" },
      { key: "diet_other", nl: "Indien andere: vul zelf in", en: "If other, please specify", type: "text", showIfValue: ["diet", "Andere"] },
      { key: "other_particulars", nl: "Zijn er nog andere bijzonderheden? Zo ja, welke?", en: "Any other particulars?", type: "textarea" },
    ],
  },
  {
    id: "host", nl: "5. Gastgezinnen", en: "5. Host families",
    fields: [
      { key: "wants_host_family", nl: "Wil je tijdens de EJO-weekenden bij een gastgezin rond Tilburg overnachten? (zie spelregels)", en: "Do you want to stay with a host family near Tilburg during EJO weekends? (see rules)", type: "yesno", required: true },
      { key: "can_host", nl: "Kunnen er tijdens de EJO-weekenden orkestleden bij je/jullie overnachten (rond Tilburg of Hoogstraten/Antwerpen)?", en: "Can orchestra members stay with you during EJO weekends (near Tilburg or Hoogstraten/Antwerp)?", type: "yesno" },
      { key: "host_count", nl: "Zo ja, hoeveel orkestleden?", en: "If so, how many members?", type: "number", showIf: "can_host" },
      { key: "host_particulars", nl: "Zo ja, bijzonderheden? (bv. huisdieren, samen in één bed)", en: "If so, particulars? (e.g. pets, sharing a bed)", type: "textarea", showIf: "can_host" },
    ],
  },
  {
    id: "rules", nl: "7. Spelregels", en: "7. Rules",
    fields: [
      { key: "agree_rules", nl: "Jij en je ouder(s)/verzorger(s) gaan akkoord met onze spelregels", en: "You and your parent(s)/guardian(s) agree to our rules", type: "agree", required: true },
      { key: "agree_media", nl: "Je gaat akkoord met ons beleid over foto's en video's voor promotie van het orkest", en: "You agree to our policy on photos and videos for promoting the orchestra", type: "agree", required: true },
    ],
  },
  {
    id: "extra", nl: "8. Extra informatie", en: "8. Extra information",
    fields: [
      { key: "data_use_after_leave", nl: "Mogen je gegevens nog vijf jaar na je vertrek bij het EJO gebruikt worden?", en: "May we keep using your details for five years after you leave EJO?", type: "yesno" },
      { key: "interest_substitute", nl: "Interesse om in te vallen bij het EJO?", en: "Interested in substituting at EJO?", type: "yesno" },
    ],
  },
];

export const ALL_FIELDS = SECTIONS.flatMap((s) => s.fields);

type Row = Record<string, unknown>;

const PHONE_RE = /^\+(31\s?6|32\s?4)[\d\s]{7,11}$/;
export const isValidPhone = (v: string) => PHONE_RE.test(v.trim());

export function isVisible(f: ProfileField, row: Row) {
  if (f.showIf && row[f.showIf] !== true) return false;
  if (f.showIfValue && row[f.showIfValue[0]] !== f.showIfValue[1]) return false;
  return true;
}

function isFilled(f: ProfileField, v: unknown) {
  if (f.type === "agree") return v === true;
  if (f.type === "yesno") return v === true || v === false;
  return v !== null && v !== undefined && String(v).trim() !== "";
}

/** Required fields that are still empty (or agreements not accepted). */
export function missingFields(row: Row): ProfileField[] {
  return ALL_FIELDS.filter((f) => f.required && isVisible(f, row) && !isFilled(f, row[f.key]));
}

export function ageFrom(birth: string | null | undefined, now = new Date()): number | null {
  if (!birth) return null;
  const b = new Date(birth);
  if (Number.isNaN(b.getTime())) return null;
  let age = now.getFullYear() - b.getFullYear();
  const m = now.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < b.getDate())) age--;
  return age;
}

/** Members must re-confirm their details every year from 1 August. */
export function needsYearlyCheck(checkedAt: string | null | undefined, now = new Date()) {
  const y = now.getMonth() >= 7 ? now.getFullYear() : now.getFullYear() - 1;
  const lastAugust = new Date(y, 7, 1);
  return !checkedAt || new Date(checkedAt) < lastAugust;
}

export const label = (f: ProfileField | Section, l: Lang) => (l === "nl" ? f.nl : f.en);

export function displayValue(f: ProfileField, v: unknown, l: Lang) {
  if (v === null || v === undefined || v === "") return "";
  if (typeof v === "boolean") return v ? (l === "nl" ? "Ja" : "Yes") : (l === "nl" ? "Nee" : "No");
  return String(v);
}

export const fullName = (p: Row) =>
  [p["first_name"], p["last_name"]].filter(Boolean).join(" ") || (p["full_name"] as string) || (p["email"] as string) || "—";
