import { couponService, type CouponDTO, type CouponType } from "@/services/couponService";
import axios from "axios";
import { Plus, Tag, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<CouponDTO[]>([]);
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<CouponType>("PERCENTAGE");
  const [discountValue, setDiscountValue] = useState("10");
  const [minOrderAmount, setMinOrderAmount] = useState("200");
  const [expiryDate, setExpiryDate] = useState(
    new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
  );

  const load = async () => {
    try {
      setCoupons(await couponService.list());
    } catch {
      toast.error("Failed to load coupons");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await couponService.create({
        code,
        description,
        discountType,
        discountValue: Number(discountValue),
        minOrderAmount: Number(minOrderAmount) || 0,
        expiryDate,
      });
      toast.success("Coupon created");
      setCode("");
      setDescription("");
      load();
    } catch (err) {
      toast.error(axios.isAxiosError(err) ? err.response?.data?.message : "Create failed");
    }
  };

  const handleToggle = async (id: number) => {
    await couponService.toggleActive(id);
    toast.success("Coupon status updated");
    load();
  };

  const handleDelete = async (id: number) => {
    await couponService.remove(id);
    toast.success("Coupon deleted");
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Tag className="h-6 w-6 text-red-600" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Offers &amp; Coupons
        </h1>
      </div>

      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-2xl border border-gray-200 bg-white p-5 sm:grid-cols-3 dark:border-gray-800 dark:bg-gray-900"
      >
        <input
          required
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Code (e.g., SAVE20)"
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm uppercase"
        />
        <select
          value={discountType}
          onChange={(e) => setDiscountType(e.target.value as CouponType)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="PERCENTAGE">PERCENTAGE (%)</option>
          <option value="FIXED">FIXED (Rs.)</option>
        </select>
        <input
          required
          type="number"
          step="0.01"
          min="1"
          value={discountValue}
          onChange={(e) => setDiscountValue(e.target.value)}
          placeholder="Value"
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />
        <input
          type="number"
          min="0"
          value={minOrderAmount}
          onChange={(e) => setMinOrderAmount(e.target.value)}
          placeholder="Min order (Rs.)"
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />
        <input
          required
          type="date"
          value={expiryDate}
          onChange={(e) => setExpiryDate(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 sm:col-span-3 sm:w-fit"
        >
          <Plus className="h-4 w-4" /> Create Coupon
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-600">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Discount</th>
              <th className="px-4 py-3">Min Order</th>
              <th className="px-4 py-3">Expiry</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Delete</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 font-bold text-red-600">{c.code}</td>
                <td className="px-4 py-3">
                  {c.discountType === "PERCENTAGE"
                    ? `${c.discountValue}%`
                    : `Rs. ${Number(c.discountValue).toFixed(2)}`}
                </td>
                <td className="px-4 py-3">Rs. {Number(c.minOrderAmount).toFixed(2)}</td>
                <td className="px-4 py-3">{c.expiryDate}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleToggle(c.id)}
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      c.active ? "bg-emerald-100 text-emerald-800" : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {c.active ? "Active" : "Inactive"}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="rounded p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
