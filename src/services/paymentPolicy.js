export const isCashPaymentAllowed = (finalTotal) =>
  Number.isInteger(finalTotal) && finalTotal >= 1 && finalTotal <= 1000;
