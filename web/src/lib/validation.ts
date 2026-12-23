/** Aturan isian yang dipakai bersama oleh form di browser dan API di server. */
export const isEmail = (value: string) =>
  value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(value);

export type ContactField = "name" | "email" | "message";

export type ContactInput = {
  name: string;
  company: string;
  email: string;
  phone: string;
  needs: string[];
  message: string;
};

export const needKeys = ["ai", "system", "mobile", "website", "unsure"] as const;

export const limits = { name: 120, company: 160, email: 254, phone: 40, message: 5000 };

export function invalidContactFields(input: ContactInput): ContactField[] {
  const fields: ContactField[] = [];
  if (!input.name) fields.push("name");
  if (!isEmail(input.email)) fields.push("email");
  if (input.message.length < 10) fields.push("message");
  return fields;
}
