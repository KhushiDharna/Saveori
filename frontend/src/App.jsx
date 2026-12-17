
import { useState } from "react";
import {
  LayoutDashboard,
  FileText,
  Users,
  Package,
  Receipt,
  ChartNoAxesCombined,
  Settings,
  HelpCircle,
  Search,
  Bell,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  IndianRupee,
  Clock,
  Menu,
  X,
  ChevronDown,
  Download,
  MoreHorizontal,
  Wallet,
  Bot,
  Sparkles,
  Trash2,
  CalendarClock,
  Truck,
  Leaf,
  ChefHat,
} from "lucide-react";

import InvoiceMediaSection from "./InvoiceMediaSection.jsx";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Inventory", icon: Package },
  { name: "Food waste", icon: Trash2 },
  { name: "Suppliers", icon: Truck },
  { name: "Invoices", icon: FileText },
  { name: "Customers", icon: Users },
  { name: "Expenses", icon: Receipt },
  { name: "Reports", icon: ChartNoAxesCombined },
];

const expiringItems = [
  { item: "Paneer", category: "Dairy", quantity: "6 kg", expires: "Today", value: "₹2,160", days: 0 },
  { item: "Fresh coriander", category: "Produce", quantity: "2 kg", expires: "Tomorrow", value: "₹240", days: 1 },
  { item: "Curd", category: "Dairy", quantity: "10 kg", expires: "In 2 days", value: "₹700", days: 2 },
  { item: "Tomatoes", category: "Produce", quantity: "18 kg", expires: "In 3 days", value: "₹720", days: 3 },
  { item: "Chicken (cleaned)", category: "Meat", quantity: "8 kg", expires: "In 4 days", value: "₹1,920", days: 4 },
];

const wasteByCategory = [
  { category: "Produce", kg: 34, width: "w-[85%]" },
  { category: "Cooked food", kg: 22, width: "w-[55%]" },
  { category: "Dairy", kg: 12, width: "w-[30%]" },
  { category: "Bakery", kg: 8, width: "w-[20%]" },
];

const initialInvoices = [
  { id: "INV-104", customer: "Aarav Caterers", date: "02 Nov 2026", amount: "₹24,500", status: "Paid" },
  { id: "INV-103", customer: "Mehta Banquets", date: "01 Nov 2026", amount: "₹18,200", status: "Pending" },
  { id: "INV-102", customer: "Urban Tiffin Co.", date: "30 Oct 2026", amount: "₹42,800", status: "Overdue" },
  { id: "INV-101", customer: "Nova Café", date: "29 Oct 2026", amount: "₹12,600", status: "Paid" },
];

function formatRupees(value) {
  return `₹${Number(value).toLocaleString("en-IN")}`;
}

