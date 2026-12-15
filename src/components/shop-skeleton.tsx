/** Loading skeleton matching the Shop/Menu sticky bar, filter sidebar, and category-grouped product grid. */
export function ShopSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading menu">
      {/* Banner skeleton */}
      <div className="bg-forest py-12 md:py-16">
        <div className="container-x space-y-3">
          <div className="h-3 w-28 animate-pulse rounded-full bg-cream/15" />
          <div className="h-10 w-64 animate-pulse rounded-xl bg-cream/20 md:w-80" />
          <div className="h-4 w-96 max-w-full animate-pulse rounded-full bg-cream/10" />
        </div>
      </div>

      {/* Sticky search & category strip skeleton */}
      <div className="sticky top-16 lg:top-20 z-30 border-b border-forest/10 bg-cream/95 py-3 backdrop-blur-md">
        <div className="container-x space-y-2.5">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="skeleton h-10 min-w-[12rem] flex-1 rounded-btn" />
            <div className="skeleton h-10 w-24 rounded-btn lg:hidden" />
            <div className="skeleton h-10 w-36 rounded-btn" />
          </div>
          <div className="flex items-center gap-1.5 overflow-hidden">
            {[
              ["all", "w-16"],
              ["chicken", "w-24"],
              ["lamb", "w-20"],
              ["vegetarian", "w-28"],
              ["starters", "w-24"],
              ["rice-naan", "w-28"],
              ["sides", "w-20"],
              ["desserts", "w-24"],
              ["drinks", "w-20"],
            ].map(([id, w]) => (
              <div key={id} className={`skeleton h-9 flex-none rounded-btn ${w}`} />
            ))}
          </div>
        </div>
      </div>

      {/* Sidebar + category sections skeleton */}
      <div className="container-x py-8 md:py-10">
        <div className="grid gap-8 lg:grid-cols-[16.5rem_1fr]">
          {/* Desktop filter sidebar */}
          <aside className="hidden lg:block">
            <div className="space-y-6 rounded-2xl bg-white p-5 shadow-[var(--shadow-card)]">
              <div className="space-y-3">
                <div className="skeleton h-3 w-20 rounded-full" />
                <div className="skeleton h-5 w-40 rounded-md" />
                <div className="skeleton h-5 w-44 rounded-md" />
              </div>
              <div className="space-y-3 border-t border-forest/10 pt-5">
                <div className="skeleton h-3 w-24 rounded-full" />
                <div className="skeleton h-5 w-36 rounded-md" />
                <div className="skeleton h-5 w-36 rounded-md" />
                <div className="skeleton h-5 w-32 rounded-md" />
              </div>
              <div className="space-y-3 border-t border-forest/10 pt-5">
                <div className="skeleton h-3 w-16 rounded-full" />
                <div className="skeleton h-3 w-full rounded-full" />
              </div>
            </div>
          </aside>

          {/* Product category section skeletons */}
          <div className="space-y-12">
            {[0, 1].map((sec) => (
              <section key={sec}>
                <div className="mb-5 flex items-baseline justify-between border-b border-forest/10 pb-3">
                  <div className="skeleton h-8 w-40 rounded-lg" />
                  <div className="skeleton h-5 w-20 rounded-full" />
                </div>
                <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
                  {[0, 1, 2, 3, 4, 5].map((card) => (
                    <div key={card} className="overflow-hidden rounded-2xl bg-white shadow-[var(--shadow-card)]">
                      <div className="skeleton aspect-square w-full sm:aspect-[4/3.4]" />
                      <div className="space-y-3 p-3 sm:p-5">
                        <div className="skeleton h-3.5 w-20 rounded-full" />
                        <div className="skeleton h-6 w-3/4 rounded-md" />
                        <div className="hidden space-y-1.5 sm:block">
                          <div className="skeleton h-3.5 w-full rounded-full" />
                          <div className="skeleton h-3.5 w-4/5 rounded-full" />
                        </div>
                        <div className="flex items-center justify-between pt-2">
                          <div className="skeleton h-6 w-16 rounded-md" />
                          <div className="skeleton h-9 w-24 rounded-btn" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
