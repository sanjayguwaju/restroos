import {
  reservationService,
  type Reservation,
  type ReservationStatus,
} from "@/services/reservationService";
import { Check, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function StaffReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);

  const loadAll = async () => {
    try {
      setReservations(await reservationService.getAllForStaff());
    } catch {
      toast.error("Failed to load reservations");
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const updateStatus = async (id: number, status: ReservationStatus) => {
    try {
      await reservationService.updateStatus(id, status);
      toast.success(`Reservation marked ${status}`);
      loadAll();
    } catch {
      toast.error("Status update failed");
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        Reservation Management
      </h1>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-600">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Table</th>
              <th className="px-4 py-3">Date &amp; Slot</th>
              <th className="px-4 py-3">Guests</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {reservations.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3">
                  <div className="font-medium">{r.customerName}</div>
                  <div className="text-xs text-gray-500">{r.customerEmail}</div>
                </td>
                <td className="px-4 py-3 font-semibold">Table {r.tableNumber}</td>
                <td className="px-4 py-3">
                  {r.reservationDate} · {r.timeSlot}
                </td>
                <td className="px-4 py-3">{r.guestCount}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                    {r.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {r.status === "PENDING" && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => updateStatus(r.id, "CONFIRMED")}
                        className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" /> Confirm
                      </button>
                      <button
                        onClick={() => updateStatus(r.id, "REJECTED")}
                        className="inline-flex items-center gap-1 rounded bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700"
                      >
                        <X className="h-3.5 w-3.5" /> Reject
                      </button>
                    </div>
                  )}
                  {r.status === "CONFIRMED" && (
                    <button
                      onClick={() => updateStatus(r.id, "COMPLETED")}
                      className="rounded border border-gray-300 px-2.5 py-1 text-xs font-semibold hover:bg-gray-50"
                    >
                      Mark Completed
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
