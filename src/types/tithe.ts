export type PaymentMode = "Cash" | "EcoCash" | "Bank Transfer" | "Online";

export const PAYMENT_MODES: PaymentMode[] = [
  "Cash",
  "EcoCash",
  "Bank Transfer",
  "Online",
];

export interface Tithe {
  id: string;
  /** Member _id */
  memberId: string;
  fullName: string;
  datePaid: string;
  amount: number;
  paymentMode: PaymentMode;
  receiptNumber: string;
}
