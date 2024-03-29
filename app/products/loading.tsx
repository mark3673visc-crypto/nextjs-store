import GridSkeleton from "@/components/GridSkeleton";

export default function Loading() {
  return (
    <div className="space-y-8">
      <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />
      <div className="h-10 animate-pulse rounded bg-gray-200" />
      <GridSkeleton />
    </div>
  );
}
