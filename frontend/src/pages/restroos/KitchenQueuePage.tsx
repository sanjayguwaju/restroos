import { orderService, type OrderDTO, type OrderStatus } from "@/services/orderService";
import axios from "axios";
import { ChefHat, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function KitchenQueuePage() {
  const [orders, setOrders] = useState<OrderDTO[]>([]);

  const loadQueue = async () => {
    try {
      setOrders(await orderService.getKitchenQueue());
    } catch {
      toast.error("Failed to load kitchen queue");
    }
  };

  useEffect(() => {
    loadQueue();
    const timer = setInterval(loadQueue, 10000);
    return () => clearInterval(timer);
  }, []);

  const advance = async (id: number, status: OrderStatus) => {
    try {
      await orderService.updateOrderStatus(id, status);
      toast.success(`Order moved to ${status}`);
      loadQueue();
    } catch (err) {
      toast.error(axios.isAxiosError(err) ? err.response?.data?.message : "Update failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <ChefHat className="h-6 w-6 text-red-600" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Kitchen Queue</h1>
        </div>
        <button
          onClick={loadQueue}
          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold hover:bg-gray-50"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">
          Kitchen queue is clear!
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {orders.map((o) => (
            <div
              key={o.id}
              className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-gray-900"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-900 dark:text-white">{o.orderNumber}</span>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                    {o.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  {o.orderType}
                  {o.tableNumber ? ` · Table ${o.tableNumber}` : ""}
                  {o.guestName ? ` · ${o.guestName}` : ""}
                </p>

                <ul className="mt-3 space-y-1 border-t border-gray-100 pt-3 text-sm">
                  {o.items.map((item) => (
                    <li key={item.id} className="font-medium">
                      {item.quantity}x {item.menuItemName}
                    </li>
                  ))}
                </ul>

                {o.notes && (
                  <p className="mt-2 rounded bg-red-50 px-2.5 py-1 text-xs text-red-700">
                    Note: {o.notes}
                  </p>
                )}
              </div>

              <div className="mt-4 flex gap-2 border-t border-gray-100 pt-3">
                {(o.status === "PLACED" || o.status === "CONFIRMED") && (
                  <button
                    onClick={() => advance(o.id, "PREPARING")}
                    className="flex-1 rounded-lg bg-amber-500 py-2 text-xs font-semibold text-white hover:bg-amber-600"
                  >
                    Start Preparing
                  </button>
                )}
                {o.status === "PREPARING" && (
                  <button
                    onClick={() => advance(o.id, "READY")}
                    className="flex-1 rounded-lg bg-emerald-600 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    Mark Ready
                  </button>
                )}
                {o.status === "READY" && (
                  <span className="w-full text-center text-xs font-semibold text-emerald-700">
                    Waiting for Waiter pickup
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
