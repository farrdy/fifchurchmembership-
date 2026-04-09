export type MaritalStatus = "Single" | "Married" | "Divorced" | "Widowed";

export type ChurchRole =
  | "Deacon"
  | "Elder"
  | "Bishop"
  | "Full Member"
  | "Sister"
  | "Brother"
  | "Mr"
  | "Mrs"
  | "Pastor";

export const CHURCH_ROLES: ChurchRole[] = [
  "Deacon",
  "Elder",
  "Bishop",
  "Full Member",
  "Sister",
  "Brother",
  "Mr",
  "Mrs",
  "Pastor"
];

export const MARITAL_STATUSES: MaritalStatus[] = [
  "Single",
  "Married",
  "Divorced",
  "Widowed",
];

export interface Member {
  id: string;
  name: string;
  surname: string;
  email: string;
  cellphone: string;
  homeAddress: string;
  photo: string;
  maritalStatus: MaritalStatus;
  churchRoles: ChurchRole[];
  /** MongoDB CellGroup _id */
  cellGroupId?: string;
}
