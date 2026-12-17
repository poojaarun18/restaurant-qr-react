import { Check, Clock, Flame, BellRing, Utensils } from 'lucide-react';

const STEPS = [
  {
    key: 'New',
    label: 'Order Received',
    description: 'Sent to the kitchen queue',
    icon: Clock,
  },
  {
    key: 'Preparing',
    label: 'Preparing',
    description: 'Chefs are cooking your dishes',
    icon: Flame,
  },
  {
    key: 'Ready',
    label: 'Ready',
    description: 'Freshly plated & ready to serve',
    icon: BellRing,
  },
  {
    key: 'Served',
    label: 'Served',
    description: 'Delivered to your table — enjoy!',
    icon: Utensils,
  },
];

export function OrderStatusStepper({ status }) {
  const currentIndex = Math.max(
    0,
    STEPS.findIndex((step) => step.key === status)
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          const isCompleted = index < currentIndex || status === 'Served';
          const isCurrent = index === currentIndex && status !== 'Served';

          return (
            <div
              key={step.key}
              className={`relative flex items-start gap-3 rounded-2xl border p-4 backdrop-blur-lg transition-all sm:flex-col sm:items-center sm:text-center ${
                isCurrent
                  ? 'border-amber-400/60 bg-ember-500/20 shadow-lg shadow-ember-500/15'
                  : isCompleted
                    ? 'border-emerald-400/40 bg-emerald-500/15'
                    : 'border-white/10 bg-white/[0.03] opacity-60'
              }`}
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
                  isCurrent
                    ? 'border-amber-300 bg-ember-500 text-white animate-pulse'
                    : isCompleted
                      ? 'border-emerald-300 bg-emerald-500 text-white'
                      : 'border-zinc-700 bg-black/50 text-zinc-500'
                }`}
              >
                {isCompleted ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
              </div>

              <div>
                <p
                  className={`text-sm font-bold ${
                    isCurrent
                      ? 'text-amber-300'
                      : isCompleted
                        ? 'text-emerald-300'
                        : 'text-zinc-400'
                  }`}
                >
                  {step.label}
                </p>
                <p className="mt-0.5 text-xs text-zinc-400">{step.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
