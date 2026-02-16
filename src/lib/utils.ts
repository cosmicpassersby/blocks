import { type ClassValue, clsx } from "clsx";
import { tv, type VariantProps } from "tailwind-variants";

export type { VariantProps };

export function cn(...inputs: ClassValue[]) {
	return clsx(inputs);
}

export { tv };
