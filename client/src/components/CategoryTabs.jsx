export function CategoryTabs({ categories, activeCategoryId, onSelect }) {
  return (
    <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
      <button
        type="button"
        onClick={() => onSelect('all')}
        className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
          activeCategoryId === 'all'
            ? 'bg-gradient-to-r from-ember-500 to-amber-500 text-white shadow-lg shadow-ember-500/25'
            : 'border border-white/10 bg-white/[0.04] text-zinc-300 backdrop-blur-md hover:border-white/20 hover:text-white'
        }`}
      >
        All Dishes
      </button>

      {categories.map((category) => {
        const isActive = activeCategoryId === category.id;
        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onSelect(category.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
              isActive
                ? 'bg-gradient-to-r from-ember-500 to-amber-500 text-white shadow-lg shadow-ember-500/25'
                : 'border border-white/10 bg-white/[0.04] text-zinc-300 backdrop-blur-md hover:border-white/20 hover:text-white'
            }`}
          >
            {category.name}
          </button>
        );
      })}
    </div>
  );
}
