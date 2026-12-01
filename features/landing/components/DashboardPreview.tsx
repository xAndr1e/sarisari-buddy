const formatPeso = (amount: number) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(amount);

interface Stat {
  label: string;
  value: string;
  warning?: boolean;
}

const STATS: readonly Stat[] = [
  { label: "Today's Sales", value: formatPeso(3850) },
  { label: "Transactions", value: "42" },
  { label: "Products", value: "128" },
  { label: "Low Stock", value: "6", warning: true },
];

const WEEKLY_SALES = [
  { day: "Mon", amount: 2400 },
  { day: "Tue", amount: 3100 },
  { day: "Wed", amount: 2750 },
  { day: "Thu", amount: 3450 },
  { day: "Fri", amount: 3900 },
  { day: "Sat", amount: 4600 },
  { day: "Sun", amount: 3850 },
] as const;

const WEEK_TOTAL = WEEKLY_SALES.reduce((sum, d) => sum + d.amount, 0);
const WEEK_MAX = Math.max(...WEEKLY_SALES.map((d) => d.amount));

const RECENT_TRANSACTIONS = [
  { item: "Lucky Me Pancit Canton", qty: 3, total: 54, time: "2 min ago" },
  { item: "Coca-Cola", qty: 2, total: 44, time: "9 min ago" },
  { item: "Kopiko", qty: 5, total: 40, time: "15 min ago" },
  { item: "Piattos", qty: 2, total: 50, time: "21 min ago" },
] as const;

const LOW_STOCK = [
  { name: "Bear Brand", left: 4 },
  { name: "Safeguard", left: 3 },
  { name: "Piattos", left: 5 },
  { name: "Kopiko", left: 8 },
] as const;

export function DashboardPreview() {
  return (
    <figure className="rounded-xl border border-line bg-surface p-4 shadow-sm sm:p-5">
      <figcaption className="sr-only">
        Sample SariSariBuddy dashboard showing mock sales, transactions, and low-stock items.
      </figcaption>

      <div className="flex items-baseline justify-between gap-3">
        <p className="font-display text-base font-semibold text-ink">{"Aling Nena's Store"}</p>
        <p className="text-sm text-muted">Today</p>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {STATS.map((stat) => (
          <div
            key={stat.label}
            className={`rounded-lg border p-3 ${
              stat.warning ? "border-sun-400/60 bg-sun-100" : "border-line bg-background"
            }`}
          >
            <dt className="text-xs font-medium text-muted">{stat.label}</dt>
            <dd className="mt-1 text-lg font-bold tabular-nums text-ink">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 rounded-lg border border-line p-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-sm font-semibold text-ink">Weekly Sales</h3>
          <p className="text-sm font-semibold tabular-nums text-brand-700">
            {formatPeso(WEEK_TOTAL)}
          </p>
        </div>
        <ul className="mt-4 grid h-32 grid-cols-7 gap-2">
          {WEEKLY_SALES.map((entry, index) => {
            const isToday = index === WEEKLY_SALES.length - 1;
            return (
              <li key={entry.day} className="flex h-full flex-col justify-end gap-1.5">
                <div
                  className={`rounded-t-md ${isToday ? "bg-brand-600" : "bg-brand-100"}`}
                  style={{ height: `${(entry.amount / WEEK_MAX) * 80}%` }}
                />
                <span className="text-center text-[11px] text-muted">{entry.day}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 rounded-lg border border-line p-4">
          <h3 className="text-sm font-semibold text-ink">Recent Transactions</h3>
          <ul className="mt-3 space-y-3">
            {RECENT_TRANSACTIONS.map((tx) => (
              <li key={tx.item} className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">
                    {tx.item} ×{tx.qty}
                  </p>
                  <p className="text-xs text-muted">{tx.time}</p>
                </div>
                <p className="shrink-0 text-sm font-semibold tabular-nums text-ink">
                  {formatPeso(tx.total)}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 rounded-lg border border-line p-4">
          <h3 className="text-sm font-semibold text-ink">Running Low</h3>
          <ul className="mt-3 space-y-3">
            {LOW_STOCK.map((product) => (
              <li key={product.name} className="flex items-center justify-between gap-3">
                <p className="truncate text-sm font-medium text-ink">{product.name}</p>
                <span className="shrink-0 rounded-md bg-sun-100 px-2 py-0.5 text-xs font-semibold text-ink">
                  {product.left} left
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted">and 2 more products</p>
        </div>
      </div>
    </figure>
  );
}
