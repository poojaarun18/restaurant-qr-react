import { useEffect, useState } from 'react';
import { Star, MessageSquareQuote, Send, Trash2, Sparkles } from 'lucide-react';
import { Navbar } from '../components/Navbar';

const STORAGE_KEY = 'saffron_ember_reviews_v1';

const INITIAL_REVIEWS = [
  {
    id: 1,
    name: 'Aarav Sharma',
    rating: 5,
    dish: 'Hyderabadi Chicken Dum Biryani',
    comment:
      'Incredible aroma and perfectly balanced spices. Scanning the table QR and tracking our order live made dinner effortless.',
    date: '2 days ago',
  },
  {
    id: 2,
    name: 'Priya Nair',
    rating: 5,
    dish: 'Tandoori Paneer Tikka & Kesar Mango Lassi',
    comment:
      'Loved the smoky tandoor flavor and the pure veg options. Everything arrived hot at Table 4!',
    date: '5 days ago',
  },
  {
    id: 3,
    name: 'Rohan Mehta',
    rating: 5,
    dish: 'Murgh Makhani & Butter Garlic Naan',
    comment:
      'Best butter chicken in town. Being able to add a "less spicy" note directly on the order was super convenient.',
    date: '1 week ago',
  },
];

function deduplicateReviews(list) {
  const seen = new Set();
  const unique = [];
  for (const rev of list) {
    const key = `${String(rev.name || '').trim().toLowerCase()}::${String(rev.comment || '')
      .trim()
      .toLowerCase()}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(rev);
    }
  }
  return unique;
}

function loadReviews() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_REVIEWS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_REVIEWS;
    return deduplicateReviews(parsed);
  } catch {
    return INITIAL_REVIEWS;
  }
}

export function ReviewsPage() {
  const [reviews, setReviews] = useState(loadReviews);
  const [form, setForm] = useState({ name: '', dish: '', rating: 5, comment: '' });
  const [submitted, setSubmitted] = useState(false);
  const [duplicateError, setDuplicateError] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(deduplicateReviews(reviews)));
    } catch {
      // Ignore storage quota errors
    }
  }, [reviews]);

  function handleSubmit(e) {
    e.preventDefault();
    const cleanName = form.name.trim();
    const cleanComment = form.comment.trim();
    if (!cleanName || !cleanComment) return;

    const exists = reviews.some(
      (r) =>
        r.name.trim().toLowerCase() === cleanName.toLowerCase() &&
        r.comment.trim().toLowerCase() === cleanComment.toLowerCase()
    );

    if (exists) {
      setDuplicateError('This review is already posted. Duplicate reviews are not allowed.');
      setTimeout(() => setDuplicateError(null), 3500);
      return;
    }

    setDuplicateError(null);
    setReviews((prev) =>
      deduplicateReviews([
        {
          id: Date.now(),
          name: cleanName,
          dish: form.dish.trim() || 'Dining Experience',
          rating: Number(form.rating),
          comment: cleanComment,
          date: 'Just now',
        },
        ...prev,
      ])
    );
    setForm({ name: '', dish: '', rating: 5, comment: '' });
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  }

  function handleDelete(id) {
    setReviews((prev) => prev.filter((r) => r.id !== id));
  }

  return (
    <div className="min-h-screen pb-16 text-[#14241E]">
      <Navbar subtitle="Guest Reviews & Viewers" />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
        <div className="glass-panel p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700">
              <MessageSquareQuote className="h-4 w-4" />
              Guest Voices
            </p>
            <h1 className="mt-1 text-2xl font-bold text-[#14241E] sm:text-4xl">
              What Our Guests Say
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Showing {reviews.length} verified unique {reviews.length === 1 ? 'review' : 'reviews'}{' '}
              • Rated 4.9 / 5 across 1,200+ diners.
            </p>
          </div>
          <div className="flex items-center gap-1.5 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} className="h-4 w-4 text-amber-500 fill-amber-500" />
            ))}
            <span className="ml-1.5 text-sm font-extrabold text-[#14241E]">4.9</span>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <form onSubmit={handleSubmit} className="glass-panel p-6 space-y-4 h-fit">
            <h2 className="text-xl font-bold text-[#14241E]">Share Your Experience</h2>

            {submitted && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
                <Sparkles className="h-4 w-4 shrink-0" />
                Thank you! Your review has been added.
              </div>
            )}

            {duplicateError && (
              <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                {duplicateError}
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-600">Your Name</label>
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
              <label className="mb-1 block text-xs font-semibold text-stone-600">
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
              <label className="mb-1 block text-xs font-semibold text-stone-600">Rating</label>
              <select
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                className="glass-input w-full px-3 py-2.5 text-sm"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} Stars
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-600">Review</label>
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
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 py-3 text-sm font-bold text-white shadow-lg shadow-amber-700/25 hover:from-amber-600 hover:to-orange-700"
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
                    <h3 className="text-lg font-bold text-[#14241E]">{rev.name}</h3>
                    <p className="text-xs font-semibold text-amber-700">{rev.dish}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 text-amber-500 fill-amber-500" />
                      ))}
                    </div>
                    <span className="text-xs text-stone-500">{rev.date}</span>
                    {rev.id > 3 && (
                      <button
                        type="button"
                        onClick={() => handleDelete(rev.id)}
                        title="Remove review"
                        className="rounded-lg p-1 text-stone-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-stone-600">{rev.comment}</p>
              </article>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
