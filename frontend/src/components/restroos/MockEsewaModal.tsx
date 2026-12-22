import type { BillDTO } from "@/services/billingService";
import {
  mockEsewaService,
  type MockEsewaInitiateDTO,
} from "@/services/mockEsewaService";
import axios from "axios";
import { CheckCircle2, Loader2, ShieldCheck, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface MockEsewaModalProps {
  orderId?: number;
  billId?: number;
  couponCode?: string;
  onClose: () => void;
  onSuccess: (paidBill: BillDTO) => void;
}

export default function MockEsewaModal({
  orderId,
  billId,
  couponCode,
  onClose,
  onSuccess,
}: MockEsewaModalProps) {
  const [session, setSession] = useState<MockEsewaInitiateDTO | null>(null);
  const [esewaId, setEsewaId] = useState("9800000000");
  const [mpin, setMpin] = useState("1234");
  const [autoAcceptCountdown, setAutoAcceptCountdown] = useState(3);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    mockEsewaService
      .initiate({ orderId, billId, couponCode })
      .then(setSession)
      .catch((err) => {
        setError(
          axios.isAxiosError(err)
            ? err.response?.data?.message || "Unable to initiate eSewa payment"
            : "Unable to initiate eSewa payment",
        );
      });
  }, [orderId, billId, couponCode]);

  const handleConfirm = async () => {
    if (!session || verifying) return;
    setVerifying(true);
    try {
      const paidBill = await mockEsewaService.verifyAndAccept({
        billId: session.billId,
        transactionUuid: session.transactionUuid,
        esewaId,
      });
      toast.success(`eSewa payment accepted! Bill ${paidBill.billNumber} PAID.`);
      onSuccess(paidBill);
    } catch (err) {
      toast.error(
        axios.isAxiosError(err)
          ? err.response?.data?.message || "Payment verification failed"
          : "Payment verification failed",
      );
      setVerifying(false);
    }
  };

  // Auto-accept timer (3 seconds) once initiated
  useEffect(() => {
    if (!session || verifying) return;
    if (autoAcceptCountdown <= 0) {
      handleConfirm();
      return;
    }
    const t = setTimeout(() => setAutoAcceptCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [session, autoAcceptCountdown, verifying]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-xl">
        {/* eSewa-inspired green header */}
        <div className="flex items-center justify-between bg-[#60BB46] px-5 py-4 text-white">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-6 w-6" />
            <div>
              <h2 className="text-base font-bold">eSewa Mock Pay</h2>
              <p className="text-[11px] opacity-90">Restroos Auto-Accept Sandbox</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 text-sm text-gray-800">
          {error ? (
            <div className="rounded-xl bg-red-50 p-4 text-center text-red-700">
              {error}
            </div>
          ) : !session ? (
            <div className="flex items-center justify-center gap-2 py-8 text-gray-500">
              <Loader2 className="h-5 w-5 animate-spin text-[#60BB46]" />
              Initiating eSewa transaction...
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-4">
                <div className="flex justify-between text-xs text-gray-600">
                  <span>Bill / Order</span>
                  <span className="font-semibold">
                    {session.billNumber} · {session.orderNumber}
                  </span>
                </div>
                <div className="mt-1 flex justify-between text-xs text-gray-600">
                  <span>Transaction UUID</span>
                  <span className="font-mono text-[11px]">{session.transactionUuid}</span>
                </div>
                <div className="mt-2 flex items-baseline justify-between border-t border-emerald-200 pt-2">
                  <span className="font-semibold">Total Payable</span>
                  <span className="text-xl font-extrabold text-[#60BB46]">
                    Rs. {Number(session.grandTotal).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-600">
                    eSewa ID (Demo)
                  </label>
                  <input
                    value={esewaId}
                    onChange={(e) => setEsewaId(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-600">
                    MPIN (Demo)
                  </label>
                  <input
                    type="password"
                    value={mpin}
                    onChange={(e) => setMpin(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="rounded-lg bg-amber-50 px-3 py-2 text-center text-xs text-amber-900">
                {verifying
                  ? "Verifying and accepting payment..."
                  : `Auto-accepting in ${autoAcceptCountdown}s...`}
              </div>

              <button
                type="button"
                disabled={verifying}
                onClick={handleConfirm}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#60BB46] py-2.5 text-sm font-bold text-white transition hover:bg-[#52a33b] disabled:opacity-60"
              >
                {verifying ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                Confirm &amp; Pay Now
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
