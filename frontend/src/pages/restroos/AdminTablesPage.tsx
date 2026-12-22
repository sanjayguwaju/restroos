import { tableService, type DiningTable, type TableStatus } from "@/services/tableService";
import axios from "axios";
import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

export default function AdminTablesPage() {
  const [tables, setTables] = useState<DiningTable[]>([]);
  const [tableNumber, setTableNumber] = useState("");
  const [capacity, setCapacity] = useState("4");
  const [location, setLocation] = useState("");

  const loadTables = async () => {
    try {
      setTables(await tableService.getAdminTables());
    } catch {
      toast.error("Failed to load tables");
    }
  };

  useEffect(() => {
    loadTables();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await tableService.createTable({
        tableNumber,
        capacity: Number(capacity),
        location,
      });
      toast.success("Table created");
      setTableNumber("");
      setLocation("");
      loadTables();
    } catch (err) {
      toast.error(axios.isAxiosError(err) ? err.response?.data?.message : "Failed to create table");
    }
  };

  const handleStatusChange = async (id: number, status: TableStatus) => {
    await tableService.updateStatus(id, status);
    toast.success("Table status updated");
    loadTables();
  };

  const handleDelete = async (id: number) => {
    await tableService.deleteTable(id);
    toast.success("Table deleted");
    loadTables();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        Dining Table Management
      </h1>

      <form
        onSubmit={handleCreate}
        className="flex flex-wrap items-end gap-3 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
      >
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Table No.</label>
          <input
            required
            value={tableNumber}
            onChange={(e) => setTableNumber(e.target.value)}
            placeholder="T6"
            className="w-28 rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Capacity</label>
          <input
            required
            type="number"
            min="1"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            className="w-24 rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Location</label>
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Main Hall / Patio"
            className="w-48 rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
        >
          <Plus className="h-4 w-4" /> Add Table
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tables.map((t) => (
          <div
            key={t.id}
            className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold">Table {t.tableNumber}</h3>
                <p className="text-sm text-gray-500">
                  {t.capacity} seats {t.location ? `· ${t.location}` : ""}
                </p>
              </div>
              <button
                onClick={() => handleDelete(t.id)}
                className="rounded p-1.5 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4">
              <select
                value={t.status}
                onChange={(e) => handleStatusChange(t.id, e.target.value as TableStatus)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium"
              >
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="OCCUPIED">OCCUPIED</option>
                <option value="RESERVED">RESERVED</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
