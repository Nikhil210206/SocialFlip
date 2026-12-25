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

const countFormat = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

// 12500 becomes 12.5K.
export function formatCount(count) {
  return count == null ? "—" : countFormat.format(count);
}
