import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const priceFormat = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", trailingZeroDisplay: "stripIfInteger",
});

// $100 for whole dollars, $250.50 otherwise.
export function formatPrice(price) {
  return priceFormat.format(price);
}
