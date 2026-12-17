import { useState } from 'react';
import { Star, MessageSquareQuote, Send } from 'lucide-react';
import { Navbar } from '../components/Navbar';

const INITIAL_REVIEWS = [
  {
    id: 1,
    name: 'Aarav Sharma',
    rating: 5,
    dish: 'Hyderabadi Chicken Dum Biryani',
    comment: 'Incredible aroma and perfectly balanced spices. Scanning the table QR and tracking our order live made dinner effortless.',
    date: '2 days ago',
  },
  {
    id: 2,
    name: 'Priya Nair',
    rating: 5,
    dish: 'Paneer Tikka Angara & Mango Lassi',
    comment: 'Loved the smoky tandoor flavor and the pure veg options. Everything arrived hot at Table 4!',
    date: '5 days ago',
  },
  {
    id: 3,
    name: 'Rohan Mehta',
    rating: 5,
    dish: 'Old Delhi Butter Chicken & Garlic Naan',
    comment: 'Best butter chicken in town. Being able to add a "less spicy" note directly on the order was super convenient.',
    date: '1 week ago',
  },
];

export function ReviewsPage() {
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [form, setForm] = useState({ name: '', dish: '', rating: 5, comment: '' });
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.comment.trim()) return;
    setReviews((prev) => [
      {
        id: Date.now(),
        name: form.name.trim(),
        dish: form.dish.trim() || 'Dining Experience',
        rating: Number(form.rating),
        comment: form.comment.trim(),
        date: 'Just now',
      },
      ...prev,
    ]);
    setForm({ name: '', dish: '', rating: 5, comment: '' });
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  }

  return (
    <div className="min-h-screen pb-16 text-zinc-100">
      <Navbar subtitle="Guest Reviews & Viewers" />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
        <div className="glass-panel p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <MessageSquareQuote className="h-4 w-4" />
              Guest Voices
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-4xl">
              What Our Guests Say
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Rated 4.9 / 5 across 1,200+ diners at Saffron &amp; Ember.
            </p>
          </div>
          <div className="flex items-center gap-1.5 rounded-2xl border border-amber-400/30 bg-amber-500/15 px-4 py-2.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} className="h-4 w-4 text-amber-400 fill-amber-400" />
            ))}
            <span className="ml-1.5 text-sm font-extrabold text-white">4.9</span>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <form onSubmit={handleSubmit} className="glass-panel p-6 space-y-4 h-fit">
            <h2 className="text-lg font-bold text-white">Share Your Experience</h2>

            {submitted && (
              <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 p-3 text-xs font-semibold text-emerald-300">
                Thank you! Your review has been added.
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-400">Your Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Ananya Verma"
                className="glass-input w-full px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-400">
                Favorite Dish
              </label>
              <input
                type="text"
                value={form.dish}
                onChange={(e) => setForm({ ...form, dish: e.target.value })}
                placeholder="e.g., Paneer Butter Masala"
                className="glass-input w-full px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-400">Rating</label>
              <select
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                className="glass-input w-full px-3 py-2.5 text-sm"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r} className="bg-zinc-900">
                    {r} Stars
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-400">Review</label>
              <textarea
                rows={3}
                required
                value={form.comment}
                onChange={(e) => setForm({ ...form, comment: e.target.value })}
                placeholder="Tell us about the food and service..."
                className="glass-input w-full px-3 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-ember-500 to-amber-500 py-3 text-sm font-bold text-white shadow-lg shadow-ember-500/20 hover:from-ember-600 hover:to-amber-600"
            >
              <Send className="h-4 w-4" />
              Post Review
            </button>
          </form>

          <div className="lg:col-span-2 space-y-4">
            {reviews.map((rev) => (
              <article key={rev.id} className="glass-card p-5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-white">{rev.name}</h3>
                    <p className="text-xs font-semibold text-amber-300">{rev.dish}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 text-amber-400 fill-amber-400" />
                    ))}
                    <span className="ml-2 text-xs text-zinc-500">{rev.date}</span>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-zinc-300">{rev.comment}</p>
              </article>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
