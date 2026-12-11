export default function Loading() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading dish" className="pb-24 lg:pb-0">
      <div className="container-x pt-6 md:pt-8">
        <div className="skeleton h-4 w-56 rounded-full" />
      </div>
      <section className="container-x grid gap-8 py-8 md:py-10 lg:grid-cols-2 lg:gap-16">
        <div className="skeleton aspect-square w-full rounded-[2rem]" />
        <div className="space-y-5">
          <div className="flex gap-3">
            <div className="skeleton h-6 w-24 rounded-full" />
            <div className="skeleton h-6 w-20 rounded-full" />
          </div>
          <div className="skeleton h-12 w-3/4 rounded-xl" />
          <div className="space-y-2">
            <div className="skeleton h-4 w-full rounded-full" />
            <div className="skeleton h-4 w-5/6 rounded-full" />
          </div>
          <div className="skeleton h-28 w-full rounded-2xl" />
          <div className="border-t border-forest/15 pt-7">
            <div className="skeleton h-10 w-32 rounded-lg" />
            <div className="mt-6 flex gap-4">
              <div className="skeleton h-12 w-36 rounded-btn" />
              <div className="skeleton h-12 flex-1 rounded-btn" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
