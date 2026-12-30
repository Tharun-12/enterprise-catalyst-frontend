// AdminLive.tsx  (ADMIN PANEL)
import { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { toast } from 'sonner';
import { baseurl } from '@/Baseurl/baseurl';

type LiveType = 'wishlist' | 'quotation';

interface LiveEvent {
  type: LiveType | 'resync';
  title?: string;
  message?: string;
  at?: string;
  silent?: boolean;
}

const EVENT_NAME = 'admin:live';

/** Call in any admin page to re-fetch its data when something changes. */
export function useLiveRefresh(types: LiveType[], refetch: () => void) {
  const latest = useRef({ types, refetch });
  latest.current = { types, refetch };

  useEffect(() => {
    const handler = (e: Event) => {
      const { type } = (e as CustomEvent<LiveEvent>).detail;
      if (type === 'resync' || latest.current.types.includes(type)) {
        latest.current.refetch();
      }
    };
    window.addEventListener(EVENT_NAME, handler);
    return () => window.removeEventListener(EVENT_NAME, handler);
  }, []);
}

/** Mount ONCE in the admin header. Opens the live connection and shows the bell. */
export function AdminNotificationBell() {
  const [items, setItems] = useState<LiveEvent[]>([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const source = new EventSource(`${baseurl}/api/admin/events`);
    let connectedBefore = false;
    const emit = (detail: LiveEvent) =>
      window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail }));

    source.onopen = () => {
      // After a dropped connection, reload data to catch anything missed
      if (connectedBefore) emit({ type: 'resync' });
      connectedBefore = true;
    };

    source.onmessage = (e) => {
      const event: LiveEvent = JSON.parse(e.data);
      emit(event);
      if (event.silent) return;
      setItems((prev) => [event, ...prev].slice(0, 20));
      setUnread((n) => n + 1);
      toast.info(event.title, { description: event.message, position: 'top-right' });
    };

    return () => source.close();
  }, []);

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={`Notifications, ${unread} unread`}
        aria-expanded={open}
        onClick={() => {
          setOpen((v) => !v);
          setUnread(0);
        }}
        className="relative h-9 w-9 rounded-full border flex items-center justify-center"
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto rounded-lg border bg-white dark:bg-gray-900 shadow-lg z-50">
          {items.length === 0 ? (
            <p className="p-4 text-sm text-gray-500">No new activity yet.</p>
          ) : (
            items.map((item, i) => (
              <div key={`${item.at}-${i}`} className="p-3 border-b last:border-b-0">
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="text-xs text-gray-500">{item.message}</p>
                <p className="text-[10px] text-gray-400">
                  {item.at && new Date(item.at).toLocaleTimeString('en-IN')}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}