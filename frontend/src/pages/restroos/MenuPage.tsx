import RestroosLogo from "@/components/restroos/RestroosLogo";
import { useCart } from "@/contexts/CartContext";
import { menuService, type Category, type MenuItem } from "@/services/menuService";
import { orderService } from "@/services/orderService";
import { tableService, type DiningTable } from "@/services/tableService";
import axios from "axios";
import { Clock, Leaf, Plus, QrCode, Search, ShoppingCart, UtensilsCrossed } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";

const BACKEND_ORIGIN =
  (import.meta.env.VITE_API_URL || "http://localhost:8080/api").replace(/\/api$/, "");

export default function MenuPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const tableIdParam = searchParams.get("table");

  const { items: cartItems, addItem, updateQty, clearCart, totalCount, subtotal } = useCart();

  const [tableInfo, setTableInfo] = useState<DiningTable | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>(undefined);
  const [search, setSearch] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const [sort, setSort] = useState("");
  const [loading, setLoading] = useState(true);

  // Guest QR checkout state
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [placingQr, setPlacingQr] = useState(false);

  useEffect(() => {
    menuService.getPublicCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    if (!tableIdParam) {
      setTableInfo(null);
      return;
    }
    const id = Number(tableIdParam);
    if (!Number.isNaN(id)) {
      tableService.getPublicTable(id).then(setTableInfo).catch(() => setTableInfo(null));
    }
  }, [tableIdParam]);

  useEffect(() => {
    setLoading(true);
    menuService
      .getPublicItems({
        categoryId: selectedCategory,
        search: search || undefined,
        vegetarian: vegOnly ? true : undefined,
        sort: sort || undefined,
      })
      .then(setItems)
      .finally(() => setLoading(false));
  }, [selectedCategory, search, vegOnly, sort]);

  const handleAdd = (item: MenuItem) => {
    addItem(item);
    toast.success(`Added ${item.name} to cart`);
  };

  const handleQrOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (!tableInfo || cartItems.length === 0) return;
    setPlacingQr(true);
    try {
      const created = await orderService.placeQrOrder({
        tableId: tableInfo.id,
        guestName,
        guestPhone,
        notes,
        items: cartItems.map((c) => ({ menuItemId: c.menuItem.id, quantity: c.quantity })),
      });
      clearCart();
      toast.success(`Order ${created.orderNumber} sent to kitchen!`);
      navigate(`/track/${created.orderNumber}`);
    } catch (err) {
      toast.error(axios.isAxiosError(err) ? err.response?.data?.message : "Order failed");
    } finally {
      setPlacingQr(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] text-gray-900">
      <header className="sticky top-0 z-30 border-b border-amber-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link to="/">
            <RestroosLogo />
          </Link>
          <div className="flex items-center gap-3">
            <Link
              to="/track"
              className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-amber-50"
            >
              Track Order
            </Link>
            <Link
              to="/customer/cart"
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-100 px-3.5 py-2 text-sm font-semibold text-amber-900 hover:bg-amber-200"
            >
              <ShoppingCart className="h-4 w-4" />
              Cart ({totalCount})
            </Link>
            <Link
              to="/signin"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-gray-700 hover:bg-amber-50"
            >
              Sign In
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {tableInfo && (
          <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
            <div className="flex items-center gap-3">
              <QrCode className="h-5 w-5 shrink-0 text-amber-700" />
              <div className="text-sm">
                <span className="font-semibold">QR Table Mode:</span> Ordering for{" "}
                <span className="font-bold">Table {tableInfo.tableNumber}</span>{" "}
                ({tableInfo.capacity} seats{tableInfo.location ? ` · ${tableInfo.location}` : ""})
                — no login required!
              </div>
            </div>

            {cartItems.length > 0 && (
              <form
                onSubmit={handleQrOrder}
                className="mt-4 grid gap-3 rounded-xl border border-amber-200 bg-white p-4 sm:grid-cols-4"
              >
                <div className="sm:col-span-4">
                  <p className="text-xs font-semibold text-gray-700">
                    Your Table Cart ({totalCount} items · Rs. {subtotal.toFixed(2)}):{" "}
                    {cartItems.map((c) => (
                      <span key={c.menuItem.id} className="mr-2 inline-flex items-center gap-1 rounded bg-gray-100 px-2 py-0.5">
                        {c.quantity}x {c.menuItem.name}
                        <button
                          type="button"
                          onClick={() => updateQty(c.menuItem.id, c.quantity - 1)}
                          className="ml-1 text-red-600"
                        >
                          −
                        </button>
                      </span>
                    ))}
                  </p>
                </div>
                <input
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Your Name *"
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
                <input
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="Phone (optional)"
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Kitchen notes (optional)"
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={placingQr}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {placingQr ? "Sending..." : "Place Table Order"}
                </button>
              </form>
            )}
          </div>
        )}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Our Menu</h1>
            <p className="text-sm text-gray-600">
              Freshly prepared dishes — browse, add to cart, and order.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search dishes..."
                className="w-56 rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-red-500"
              />
            </div>

            <button
              type="button"
              onClick={() => setVegOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                vegOnly
                  ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                  : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              <Leaf className="h-4 w-4" /> Veg Only
            </button>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-red-500"
            >
              <option value="">Sort: Name (A–Z)</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory(undefined)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              selectedCategory === undefined
                ? "bg-red-600 text-white"
                : "border border-gray-200 bg-white text-gray-700 hover:bg-amber-50"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                selectedCategory === cat.id
                  ? "bg-red-600 text-white"
                  : "border border-gray-200 bg-white text-gray-700 hover:bg-amber-50"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-56 animate-pulse rounded-2xl bg-gray-200/70" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-gray-500">
            No dishes match your filter.
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs transition hover:shadow-md"
              >
                {item.imageUrl ? (
                  <img
                    src={`${BACKEND_ORIGIN}${item.imageUrl}`}
                    alt={item.name}
                    className="h-44 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-36 items-center justify-center bg-amber-50 text-amber-400">
                    <UtensilsCrossed className="h-10 w-10" />
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg font-bold text-gray-900">{item.name}</h3>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          item.vegetarian
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {item.vegetarian ? "VEG" : "NON-VEG"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-amber-700">
                      {item.categoryName}
                    </p>
                    <p className="mt-2 line-clamp-2 text-sm text-gray-600">
                      {item.description || "Prepared fresh to order."}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
                    <div>
                      <span className="text-lg font-extrabold text-red-600">
                        Rs. {Number(item.price).toFixed(2)}
                      </span>
                      {item.prepTimeMinutes && (
                        <span className="ml-2 inline-flex items-center gap-1 text-xs text-gray-500">
                          <Clock className="h-3.5 w-3.5" /> {item.prepTimeMinutes}m
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAdd(item)}
                      className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
