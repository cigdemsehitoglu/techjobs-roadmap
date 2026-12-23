import type { ReactNode } from "react";
import { RootDocument } from "@/components/root-document";
import { rootMetadata } from "@/lib/pages";

export const metadata = rootMetadata;

export default function RootLayout({ children }: { children: ReactNode }) {
  return <RootDocument locale="vi">{children}</RootDocument>;
}
