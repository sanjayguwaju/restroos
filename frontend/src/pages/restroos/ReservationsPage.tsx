import { reservationService, type Reservation } from "@/services/reservationService";
import { tableService, type DiningTable } from "@/services/tableService";
import axios from "axios";
import { Calendar, Clock, Users, XCircle } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

const TIME_SLOTS = [
  "12:00-13:00",
  "13:00-14:00",
  "18:00-19:00",
  "19:00-20:00",
  "20:00-21:00",
  "21:00-22:00",
];

export default function ReservationsPage() {
  const [tables, setTables] = useState<DiningTable[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [tableId, setTableId] = useState("");
  const [reservationDate, setReservationDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[3]);
  const [guestCount, setGuestCount] = useState("2");
  const [specialRequest, setSpecialRequest] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      const [tbls, res] = await Promise.all([
        tableService.getPublicTables(),
        reservationService.getMyReservations(),
      ]);
      setTables(tbls);
      setReservations(res);
      if (!tableId && tbls.length > 0) setTableId(String(tbls[0].id));
    } catch {
      toast.error("Failed to load reservations");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleBook = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await reservationService.bookTable({
        tableId: Number(tableId),
        reservationDate,
        timeSlot,
        guestCount: Number(guestCount),
        specialRequest,
      });
      toast.success("Table reserved! Waiting for confirmation.");
      setSpecialRequest("");
      loadData();
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.message || "Could not book table"
        : "Could not book table";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id: number) => {
    try {
      await reservationService.cancel(id);
      toast.success("Reservation cancelled");
      loadData();
    } catch (err) {
      toast.error(axios.isAxiosError(err) ? err.response?.data?.message : "Cancel failed");
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        Book a Table &amp; My Reservations
      </h1>

      <form
        onSubmit={handleBook}
        className="grid gap-4 rounded-2xl border border-gray-200 bg-white p-6 sm:grid-cols-2 lg:grid-cols-3 dark:border-gray-800 dark:bg-gray-900"
      >
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Select Table</label>
          <select
            required
            value={tableId}
            onChange={(e) => setTableId(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          >
            {tables.map((t) => (
              <option key={t.id} value={t.id}>
                Table {t.tableNumber} ({t.capacity} seats{t.location ? ` · ${t.location}` : ""})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Date</label>
          <input
            type="date"
            required
            min={new Date().toISOString().split("T")[0]}
            value={reservationDate}
            onChange={(e) => setReservationDate(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Time Slot</label>
          <select
            value={timeSlot}
            onChange={(e) => setTimeSlot(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Guests</label>
          <input
            type="number"
            min="1"
            max="20"
            required
            value={guestCount}
            onChange={(e) => setGuestCount(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-gray-600">
            Special Request (optional)
          </label>
          <input
            value={specialRequest}
            onChange={(e) => setSpecialRequest(e.target.value)}
            placeholder="Birthday table, high chair, window seat..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {submitting ? "Booking..." : "Reserve Table"}
          </button>
        </div>
      </form>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold">My Reservation History</h2>
        {reservations.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500">
            You have no reservations yet.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {reservations.map((r) => (
              <div
                key={r.id}
                className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-gray-900 dark:text-white">
                      Table {r.tableNumber}
                    </h3>
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                      {r.status}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-600">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> {r.reservationDate}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {r.timeSlot}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {r.guestCount} guests
                    </span>
                  </div>
                  {r.specialRequest && (
                    <p className="mt-2 text-xs text-gray-500">Note: {r.specialRequest}</p>
                  )}
                </div>

                {(r.status === "PENDING" || r.status === "CONFIRMED") && (
                  <button
                    onClick={() => handleCancel(r.id)}
                    className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Cancel Booking
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
