import MockEsewaModal from "@/components/restroos/MockEsewaModal";
import { billingService, type BillDTO, type PaymentMethod } from "@/services/billingService";
import { orderService, type OrderDTO } from "@/services/orderService";
import axios from "axios";
import { CreditCard, Printer, Receipt, Smartphone } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";

export default function CashierBillingPage() {
  const [billableOrders, setBillableOrders] = useState<OrderDTO[]>([]);
  const [bills, setBills] = useState<BillDTO[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<Record<number, PaymentMethod>>({});
  const [couponCodes, setCouponCodes] = useState<Record<number, string>>({});
  const [esewaBillId, setEsewaBillId] = useState<number | null>(null);

  const loadData = async () => {
    try {
      const [allOrders, allBills] = await Promise.all([
        orderService.getStaffOrders(),
        billingService.listBills(false),
      ]);
      const billedOrderIds = new Set(allBills.map((b) => b.orderId));
      setBillableOrders(
        allOrders.filter(
          (o) =>
            !billedOrderIds.has(o.id) &&
            o.status !== "CANCELLED" &&
            o.status !== "PAID",
        ),
      );
      setBills(allBills);
    } catch {
      toast.error("Failed to load billing data");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleGenerate = async (orderId: number) => {
    try {
      const code = couponCodes[orderId]?.trim();
      const bill = await billingService.generateBill(orderId, 10, 0, code);
      toast.success(`Generated ${bill.billNumber}`);
      loadData();
    } catch (err) {
      toast.error(axios.isAxiosError(err) ? err.response?.data?.message : "Generate failed");
    }
  };

  const handlePay = async (billId: number) => {
    const method = paymentMethods[billId] || "CASH";
    try {
      await billingService.payBill(billId, method);
      toast.success("Payment recorded & table freed!");
      loadData();
    } catch (err) {
      toast.error(axios.isAxiosError(err) ? err.response?.data?.message : "Payment failed");
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        Billing &amp; Payments (Cashier)
      </h1>

      {/* Orders ready for billing */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Orders Pending Bill Generation</h2>
        {billableOrders.length === 0 ? (
          <p className="text-sm text-gray-500">All active orders already have bills generated.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {billableOrders.map((o) => (
              <div
                key={o.id}
                className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"
              >
                <div>
                  <p className="font-bold">{o.orderNumber}</p>
                  <p className="text-xs text-gray-500">
                    {o.orderType} {o.tableNumber ? `· Table ${o.tableNumber}` : ""} · {o.status}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-red-600">
                    Subtotal: Rs. {Number(o.totalAmount).toFixed(2)}
                  </p>
                  <input
                    value={couponCodes[o.id] || ""}
                    onChange={(e) =>
                      setCouponCodes((prev) => ({
                        ...prev,
                        [o.id]: e.target.value.toUpperCase(),
                      }))
                    }
                    placeholder="Coupon (e.g. WELCOME10)"
                    className="mt-2 w-40 rounded border border-gray-300 px-2 py-1 text-xs uppercase"
                  />
                </div>
                <button
                  onClick={() => handleGenerate(o.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                >
                  <Receipt className="h-3.5 w-3.5" /> Generate Bill
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bills Table */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Invoices &amp; Payments</h2>
        <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-600">
              <tr>
                <th className="px-4 py-3">Bill #</th>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Subtotal</th>
                <th className="px-4 py-3">VAT (13%) + Svc</th>
                <th className="px-4 py-3">Grand Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {bills.map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-3 font-bold">{b.billNumber}</td>
                  <td className="px-4 py-3">
                    {b.orderNumber} {b.tableNumber ? `· T${b.tableNumber}` : ""}
                  </td>
                  <td className="px-4 py-3">Rs. {Number(b.subtotal).toFixed(2)}</td>
                  <td className="px-4 py-3 text-xs text-gray-600">
                    Rs. {Number(b.taxAmount).toFixed(2)} + Rs. {Number(b.serviceCharge).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 font-bold text-red-600">
                    Rs. {Number(b.grandTotal).toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        b.paid ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {b.paid ? "PAID" : "UNPAID"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {!b.paid && (
                        <>
                          <select
                            value={paymentMethods[b.id] || "CASH"}
                            onChange={(e) =>
                              setPaymentMethods((prev) => ({
                                ...prev,
                                [b.id]: e.target.value as PaymentMethod,
                              }))
                            }
                            className="rounded border border-gray-300 px-2 py-1 text-xs"
                          >
                            <option value="CASH">CASH</option>
                            <option value="CARD">CARD</option>
                            <option value="ONLINE">ONLINE</option>
                          </select>
                          <button
                            onClick={() => handlePay(b.id)}
                            className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                          >
                            <CreditCard className="h-3.5 w-3.5" /> Pay
                          </button>
                          <button
                            onClick={() => setEsewaBillId(b.id)}
                            className="inline-flex items-center gap-1 rounded bg-[#60BB46] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#52a33b]"
                          >
                            <Smartphone className="h-3.5 w-3.5" /> eSewa
                          </button>
                        </>
                      )}
                      <Link
                        to={`/invoice/${b.id}`}
                        className="inline-flex items-center gap-1 rounded border border-gray-300 px-2.5 py-1 text-xs font-semibold hover:bg-gray-50"
                      >
                        <Printer className="h-3.5 w-3.5" /> Invoice
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {esewaBillId !== null && (
        <MockEsewaModal
          billId={esewaBillId}
          onClose={() => setEsewaBillId(null)}
          onSuccess={() => {
            setEsewaBillId(null);
            loadData();
          }}
        />
      )}
    </div>
  );
}
