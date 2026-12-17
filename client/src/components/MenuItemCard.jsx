import { useState } from 'react';
import { Minus, Plus, MessageSquarePlus } from 'lucide-react';
import { Tilt3DCard } from './Tilt3DCard';
import { formatCurrency } from '../utils/format';

export function MenuItemCard({
  item,
  cartEntry,
  onAdd,
  onUpdateQuantity,
  onUpdateNote,
}) {
  const [showNoteInput, setShowNoteInput] = useState(Boolean(cartEntry?.note));
  const quantity = cartEntry?.quantity || 0;
  const note = cartEntry?.note || '';

  return (
    <Tilt3DCard maxTilt={7}>
      <article
        className={`glass-card group flex h-full flex-col overflow-hidden transition-all duration-300 ${
          item.is_available
            ? 'hover:border-emerald-700/50 hover:shadow-emerald-900/10'
            : 'opacity-65'
        }`}
      >
      <div className="relative h-48 w-full overflow-hidden bg-zinc-950">
        <img
          src={item.image_url || '/images/default-dish.jpg'}
          alt={item.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = '/images/default-dish.jpg';
          }}
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-white/25 bg-stone-900/80 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md">
          <span
            className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded-sm border ${
              item.is_veg ? 'border-emerald-400' : 'border-rose-400'
            }`}
            aria-label={item.is_veg ? 'Vegetarian' : 'Non-Vegetarian'}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                item.is_veg ? 'bg-emerald-400' : 'bg-rose-400'
              }`}
            />
          </span>
          <span className={item.is_veg ? '!text-emerald-300' : '!text-rose-300'}>
            {item.is_veg ? 'Pure Veg' : 'Non-Veg'}
          </span>
        </div>

        <span className="absolute bottom-3 right-3 rounded-xl border border-amber-300/40 bg-stone-900/85 px-3 py-1 text-sm font-extrabold !text-amber-300 backdrop-blur-md">
          {formatCurrency(item.price)}
        </span>

        {!item.is_available && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-[2px]">
            <span className="rounded-full border border-rose-500/40 bg-rose-500/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-rose-200">
              Currently Unavailable
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 gap-3.5">
        <div>
          <h3 className="text-base font-bold text-white leading-snug">{item.name}</h3>
        </div>

        <div className="space-y-2">
          {quantity === 0 ? (
            <button
              type="button"
              disabled={!item.is_available}
              onClick={() => onAdd(item)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-ember-500 to-amber-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-ember-500/20 transition-all hover:from-ember-600 hover:to-amber-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:from-zinc-800 disabled:to-zinc-800 disabled:text-zinc-500 disabled:shadow-none"
            >
              <Plus className="h-4 w-4" />
              {item.is_available ? 'Add to Order' : 'Unavailable'}
            </button>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center rounded-xl border border-ember-400/40 bg-black/40 p-1 backdrop-blur-md">
                  <button
                    type="button"
                    aria-label={`Decrease quantity of ${item.name}`}
                    onClick={() => onUpdateQuantity(item.id, quantity - 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-200 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-9 text-center text-sm font-bold text-white">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase quantity of ${item.name}`}
                    onClick={() => onUpdateQuantity(item.id, quantity + 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-ember-500 text-white hover:bg-ember-600 transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowNoteInput((prev) => !prev)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors ${
                    note || showNoteInput
                      ? 'bg-ember-500/20 text-amber-300 border border-ember-500/35'
                      : 'border border-white/10 bg-white/[0.05] text-zinc-300 hover:text-white'
                  }`}
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" />
                  {note ? 'Edit Note' : 'Add Note'}
                </button>
              </div>

              {(showNoteInput || note) && (
                <input
                  type="text"
                  value={note}
                  onChange={(e) => onUpdateNote(item.id, e.target.value)}
                  placeholder="Optional note (e.g., less spicy, extra butter)"
                  maxLength={200}
                  className="glass-input w-full px-3 py-2 text-xs"
                />
              )}
            </div>
          )}
        </div>
      </div>
      </article>
    </Tilt3DCard>
  );
}
