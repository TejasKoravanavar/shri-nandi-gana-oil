import { Skeleton } from '@/components/ui/skeleton';

export function ProductCardSkeleton() {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 space-y-4 shadow-sm">
      <Skeleton className="aspect-square w-full rounded-xl bg-gray-200/60" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-1/3 bg-gray-200/60" />
        <Skeleton className="h-6 w-3/4 bg-gray-200/60" />
      </div>
      <div className="flex items-center gap-2">
        <Skeleton className="h-5 w-10 bg-gray-200/60" />
        <Skeleton className="h-5 w-10 bg-gray-200/60" />
        <Skeleton className="h-5 w-10 bg-gray-200/60" />
      </div>
      <div className="flex items-center justify-between pt-2">
        <div className="space-y-1">
          <Skeleton className="h-6 w-16 bg-gray-200/60" />
          <Skeleton className="h-4 w-12 bg-gray-200/60" />
        </div>
        <Skeleton className="h-10 w-24 rounded-xl bg-gray-200/60" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function PageHeaderSkeleton() {
  return (
    <div className="w-full bg-emerald-950 py-16 text-center space-y-4">
      <Skeleton className="h-10 w-1/4 mx-auto bg-gray-200/10" />
      <Skeleton className="h-1 w-20 mx-auto bg-gray-200/10" />
      <Skeleton className="h-5 w-1/3 mx-auto bg-gray-200/10" />
    </div>
  );
}
