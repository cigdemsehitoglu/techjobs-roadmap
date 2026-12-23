import { HomePage, homeMetadata } from "@/lib/pages";

export const metadata = homeMetadata("vi");

export default function Page() {
  return <HomePage locale="vi" />;
}
