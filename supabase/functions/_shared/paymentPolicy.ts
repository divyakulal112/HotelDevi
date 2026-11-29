export const isCashPaymentAllowed = (finalTotal: number): boolean =>
  Number.isInteger(finalTotal) && finalTotal >= 1 && finalTotal <= 1000;
