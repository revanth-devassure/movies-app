export function generateBookingCode() {
  const stamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `BKG-${stamp}-${random}`;
}

export function simulatePayment(outcome = "random") {
  if (outcome === "success") {
    return "SUCCESS";
  }

  if (outcome === "failure") {
    return "FAILED";
  }

  return Math.random() > 0.2 ? "SUCCESS" : "FAILED";
}
