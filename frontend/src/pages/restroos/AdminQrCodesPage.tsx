import { tableService, type DiningTable } from "@/services/tableService";
import { Printer } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function AdminQrCodesPage() {
  const [tables, setTables] = useState<DiningTable[]>([]);

  useEffect(() => {
    tableService
      .getAdminTables()
      .then(setTables)
      .catch(() => toast.error("Failed to load tables"));
  }, []);

  const origin = window.location.origin;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Table QR Codes
          </h1>
          <p className="text-sm text-gray-500">
            Print and place these QR codes on tables so guests can scan and order.
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
        >
          <Printer className="h-4 w-4" /> Print All QR Codes
        </button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {tables.map((t) => {
          const qrUrl = `${origin}/menu?table=${t.id}`;
          return (
            <div
              key={t.id}
              className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-xs"
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-red-600">
                Restroos Smart Menu
              </span>
              <h3 className="mt-1 text-xl font-bold text-gray-900">
                Table {t.tableNumber}
              </h3>
              <p className="text-xs text-gray-500">
                {t.capacity} Seats {t.location ? `· ${t.location}` : ""}
              </p>

              <div className="my-4 rounded-xl border border-amber-200 bg-white p-3">
                <QRCodeSVG value={qrUrl} size={156} />
              </div>

              <p className="text-xs font-medium text-gray-600">
                Scan to browse menu &amp; order
              </p>
              <code className="mt-1 break-all text-[11px] text-gray-400">
                {qrUrl}
              </code>
            </div>
          );
        })}
      </div>
    </div>
  );
}
