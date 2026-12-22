import { useCart } from "@/contexts/CartContext";
import { orderService, type OrderType } from "@/services/orderService";
import { tableService, type DiningTable } from "@/services/tableService";
import axios from "axios";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";

export default function CartCheckoutPage() {
  const { items, updateQty, removeItem, clearCart, subtotal } = useCart();
  const navigate = useNavigate();

  const [tables, setTables] = useState<DiningTable[]>([]);
  const [orderType, setOrderType] = useState<OrderType>("DINE_IN");
  const [tableId, setTableId] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    tableService.getPublicTables().then((tbls) => {
      setTables(tbls);
      if (tbls.length > 0) setTableId(String(tbls[0].id));
    });
  }, []);

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    try {
      const created = await orderService.placeCustomerOrder({
        orderType,
        tableId: orderType === "DINE_IN" ? Number(tableId) : undefined,
        deliveryAddress: orderType === "DELIVERY" ? deliveryAddress : undefined,
        notes,
        items: items.map((i) => ({ menuItemId: i.menuItem.id, quantity: i.quantity })),
      });
      clearCart();
      toast.success(`Order ${created.orderNumber} placed!`);
      navigate("/customer/orders");
    } catch (err) {
      toast.error(axios.isAxiosError(err) ? err.response?.data?.message : "Order failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Cart &amp; Checkout
        </h1>
        <Link to="/menu" className="text-sm font-semibold text-red-600 hover:underline">
          + Add More Dishes
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-gray-400" />
          <p className="mt-3 text-sm text-gray-500">Your cart is empty.</p>
          <Link
            to="/menu"
            className="mt-4 inline-block rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Browse Menu
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            {items.map(({ menuItem, quantity }) => (
              <div
                key={menuItem.id}
                className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"
              >
                <div>
                  <h3 className="font-semibold">{menuItem.name}</h3>
                  <p className="text-xs text-gray-500">
                    Rs. {Number(menuItem.price).toFixed(2)} each
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded-lg border border-gray-300">
                    <button
                      type="button"
                      onClick={() => updateQty(menuItem.id, quantity - 1)}
                      className="p-1.5 hover:bg-gray-100"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-3 text-sm font-semibold">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(menuItem.id, quantity + 1)}
                      className="p-1.5 hover:bg-gray-100"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <span className="w-24 text-right text-sm font-bold">
                    Rs. {(Number(menuItem.price) * quantity).toFixed(2)}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeItem(menuItem.id)}
                    className="p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleCheckout}
            className="h-fit space-y-4 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
          >
            <h2 className="text-lg font-semibold">Order Details</h2>

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Order Type</label>
              <select
                value={orderType}
                onChange={(e) => setOrderType(e.target.value as OrderType)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              >
                <option value="DINE_IN">Dine In</option>
                <option value="TAKEAWAY">Takeaway</option>
                <option value="PICKUP">Pickup</option>
                <option value="DELIVERY">Delivery</option>
              </select>
            </div>

            {orderType === "DINE_IN" && (
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-600">Table</label>
                <select
                  required
                  value={tableId}
                  onChange={(e) => setTableId(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                >
                  {tables.map((t) => (
                    <option key={t.id} value={t.id}>
                      Table {t.tableNumber} ({t.capacity} seats)
                    </option>
                  ))}
                </select>
              </div>
            )}

            {orderType === "DELIVERY" && (
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-600">
                  Delivery Address
                </label>
                <input
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Street, House No., Landmark"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">
                Kitchen Notes (optional)
              </label>
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Less spicy, no onions..."
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="border-t border-gray-200 pt-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Estimated Total</span>
                <span className="text-lg font-bold text-red-600">
                  Rs. {subtotal.toFixed(2)}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-gray-400">
                Final total is calculated and verified by the Java backend.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {submitting ? "Placing Order..." : "Place Order"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
