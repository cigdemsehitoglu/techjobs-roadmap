import { RoadmapPage, roadmapMetadata, roadmapParams, type RoadmapPageProps } from "@/lib/pages";

export const dynamicParams = false;
export const generateStaticParams = roadmapParams;

export function generateMetadata(props: RoadmapPageProps) {
  return roadmapMetadata("vi", props);
}

export default function Page({ params }: RoadmapPageProps) {
  return <RoadmapPage locale="vi" params={params} />;
}
