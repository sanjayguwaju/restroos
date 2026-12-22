import { notificationService, type NotificationDTO } from "@/services/notificationService";
import { Bell, Check } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8080/api";

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState<NotificationDTO[]>([]);

  const load = async () => {
    try {
      const [count, list] = await Promise.all([
        notificationService.getUnreadCount(),
        notificationService.getMy(),
      ]);
      setUnread(count);
      setItems(list);
    } catch {
      // Ignore fetch errors
    }
  };

  useEffect(() => {
    load();

    // Real-time Redis Pub/Sub SSE push stream
    const token = localStorage.getItem("restroos_token");
    let eventSource: EventSource | null = null;
    if (token) {
      eventSource = new EventSource(
        `${API_BASE_URL}/notifications/stream?token=${encodeURIComponent(token)}`,
      );
      eventSource.addEventListener("notification", (event) => {
        try {
          const incoming = JSON.parse((event as MessageEvent).data) as NotificationDTO;
          toast.info(`${incoming.title}: ${incoming.message}`);
          load();
        } catch {
          load();
        }
      });
    }

    const fallbackTimer = setInterval(load, 20000);
    return () => {
      eventSource?.close();
      clearInterval(fallbackTimer);
    };
  }, []);

  const markRead = async (id: number) => {
    await notificationService.markAsRead(id);
    load();
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="relative rounded-lg border border-gray-200 bg-white p-2 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
        title="Real-time Redis Pub/Sub Notifications"
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 rounded-2xl border border-gray-200 bg-white p-3 shadow-lg dark:border-gray-700 dark:bg-gray-900">
          <div className="mb-2 flex items-center justify-between border-b border-gray-100 pb-2">
            <span className="text-xs font-bold uppercase text-gray-500">
              Live Notifications (Redis)
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-xs text-gray-400 hover:text-gray-600"
            >
              Close
            </button>
          </div>
          {items.length === 0 ? (
            <p className="py-4 text-center text-xs text-gray-400">No notifications yet.</p>
          ) : (
            <ul className="max-h-72 space-y-2 overflow-y-auto">
              {items.map((n) => (
                <li
                  key={n.id}
                  className={`rounded-xl p-2.5 text-xs ${
                    n.read ? "bg-gray-50 text-gray-500" : "bg-amber-50 text-gray-900"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">{n.title}</p>
                      <p className="mt-0.5">{n.message}</p>
                    </div>
                    {!n.read && (
                      <button
                        type="button"
                        onClick={() => markRead(n.id)}
                        className="shrink-0 rounded p-1 text-emerald-700 hover:bg-emerald-100"
                        title="Mark as read"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
