import { orderService, type OrderDTO, type OrderStatus } from "@/services/orderService";
import axios from "axios";
import { CheckCircle2, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function WaiterOrdersPage() {
  const [orders, setOrders] = useState<OrderDTO[]>([]);

  const loadOrders = async () => {
    try {
      const all = await orderService.getStaffOrders();
      setOrders(all.filter((o) => o.status !== "PAID" && o.status !== "CANCELLED"));
    } catch {
      toast.error("Failed to load orders");
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const markServed = async (o: OrderDTO) => {
    const next: OrderStatus = o.orderType === "DINE_IN" ? "SERVED" : "DELIVERED";
    try {
      await orderService.updateOrderStatus(o.id, next);
      toast.success(`Order ${o.orderNumber} marked ${next}`);
      loadOrders();
    } catch (err) {
      toast.error(axios.isAxiosError(err) ? err.response?.data?.message : "Action failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Table &amp; Active Orders (Waiter)
        </h1>
        <button
          onClick={loadOrders}
          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold hover:bg-gray-50"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-600">
            <tr>
              <th className="px-4 py-3">Order #</th>
              <th className="px-4 py-3">Type / Table</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="px-4 py-3 font-bold">{o.orderNumber}</td>
                <td className="px-4 py-3">
                  {o.orderType} {o.tableNumber ? `· Table ${o.tableNumber}` : ""}
                </td>
                <td className="px-4 py-3 text-xs">
                  {o.items.map((i) => `${i.quantity}x ${i.menuItemName}`).join(", ")}
                </td>
                <td className="px-4 py-3 font-semibold">Rs. {Number(o.totalAmount).toFixed(2)}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                    {o.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {o.status === "READY" && (
                    <button
                      onClick={() => markServed(o)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {o.orderType === "DINE_IN" ? "Mark Served" : "Mark Delivered"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
