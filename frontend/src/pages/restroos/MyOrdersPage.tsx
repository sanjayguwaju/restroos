import MockEsewaModal from "@/components/restroos/MockEsewaModal";
import { orderService, type OrderDTO } from "@/services/orderService";
import { RefreshCw, Smartphone } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [esewaOrderId, setEsewaOrderId] = useState<number | null>(null);

  const loadOrders = async () => {
    try {
      setOrders(await orderService.getMyOrders());
    } catch {
      toast.error("Failed to load orders");
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Orders</h1>
        <div className="flex gap-2">
          <button
            onClick={loadOrders}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold hover:bg-gray-50"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
          <Link
            to="/menu"
            className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700"
          >
            New Order
          </Link>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">
          You have not placed any orders yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div
              key={o.id}
              className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-base font-bold">{o.orderNumber}</span>
                  <span className="ml-2 text-xs text-gray-500">
                    {o.orderType} {o.tableNumber ? `· Table ${o.tableNumber}` : ""}
                  </span>
                </div>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                  {o.status}
                </span>
              </div>

              <ul className="mt-3 divide-y divide-gray-100 text-sm">
                {o.items.map((item) => (
                  <li key={item.id} className="flex justify-between py-1.5">
                    <span>
                      {item.quantity}x {item.menuItemName}
                    </span>
                    <span>Rs. {Number(item.subtotal).toFixed(2)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-2.5 text-sm font-bold">
                <div className="flex items-center gap-3">
                  <Link
                    to={`/track/${o.orderNumber}`}
                    className="text-xs font-semibold text-red-600 hover:underline"
                  >
                    Open Live Tracker →
                  </Link>
                  {o.status !== "PAID" && o.status !== "CANCELLED" && (
                    <button
                      type="button"
                      onClick={() => setEsewaOrderId(o.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#60BB46] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#52a33b]"
                    >
                      <Smartphone className="h-3.5 w-3.5" /> Pay with eSewa
                    </button>
                  )}
                </div>
                <span>Total: Rs. {Number(o.totalAmount).toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {esewaOrderId !== null && (
        <MockEsewaModal
          orderId={esewaOrderId}
          onClose={() => setEsewaOrderId(null)}
          onSuccess={() => {
            setEsewaOrderId(null);
            loadOrders();
          }}
        />
      )}
    </div>
  );
}
