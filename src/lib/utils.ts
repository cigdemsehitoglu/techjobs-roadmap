import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Type sizes defined as --text-* tokens in src/app/globals.css. Without this,
// tailwind-merge reads `text-micro` as a text color and drops it whenever a
// real color such as `text-muted-foreground` follows.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["micro", "legend", "title", "display"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
