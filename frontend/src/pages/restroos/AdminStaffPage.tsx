import { staffService, type StaffMember, type StaffType } from "@/services/staffService";
import axios from "axios";
import { UserPlus } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

export default function AdminStaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [staffType, setStaffType] = useState<StaffType>("WAITER");

  const loadStaff = async () => {
    try {
      setStaff(await staffService.getAll());
    } catch {
      toast.error("Failed to load staff");
    }
  };

  useEffect(() => {
    loadStaff();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await staffService.create({ fullName, email, password, phone, staffType });
      toast.success("Staff account created");
      setFullName("");
      setEmail("");
      setPassword("");
      setPhone("");
      loadStaff();
    } catch (err) {
      toast.error(axios.isAxiosError(err) ? err.response?.data?.message : "Failed to create staff");
    }
  };

  const handleToggle = async (id: number) => {
    await staffService.toggleActive(id);
    toast.success("Staff status updated");
    loadStaff();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        Staff Management
      </h1>

      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-2xl border border-gray-200 bg-white p-5 sm:grid-cols-3 dark:border-gray-800 dark:bg-gray-900"
      >
        <input
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Full name"
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />
        <input
          required
          type="password"
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password (min 6 chars)"
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone (optional)"
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />
        <select
          value={staffType}
          onChange={(e) => setStaffType(e.target.value as StaffType)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="WAITER">WAITER</option>
          <option value="CHEF">CHEF</option>
          <option value="CASHIER">CASHIER</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
        >
          <UserPlus className="h-4 w-4" /> Create Staff
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-600">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role Type</th>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {staff.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3 font-medium">{s.fullName}</td>
                <td className="px-4 py-3">{s.email}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                    {s.staffType}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-gray-500">{s.employeeCode}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleToggle(s.id)}
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      s.active
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {s.active ? "Active" : "Disabled"}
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
