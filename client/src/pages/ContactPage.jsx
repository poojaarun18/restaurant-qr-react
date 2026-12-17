import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2 } from 'lucide-react';
import { Navbar } from '../components/Navbar';

export function ContactPage() {
  const [form, setForm] = useState({ name: '', phone: '', message: '' });
  const [sent, setSent] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) return;
    setSent(true);
    setForm({ name: '', phone: '', message: '' });
  }

  return (
    <div className="min-h-screen pb-16 text-zinc-100">
      <Navbar subtitle="Contact & Location" />

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
        <div className="glass-panel p-6 sm:p-8">
          <h1 className="text-2xl font-extrabold text-white sm:text-4xl">Visit or Contact Us</h1>
          <p className="mt-1.5 text-sm text-zinc-400">
            Questions about group dining, private events, or catering? Reach out anytime.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="glass-panel p-6 space-y-5">
            <h2 className="text-lg font-bold text-white">Restaurant Details</h2>

            <div className="space-y-4 text-sm text-zinc-300">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
                <div>
                  <p className="font-bold text-white">Address</p>
                  <p className="text-xs text-zinc-400">
                    42, Church Street &amp; MG Road Junction, Bengaluru, Karnataka 560001
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 shrink-0 text-emerald-400 mt-0.5" />
                <div>
                  <p className="font-bold text-white">Opening Hours</p>
                  <p className="text-xs text-zinc-400">Monday – Sunday: 11:00 AM – 11:30 PM</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 shrink-0 text-ember-400 mt-0.5" />
                <div>
                  <p className="font-bold text-white">Phone</p>
                  <p className="text-xs text-zinc-400">+91 98765 43210</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 shrink-0 text-amber-300 mt-0.5" />
                <div>
                  <p className="font-bold text-white">Email</p>
                  <p className="text-xs text-zinc-400">hello@saffronandember.in</p>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="glass-panel p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">Send a Message</h2>

            {sent && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 p-3 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                Message received! Our hospitality team will contact you shortly.
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-400">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your name"
                className="glass-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-400">
                Phone Number
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="glass-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-400">Message</label>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Event inquiry, feedback, or table request..."
                className="glass-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-ember-500 to-amber-500 py-3 text-sm font-bold text-white shadow-lg shadow-ember-500/20 hover:from-ember-600 hover:to-amber-600"
            >
              <Send className="h-4 w-4" />
              Send Message
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
