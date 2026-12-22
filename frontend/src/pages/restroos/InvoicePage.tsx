import RestroosLogo from "@/components/restroos/RestroosLogo";
import { billingService, type BillDTO } from "@/services/billingService";
import { Printer } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { toast } from "sonner";

export default function InvoicePage() {
  const { billId } = useParams();
  const [bill, setBill] = useState<BillDTO | null>(null);

  useEffect(() => {
    if (!billId) return;
    billingService
      .getBill(Number(billId))
      .then(setBill)
      .catch(() => toast.error("Failed to load invoice"));
  }, [billId]);

  if (!bill) {
    return (
      <div className="p-10 text-center text-sm text-gray-500">Loading invoice...</div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 print:bg-white print:p-0">
      <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-8 shadow-sm print:border-0 print:shadow-none">
        <div className="flex items-center justify-between border-b border-gray-200 pb-4">
          <RestroosLogo />
          <div className="text-right text-xs">
            <p className="font-bold">{bill.billNumber}</p>
            <p className="text-gray-500">{new Date(bill.createdAt).toLocaleString()}</p>
          </div>
        </div>

        <div className="mt-4 flex justify-between text-xs text-gray-600">
          <div>
            <p>
              <span className="font-semibold">Customer:</span> {bill.customerName}
            </p>
            <p>
              <span className="font-semibold">Order:</span> {bill.orderNumber} ({bill.orderType})
            </p>
          </div>
          {bill.tableNumber && (
            <p className="font-semibold">Table: {bill.tableNumber}</p>
          )}
        </div>

        <table className="mt-6 w-full text-left text-sm">
          <thead className="border-y border-gray-200 text-xs uppercase text-gray-500">
            <tr>
              <th className="py-2">Item</th>
              <th className="py-2 text-center">Qty</th>
              <th className="py-2 text-right">Price</th>
              <th className="py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {bill.items.map((item) => (
              <tr key={item.id}>
                <td className="py-2">{item.menuItemName}</td>
                <td className="py-2 text-center">{item.quantity}</td>
                <td className="py-2 text-right">{Number(item.unitPrice).toFixed(2)}</td>
                <td className="py-2 text-right font-medium">{Number(item.subtotal).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 space-y-1.5 border-t border-gray-200 pt-4 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>Rs. {Number(bill.subtotal).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>VAT (13%)</span>
            <span>Rs. {Number(bill.taxAmount).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Service Charge</span>
            <span>Rs. {Number(bill.serviceCharge).toFixed(2)}</span>
          </div>
          {Number(bill.discountAmount) > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Discount</span>
              <span>- Rs. {Number(bill.discountAmount).toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-gray-200 pt-2 text-lg font-extrabold">
            <span>Grand Total</span>
            <span className="text-red-600">Rs. {Number(bill.grandTotal).toFixed(2)}</span>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-dashed border-gray-300 pt-4 text-xs text-gray-500">
          <span>Status: {bill.paid ? "PAID" : "UNPAID"}</span>
          <span>Thank you for dining with us!</span>
        </div>

        <div className="mt-6 flex justify-between print:hidden">
          <Link
            to="/staff/billing"
            className="rounded-lg border border-gray-300 px-4 py-2 text-xs font-semibold hover:bg-gray-100"
          >
            ← Back to Billing
          </Link>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
          >
            <Printer className="h-4 w-4" /> Print Invoice
          </button>
        </div>
      </div>
    </div>
  );
}
