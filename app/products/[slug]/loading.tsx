export default function Loading() {
  return (
    <div className="grid animate-pulse gap-10 md:grid-cols-2">
      <div className="aspect-square rounded-xl bg-gray-200" />
      <div className="space-y-4">
        <div className="h-4 w-32 rounded bg-gray-200" />
        <div className="h-8 w-2/3 rounded bg-gray-200" />
        <div className="h-6 w-24 rounded bg-gray-200" />
        <div className="h-24 rounded bg-gray-200" />
      </div>
    </div>
  );
}
