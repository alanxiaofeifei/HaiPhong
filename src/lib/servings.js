export function scaledAmount(amount, servings, countable) {
  const value = amount * servings / 6;
  return countable ? Math.ceil(value) : Math.max(1, Math.round(value));
}
