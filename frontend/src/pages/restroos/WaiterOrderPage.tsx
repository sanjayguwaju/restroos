import { menuService, type MenuItem } from "@/services/menuService";
import { orderService } from "@/services/orderService";
import { tableService, type DiningTable } from "@/services/tableService";
import axios from "axios";
import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

export default function WaiterOrderPage() {
  const [tables, setTables] = useState<DiningTable[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [tableId, setTableId] = useState("");
  const [notes, setNotes] = useState("");
  const [selected, setSelected] = useState<{ menuItem: MenuItem; quantity: number }[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([tableService.getPublicTables(), menuService.getPublicItems()]).then(
      ([tbls, items]) => {
        setTables(tbls);
        setMenuItems(items);
        if (tbls.length > 0) setTableId(String(tbls[0].id));
      },
    );
  }, []);

  const addItem = (item: MenuItem) => {
    setSelected((prev) => {
      const found = prev.find((p) => p.menuItem.id === item.id);
      if (found) {
        return prev.map((p) =>
          p.menuItem.id === item.id ? { ...p, quantity: p.quantity + 1 } : p,
        );
      }
      return [...prev, { menuItem: item, quantity: 1 }];
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (selected.length === 0) {
      toast.error("Please add at least one dish");
      return;
    }
    setSubmitting(true);
    try {
      const order = await orderService.placeWaiterOrder({
        orderType: "DINE_IN",
        tableId: Number(tableId),
        notes,
        items: selected.map((s) => ({ menuItemId: s.menuItem.id, quantity: s.quantity })),
      });
      toast.success(`Walk-in order ${order.orderNumber} sent to kitchen!`);
      setSelected([]);
      setNotes("");
    } catch (err) {
      toast.error(axios.isAxiosError(err) ? err.response?.data?.message : "Failed to create order");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        Create Dine-In Order (Waiter)
      </h1>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="grid gap-3 sm:grid-cols-2 lg:col-span-2">
          {menuItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"
            >
              <div>
                <h3 className="font-semibold">{item.name}</h3>
                <p className="text-xs text-gray-500">Rs. {Number(item.price).toFixed(2)}</p>
              </div>
              <button
                type="button"
                onClick={() => addItem(item)}
                className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="h-fit space-y-4 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
        >
          <h2 className="text-lg font-semibold">Table Order Ticket</h2>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">Select Table</label>
            <select
              required
              value={tableId}
              onChange={(e) => setTableId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            >
              {tables.map((t) => (
                <option key={t.id} value={t.id}>
                  Table {t.tableNumber} ({t.status})
                </option>
              ))}
            </select>
          </div>

          <ul className="divide-y divide-gray-100 text-sm">
            {selected.map((s) => (
              <li key={s.menuItem.id} className="flex items-center justify-between py-2">
                <span>
                  {s.quantity}x {s.menuItem.name}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSelected((prev) => prev.filter((p) => p.menuItem.id !== s.menuItem.id))
                  }
                  className="text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>

          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Special notes..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {submitting ? "Sending..." : "Send to Kitchen"}
          </button>
        </form>
      </div>
    </div>
  );
}
