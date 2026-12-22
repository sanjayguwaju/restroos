import MockEsewaModal from "@/components/restroos/MockEsewaModal";
import RestroosLogo from "@/components/restroos/RestroosLogo";
import { orderService, type OrderDTO } from "@/services/orderService";
import { Search, Smartphone } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router";
import { toast } from "sonner";

export default function TrackOrderPage() {
  const { orderNumber: paramOrder } = useParams();
  const [query, setQuery] = useState(paramOrder || "");
  const [order, setOrder] = useState<OrderDTO | null>(null);
  const [loading, setLoading] = useState(false);
  const [showEsewa, setShowEsewa] = useState(false);

  const fetchOrder = async (num: string) => {
    if (!num.trim()) return;
    setLoading(true);
    try {
      setOrder(await orderService.trackOrder(num));
    } catch {
      setOrder(null);
      toast.error("Order not found");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (paramOrder) fetchOrder(paramOrder);
  }, [paramOrder]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    fetchOrder(query);
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] px-4 py-10 text-gray-900">
      <div className="mx-auto max-w-xl space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <RestroosLogo />
          </Link>
          <Link to="/menu" className="text-sm font-medium text-red-600 hover:underline">
            Back to Menu
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            required
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter order number (e.g., ORD-1234ABCD)"
            className="flex-1 rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Search className="h-4 w-4" /> Track
          </button>
        </form>

        {order && (
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Order Number</p>
                <h2 className="text-xl font-bold">{order.orderNumber}</h2>
              </div>
              <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">
                {order.status}
              </span>
            </div>

            <p className="mt-2 text-xs text-gray-600">
              Type: {order.orderType}
              {order.tableNumber ? ` · Table ${order.tableNumber}` : ""}
              {order.guestName ? ` · ${order.guestName}` : ""}
            </p>

            <ul className="mt-4 divide-y divide-gray-100 border-t border-gray-100 text-sm">
              {order.items.map((i) => (
                <li key={i.id} className="flex justify-between py-2">
                  <span>
                    {i.quantity}x {i.menuItemName}
                  </span>
                  <span className="font-medium">Rs. {Number(i.subtotal).toFixed(2)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-3 flex items-center justify-between border-t border-gray-200 pt-3 font-bold">
              <span>Total</span>
              <span className="text-red-600">Rs. {Number(order.totalAmount).toFixed(2)}</span>
            </div>

            {order.status !== "PAID" && order.status !== "CANCELLED" && (
              <button
                type="button"
                onClick={() => setShowEsewa(true)}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#60BB46] py-2.5 text-sm font-bold text-white hover:bg-[#52a33b]"
              >
                <Smartphone className="h-4 w-4" /> Pay Online with eSewa (Auto-Accept)
              </button>
            )}
          </div>
        )}
      </div>

      {showEsewa && order && (
        <MockEsewaModal
          orderId={order.id}
          onClose={() => setShowEsewa(false)}
          onSuccess={() => {
            setShowEsewa(false);
            fetchOrder(order.orderNumber);
          }}
        />
      )}
    </div>
  );
}