function formatDate(date) {
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function nextInvoiceId(invoices) {
  const highest = invoices.reduce((max, invoice) => {
    const number = Number(invoice.id.replace("INV-", ""));
    return Number.isNaN(number) ? max : Math.max(max, number);
  }, 100);
  return `INV-${highest + 1}`;
}

function matchesSearch(values, search) {
  const query = search.trim().toLowerCase();
  if (!query) return true;
  return values.some((value) => String(value).toLowerCase().includes(query));
}

const chartData = [
  { month: "May", height: 42 },
  { month: "Jun", height: 57 },
  { month: "Jul", height: 49 },
  { month: "Aug", height: 73 },
  { month: "Sep", height: 65 },
  { month: "Oct", height: 90 },
];

function Sidebar({ active, setActive, mobileOpen, setMobileOpen }) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col
        bg-[#30261E] text-white transition-transform duration-300
        lg:static lg:translate-x-0
        ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-20 items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center
              rounded-xl bg-[#B89A70] text-[#30261E]">
              <Leaf size={21} strokeWidth={2.5} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight">saveori</h1>
              <p className="text-[10px] tracking-[2px] text-[#BDB1A4]">
                FOOD MANAGEMENT
              </p>
            </div>
          </div>

          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-2 text-[#D5C9BD] hover:bg-white/10 lg:hidden"
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-[10px] font-semibold tracking-[1.8px]
            text-[#A99B8C]">
            WORKSPACE
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const selected = active === item.name;

              return (
                <button
                  key={item.name}
                  onClick={() => {
                    setActive(item.name);
                    setMobileOpen(false);
                  }}
                  className={`group relative flex w-full items-center gap-3
                    rounded-lg px-3 py-3 text-sm transition-colors duration-200
                    ${
                      selected
                        ? "bg-[#4B3C2F] text-white"
                        : "text-[#C6B9AC] hover:bg-[#42352A] hover:text-white"
                    }`}
                >
                  {selected && (
                    <span className="absolute bottom-2 left-0 top-2 w-[3px]
                      rounded-r bg-[#D2B58C]" />
                  )}

                  <Icon
                    size={18}
                    className={selected
                      ? "text-[#D8BB91]"
                      : "text-[#B8A99A] group-hover:text-[#E0C49B]"}
                  />

                  {item.name}
                </button>
              );
            })}
          </nav>

          <p className="mb-3 mt-7 px-3 text-[10px] font-semibold tracking-[1.8px]
            text-[#A99B8C]">
            KITCHEN
          </p>

          {/* Plain HTML + CSS page (no JavaScript), served from public/kitchen-guide */}
          <a
            href="/kitchen-guide/index.html"
            className="group flex w-full items-center gap-3 rounded-lg px-3 py-3
              text-sm text-[#C6B9AC] transition-colors duration-200
              hover:bg-[#42352A] hover:text-white"
          >
            <ChefHat
              size={18}
              className="text-[#B8A99A] group-hover:text-[#E0C49B]"
            />
            Kitchen guide
          </a>
        </div>

        <div className="mt-auto px-4 pb-5">
          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
            <div className="mb-3 flex items-center gap-2">
              <Sparkles size={16} className="text-[#D8BB91]" />
              <span className="text-xs font-semibold">Saveori Intelligence</span>
            </div>

            <p className="text-xs leading-5 text-[#C6B9AC]">
              Spot food before it expires and see what waste costs you.
            </p>
          </div>

          <button className="mt-4 flex w-full items-center gap-3 rounded-lg
            px-3 py-3 text-sm text-[#C6B9AC] hover:bg-[#42352A]
            hover:text-white">
            <HelpCircle size={18} />
            Help & Support
          </button>

          <button className="flex w-full items-center gap-3 rounded-lg
            px-3 py-3 text-sm text-[#C6B9AC] hover:bg-[#42352A]
            hover:text-white">
            <Settings size={18} />
            Settings
          </button>

          <div className="mt-4 flex items-center gap-3 border-t
            border-white/10 pt-5">
            <div className="flex h-9 w-9 items-center justify-center
              rounded-full bg-[#D9C7AE] text-xs font-bold text-[#30261E]">
              S
            </div>

            <div>
              <p className="text-sm font-medium">Saveori Admin</p>
              <p className="text-xs text-[#A99B8C]">Kitchen Manager</p>
            </div>

            <ChevronDown size={16} className="ml-auto text-[#A99B8C]" />
          </div>
        </div>
      </aside>
    </>
  );
}

function StatCard({ title, amount, change, icon: Icon, note, down, goodWhenDown }) {
  const good = goodWhenDown ? down : !down;

  return (
    <div className="rounded-xl border border-[#E9E3DA] bg-white p-5
      transition duration-200 hover:-translate-y-0.5 hover:border-[#D8C7AE]
      hover:shadow-[0_6px_20px_rgba(55,40,25,0.06)]">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[#81786E]">{title}</p>

        <div className="rounded-lg bg-[#F5F0E8] p-2.5 text-[#846A49]">
          <Icon size={18} />
        </div>
      </div>

      <h3 className="mt-4 text-[25px] font-semibold tracking-tight
        text-[#30261E]">
        {amount}
      </h3>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className={`flex items-center gap-1 text-xs font-medium
          ${good ? "text-emerald-700" : "text-red-600"}`}>
          {down ? <ArrowDownRight size={14} /> : <ArrowUpRight size={14} />}
          {change}
        </span>

        <span className="text-xs text-[#A39A90]">{note}</span>
      </div>
    </div>
  );
}

function RevenueChart() {
  return (
    <section className="rounded-xl border border-[#E9E3DA] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-[#30261E]">Revenue overview</h3>
          <p className="mt-1 text-xs text-[#A39A90]">
            A look at your income over the last six months
          </p>
        </div>

        <button className="rounded-lg border border-[#E9E3DA] px-3 py-2
          text-xs text-[#6F655A] hover:bg-[#F8F5F0]">
          Last 6 months
          <ChevronDown size={13} className="ml-2 inline" />
        </button>
      </div>

      <div className="mt-7 flex h-48">
        <div className="flex flex-col justify-between pb-6 pr-3
          text-[10px] text-[#A39A90]">
          <span>₹5L</span>
          <span>₹4L</span>
          <span>₹3L</span>
          <span>₹2L</span>
          <span>₹1L</span>
          <span>₹0</span>
        </div>

        <div className="relative flex flex-1 items-end justify-around
          border-b border-l border-[#EDE8E1]">
          <div className="pointer-events-none absolute inset-0 flex
            flex-col justify-between">
            {[1, 2, 3, 4, 5].map((line) => (
              <div key={line} className="border-t border-dashed border-[#F0ECE6]" />
            ))}
          </div>

          {chartData.map((item, index) => (
            <div key={item.month}
              className="relative z-10 flex h-full flex-1 items-end
              justify-center px-1">
              <div
                title={`${item.month} revenue`}
                style={{ height: `${item.height}%` }}
                className={`w-full max-w-9 rounded-t-md transition-colors
                  hover:bg-[#8B6C48]
                  ${index === 5 ? "bg-[#9C7B53]" : "bg-[#E3D6C3]"}`}
              />

              <span className="absolute -bottom-6 text-[11px] text-[#9A9085]">
                {item.month}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ExpiringTable({ search, onOpenInventory }) {
  const items = expiringItems.filter((row) =>
    matchesSearch([row.item, row.category, row.expires], search),
  );

  return (
    <section className="rounded-xl border border-[#E9E3DA] bg-white p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-[#30261E]">Expiring soon</h3>
          <p className="mt-1 text-xs text-[#A39A90]">
            Use or sell these items first to cut waste
          </p>
        </div>

        {onOpenInventory && (
          <button
            onClick={onOpenInventory}
            className="text-sm font-medium text-[#8B6C48]
            hover:text-[#30261E] hover:underline">
            Open inventory →
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left">
          <thead>
            <tr className="border-y border-[#F0ECE6] text-xs text-[#9A9085]">
              <th className="py-3 pl-2 font-medium">Item</th>
              <th className="py-3 font-medium">Category</th>
              <th className="py-3 font-medium">Quantity</th>
              <th className="py-3 font-medium">Stock value</th>
              <th className="py-3 pr-2 font-medium">Expires</th>
            </tr>
          </thead>

          <tbody>
            {items.map((row) => (
              <tr key={row.item}
                className="border-b border-[#F4F0EA] last:border-0
                hover:bg-[#FBF9F6]">
                <td className="py-4 pl-2 text-sm font-medium text-[#4C4135]">
                  {row.item}
                </td>
                <td className="py-4 text-sm text-[#6F655A]">{row.category}</td>
                <td className="py-4 text-sm text-[#6F655A]">{row.quantity}</td>
                <td className="py-4 text-sm font-medium text-[#4C4135]">
                  {row.value}
                </td>
                <td className="py-4 pr-2">
                  <span className={`rounded-full px-2.5 py-1 text-xs
                    ${
                      row.days <= 1
                        ? "bg-[#F9E9E5] text-[#A85A4A]"
                        : row.days <= 2
                        ? "bg-[#FBF1DB] text-[#98722D]"
                        : "bg-[#EAF4EC] text-[#477A50]"
                    }`}>
                    {row.expires}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {items.length === 0 && (
        <p className="py-8 text-center text-sm text-[#9A9085]">
          No items match "{search.trim()}".
        </p>
      )}
    </section>
  );
}

function WasteSummary() {
  const total = wasteByCategory.reduce((sum, row) => sum + row.kg, 0);

  return (
    <section className="rounded-xl border border-[#E9E3DA] bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold">Food waste by category</h3>
          <p className="mt-1 text-xs text-[#A39A90]">October 2026</p>
        </div>

        <div className="rounded-lg bg-[#F5F0E8] p-2.5 text-[#846A49]">
          <Trash2 size={18} />
        </div>
      </div>

      <div className="mt-7 space-y-5">
        {wasteByCategory.map((row) => (
          <div key={row.category}>
            <div className="mb-2 flex justify-between text-sm">
              <span className="text-[#81786E]">{row.category}</span>
              <span className="font-medium">{row.kg} kg</span>
            </div>
            <div className="h-2 rounded-full bg-[#F0ECE6]">
              <div className={`h-2 ${row.width} rounded-full bg-[#9C7B53]`} />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-7 rounded-lg bg-[#F7F3EC] p-4">
        <p className="text-xs text-[#81786E]">Total wasted · estimated cost</p>
        <h3 className="mt-1 text-2xl font-semibold">{total} kg · ₹9,850</h3>
      </div>
    </section>
  );
}

function InvoiceTable({
  invoices,
  search,
  filter,
  setFilter,
  title = "Recent invoices",
  limit,
  onViewAll,
}) {
  const filters = ["All", "Paid", "Pending", "Overdue"];

  const filteredInvoices = invoices.filter(
    (invoice) =>
      (filter === "All" || invoice.status === filter) &&
      matchesSearch(
        [invoice.id, invoice.customer, invoice.date, invoice.amount, invoice.status],
        search,
      ),
  );
  const visibleInvoices = limit
    ? filteredInvoices.slice(0, limit)
    : filteredInvoices;

  return (
    <section className="rounded-xl border border-[#E9E3DA] bg-white p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-[#30261E]">{title}</h3>
          <p className="mt-1 text-xs text-[#A39A90]">
            Keep track of your latest billing activity
          </p>
        </div>

        {onViewAll && (
          <button
            onClick={onViewAll}
            className="text-sm font-medium text-[#8B6C48]
            hover:text-[#30261E] hover:underline">
            View all →
          </button>
        )}
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {filters.map((item) => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={`rounded-md px-3 py-1.5 text-xs transition
              ${
                filter === item
                  ? "bg-[#30261E] text-white"
                  : "bg-[#F5F1EA] text-[#756B60] hover:bg-[#E9DFD1]"
              }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-left">
          <thead>
            <tr className="border-y border-[#F0ECE6] text-xs text-[#9A9085]">
              <th className="py-3 pl-2 font-medium">Invoice</th>
              <th className="py-3 font-medium">Customer</th>
              <th className="py-3 font-medium">Date</th>
              <th className="py-3 font-medium">Amount</th>
              <th className="py-3 font-medium">Status</th>
              <th className="py-3 pr-2 text-right font-medium"> </th>
            </tr>
          </thead>

          <tbody>
            {visibleInvoices.map((invoice) => (
              <tr key={invoice.id}
                className="border-b border-[#F4F0EA] last:border-0
                hover:bg-[#FBF9F6]">
                <td className="py-4 pl-2 text-sm font-medium text-[#4C4135]">
                  {invoice.id}
                </td>

                <td className="py-4 text-sm text-[#6F655A]">
                  {invoice.customer}
                </td>

                <td className="py-4 text-xs text-[#9A9085]">
                  {invoice.date}
                </td>

                <td className="py-4 text-sm font-medium text-[#4C4135]">
                  {invoice.amount}
                </td>

                <td className="py-4">
                  <span className={`rounded-full px-2.5 py-1 text-xs
                    ${
                      invoice.status === "Paid"
                        ? "bg-[#EAF4EC] text-[#477A50]"
                        : invoice.status === "Pending"
                        ? "bg-[#FBF1DB] text-[#98722D]"
                        : "bg-[#F9E9E5] text-[#A85A4A]"
                    }`}>
                    {invoice.status}
                  </span>
                </td>

                <td className="py-4 pr-2 text-right">
                  <button
                    aria-label={`More actions for ${invoice.id}`}
                    className="rounded-md p-1.5 text-[#A39A90]
                    hover:bg-[#F0ECE6] hover:text-[#30261E]">
                    <MoreHorizontal size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {visibleInvoices.length === 0 && (
        <p className="py-8 text-center text-sm text-[#9A9085]">
          {search.trim()
            ? `No invoices match "${search.trim()}".`
            : "No invoices found."}
        </p>
      )}
    </section>
  );
}

function CustomersView({ invoices, search }) {
  const customers = Object.values(
    invoices.reduce((all, invoice) => {
      const amount = Number(invoice.amount.replace(/[^0-9]/g, ""));
      const entry = all[invoice.customer] ?? {
        name: invoice.customer,
        invoices: 0,
        total: 0,
      };
      entry.invoices += 1;
      entry.total += amount;
      all[invoice.customer] = entry;
      return all;
    }, {}),
  ).filter((customer) => matchesSearch([customer.name], search));

  return (
    <section className="rounded-xl border border-[#E9E3DA] bg-white p-5 sm:p-6">
      <h3 className="font-semibold text-[#30261E]">Customers</h3>
      <p className="mt-1 text-xs text-[#A39A90]">
        Everyone you have billed so far
      </p>

      <ul className="mt-5 divide-y divide-[#F4F0EA]">
        {customers.map((customer) => (
          <li key={customer.name}
            className="flex items-center justify-between py-4">
            <div>
              <p className="text-sm font-medium text-[#4C4135]">
                {customer.name}
              </p>
              <p className="text-xs text-[#9A9085]">
                {customer.invoices} invoice{customer.invoices === 1 ? "" : "s"}
              </p>
            </div>
            <span className="text-sm font-medium text-[#4C4135]">
              {formatRupees(customer.total)}
            </span>
          </li>
        ))}
      </ul>

      {customers.length === 0 && (
        <p className="py-8 text-center text-sm text-[#9A9085]">
          No customers found.
        </p>
      )}
    </section>
  );
}

function PlaceholderView({ name }) {
  return (
    <section className="rounded-xl border border-dashed border-[#D8C7AE]
      bg-white p-10 text-center">
      <h3 className="font-semibold text-[#30261E]">{name}</h3>
      <p className="mt-2 text-sm text-[#81786E]">
        This section is coming soon.
      </p>
    </section>
  );
}

function App() {
  const [active, setActive] = useState("Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState("");
  const [invoices, setInvoices] = useState(initialInvoices);
  const [invoiceName, setInvoiceName] = useState("");
  const [invoiceAmount, setInvoiceAmount] = useState("");
  const [message, setMessage] = useState("");
  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  function createInvoice(event) {
    event.preventDefault();
    const invoice = {
      id: nextInvoiceId(invoices),
      customer: invoiceName.trim(),
      date: formatDate(new Date()),
      amount: formatRupees(invoiceAmount),
      status: "Pending",
    };
    setInvoices([invoice, ...invoices]);
    setMessage(`${invoice.id} created for ${invoice.customer} — ${invoice.amount}`);
    setModal("");
    setInvoiceName("");
    setInvoiceAmount("");
  }

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#30261E]">
      <div className="flex min-h-screen">
        <Sidebar
          active={active}
          setActive={setActive}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
        />

        <main className="min-w-0 flex-1">
          {/* Top Header */}
          <header className="sticky top-0 z-30 flex h-[72px] items-center
            justify-between border-b border-[#E9E3DA] bg-[#F7F5F0]/95
            px-4 backdrop-blur sm:px-7">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
                className="rounded-lg p-2 text-[#6F655A]
                hover:bg-[#EDE6DB] lg:hidden">
                <Menu size={21} />
              </button>

              <div>
                <h2 className="text-lg font-semibold">{active}</h2>
                <p className="hidden text-xs text-[#9A9085] sm:block">
                  Welcome back. Here's your kitchen and finances at a glance.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative hidden md:block">
                <Search size={15} className="absolute left-3 top-1/2
                  -translate-y-1/2 text-[#A39A90]" />

                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search..."
                  className="w-48 rounded-lg border border-[#E9E3DA]
                    bg-white py-2 pl-9 pr-3 text-sm outline-none
                    focus:border-[#B89A70] focus:ring-2
                    focus:ring-[#B89A70]/10"
                />
              </div>

              <button
                aria-label="Notifications"
                className="relative rounded-lg border border-[#E9E3DA]
                bg-white p-2.5 text-[#766B5F] hover:bg-[#F0ECE6]">
                <Bell size={17} />
                <span className="absolute right-2 top-2 h-1.5 w-1.5
                  rounded-full bg-[#B58A55]" />
              </button>

              <div className="flex h-9 w-9 items-center justify-center
                rounded-full bg-[#E6D7C2] text-xs font-semibold text-[#5B4530]">
                SA
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-[1500px] space-y-6 p-4 sm:p-7">
            {/* Page Heading */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase text-[#9A9085]">
                  {today}
                </p>

                <h1 className="mt-2 text-2xl font-semibold tracking-tight
                  text-[#30261E] sm:text-[30px]">
                  {active === "Dashboard" ? "Kitchen overview" : active}
                </h1>
              </div>

              <button
                onClick={() => setModal("invoice")}
                className="flex items-center gap-2 rounded-lg bg-[#30261E]
                  px-4 py-2.5 text-sm font-medium text-white
                  hover:bg-[#514031] active:scale-[0.98]">
                <Plus size={17} />
                Create invoice
              </button>
            </div>

            {active === "Invoices" && (
              <InvoiceTable
                invoices={invoices}
                search={search}
                filter={filter}
                setFilter={setFilter}
                title="All invoices"
              />
            )}

            {active === "Customers" && (
              <CustomersView invoices={invoices} search={search} />
            )}

            {active === "Reports" && <RevenueChart />}

            {active === "Inventory" && <ExpiringTable search={search} />}

            {active === "Food waste" && <WasteSummary />}

            {(active === "Suppliers" || active === "Expenses") && (
              <PlaceholderView name={active} />
            )}

            {active === "Dashboard" && (
            <>
            {/* Statistics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2
              lg:grid-cols-3 xl:grid-cols-5">
              <StatCard
                title="Total revenue"
                amount="₹2,50,000"
                change="+12.4%"
                note="vs last month"
                icon={Wallet}
              />

              <StatCard
                title="Food waste"
                amount="76 kg"
                change="-9.2%"
                note="vs last month"
                icon={Trash2}
                down
                goodWhenDown
              />

              <StatCard
                title="Expiring this week"
                amount="12 items"
                change="+3"
                note="vs last week"
                icon={CalendarClock}
                goodWhenDown
              />

              <StatCard
                title="Outstanding"
                amount="₹45,000"
                change="-4.3%"
                note="vs last month"
                icon={Clock}
                down
                goodWhenDown
              />

              <StatCard
                title="GST collected"
                amount="₹37,500"
                change="+10.5%"
                note="this month"
                icon={IndianRupee}
              />
            </div>

            {/* Food inventory and waste */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
              <div className="xl:col-span-2">
                <ExpiringTable
                  search={search}
                  onOpenInventory={() => setActive("Inventory")}
                />
              </div>

              <WasteSummary />
            </div>

            {/* Finance analytics */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
              <div className="xl:col-span-2">
                <RevenueChart />
              </div>

              <section className="rounded-xl border border-[#E9E3DA]
                bg-white p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">GST summary</h3>
                    <p className="mt-1 text-xs text-[#A39A90]">
                      October 2026
                    </p>
                  </div>

                  <div className="rounded-lg bg-[#F5F0E8] p-2.5 text-[#846A49]">
                    <Receipt size={18} />
                  </div>
                </div>

                <div className="mt-7 space-y-5">
                  <div>
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="text-[#81786E]">CGST</span>
                      <span className="font-medium">₹18,750</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F0ECE6]">
                      <div className="h-2 w-1/2 rounded-full bg-[#9C7B53]" />
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="text-[#81786E]">SGST</span>
                      <span className="font-medium">₹18,750</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F0ECE6]">
                      <div className="h-2 w-1/2 rounded-full bg-[#C6AD8B]" />
                    </div>
                  </div>
                </div>

                <div className="mt-7 rounded-lg bg-[#F7F3EC] p-4">
                  <p className="text-xs text-[#81786E]">
                    Total GST collected
                  </p>
                  <h3 className="mt-1 text-2xl font-semibold">₹37,500</h3>
                </div>

                <button className="mt-4 flex w-full items-center
                  justify-center gap-2 rounded-lg border border-[#E9E3DA]
                  py-2.5 text-sm text-[#6F655A]
                  hover:bg-[#F8F5F0] hover:text-[#30261E]">
                  <Download size={15} />
                  Download report
                </button>
              </section>
            </div>

            {/* Invoices and Plugin */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
              <div className="xl:col-span-2">
                <InvoiceTable
                  invoices={invoices}
                  limit={5}
                  search={search}
                  filter={filter}
                  setFilter={setFilter}
                  onViewAll={() => setActive("Invoices")}
                />
              </div>

              <section className="flex flex-col rounded-xl bg-[#EAE1D3]
                p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-[#D5C1A5] p-2.5 text-[#59432D]">
                    <Bot size={22} />
                  </div>

                  <div>
                    <p className="text-xs text-[#8D7659]">YOUR BUSINESS HELPER</p>
                    <h3 className="font-semibold text-[#30261E]">
                      Saveori AI
                    </h3>
                  </div>
                </div>

                <p className="mt-5 text-sm leading-6 text-[#6F5D49]">
                  Ask about expiring stock, food waste, revenue or pending
                  payments.
                </p>

                <div className="mt-5 space-y-2">
                  <button
                    onClick={() => setModal("ai")}
                    className="w-full rounded-lg border border-[#D5C1A5]
                    bg-white/60 px-3 py-2.5 text-left text-xs
                    text-[#59432D] hover:bg-white">
                    "What should we use up this week?"
                  </button>

                  <button
                    onClick={() => setModal("ai")}
                    className="w-full rounded-lg border border-[#D5C1A5]
                    bg-white/60 px-3 py-2.5 text-left text-xs
                    text-[#59432D] hover:bg-white">
                    "Summarise this month's revenue"
                  </button>
                </div>

                <button
                  onClick={() => setModal("ai")}
                  className="mt-auto flex items-center justify-center gap-2
                  rounded-lg bg-[#30261E] py-3 text-sm font-medium
                  text-white hover:bg-[#514031]">
                  <Sparkles size={16} />
                  Ask AI assistant
                </button>
              </section>
            </div>

            <InvoiceMediaSection />
            </>
            )}

            <footer className="flex flex-wrap justify-between gap-3
              border-t border-[#E9E3DA] py-4 text-xs text-[#A39A90]">
              <p>© 2026 Saveori. Food management with finance built in.</p>
              <p>Designed for Indian food businesses</p>
            </footer>
          </div>
        </main>
      </div>

      {/* Simple modal interactions */}
      {modal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center
          bg-black/40 p-4" onClick={() => setModal("")}>
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}>
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-[#30261E]">
                {modal === "invoice" ? "Create invoice" : "Saveori AI Assistant"}
              </h3>

              <button
                onClick={() => setModal("")}
                className="rounded-lg p-2 text-[#8B8176] hover:bg-[#F5F1EA]"
                aria-label="Close dialog">
                <X size={18} />
              </button>
            </div>

            {modal === "invoice" ? (
              <form onSubmit={createInvoice} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm text-[#6F655A]">
                    Customer name
                  </label>
                  <input
                    required
                    value={invoiceName}
                    onChange={(event) => setInvoiceName(event.target.value)}
                    placeholder="Enter customer name"
                    className="w-full rounded-lg border border-[#E9E3DA]
                    px-3 py-2.5 text-sm outline-none
                    focus:border-[#B89A70]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm text-[#6F655A]">
                    Amount (₹)
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={invoiceAmount}
                    onChange={(event) => setInvoiceAmount(event.target.value)}
                    placeholder="Enter amount"
                    className="w-full rounded-lg border border-[#E9E3DA]
                    px-3 py-2.5 text-sm outline-none
                    focus:border-[#B89A70]"
                  />
                </div>

                <button type="submit"
                  className="w-full rounded-lg bg-[#30261E] py-3
                  text-sm font-medium text-white hover:bg-[#514031]">
                  Save draft
                </button>
              </form>
            ) : (
              <div>
                <p className="text-sm leading-6 text-[#6F655A]">
                  Your AI assistant will help you understand your stock, food
                  waste and finances. Connect an AI service to enable live
                  answers.
                </p>

                <button
                  onClick={() => setModal("")}
                  className="mt-5 w-full rounded-lg bg-[#30261E] py-3
                  text-sm font-medium text-white hover:bg-[#514031]">
                  Got it
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {message && (
        <div className="fixed bottom-5 right-5 z-[70] max-w-sm rounded-xl
          bg-[#30261E] px-5 py-4 text-sm text-white shadow-lg">
          {message}
          <button
            onClick={() => setMessage("")}
            className="ml-3 text-[#D8BB91] hover:text-white">
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
