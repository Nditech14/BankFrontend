'use client';
import { useEffect, useState } from 'react';
import { NotificationService } from '@/lib/services';
import { Notification } from '@/lib/models';
import { format } from 'date-fns';
import { Bell, BellOff, CheckCheck, ArrowLeftRight, Info, Key } from 'lucide-react';

const card = { background: 'rgba(22,32,53,0.9)', border: '1px solid rgba(139,163,199,0.12)', borderRadius: '16px' };
const TYPE_COLOR: Record<string, string> = { OTP: '#60a5fa', TransactionPending: '#f59e0b', TransactionApproved: '#10b981', TransactionDeclined: '#ef4444', General: '#8ba3c7' };
const TYPE_ICON: Record<string, React.ReactNode> = { OTP: <Key size={15} />, TransactionPending: <ArrowLeftRight size={15} />, TransactionApproved: <CheckCheck size={15} />, TransactionDeclined: <BellOff size={15} />, General: <Info size={15} /> };

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const svc = NotificationService.getInstance();

  useEffect(() => { svc.getAll().then(d => { setNotifications(d); setLoading(false); }); }, []);

  async function markRead(id: number) {
    await svc.markRead(id);
    setNotifications(n => n.map(x => x.id === id ? new Notification(x.id, x.title, x.message, x.type, true, x.transactionId, x.createdAt) : x));
  }

  async function markAllRead() {
    await svc.markAllRead();
    setNotifications(n => n.map(x => new Notification(x.id, x.title, x.message, x.type, true, x.transactionId, x.createdAt)));
  }

  const unread = notifications.filter(n => !n.isRead).length;

  if (loading) return (
    <div style={{ maxWidth: 640, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
      {[1,2,3,4].map(i => <div key={i} style={{ height: 80, borderRadius: 12, background: 'rgba(22,32,53,0.6)', animation: 'pulse 1.5s infinite' }} />)}
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}`}</style>
    </div>
  );

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ color: '#f0f4ff', fontSize: 24, fontWeight: 700, margin: '0 0 4px' }}>Notifications</h1>
          <p style={{ color: '#8ba3c7', fontSize: 14, margin: 0 }}>{unread > 0 ? `${unread} unread` : 'All caught up'}</p>
        </div>
        {unread > 0 && (
          <button onClick={markAllRead} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 10, background: 'rgba(26,86,219,0.12)', border: '1px solid rgba(26,86,219,0.25)', color: '#60a5fa', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
            <CheckCheck size={13} /> Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div style={{ ...card, padding: '60px 0', textAlign: 'center' }}>
          <Bell size={32} style={{ color: '#4a6080', margin: '0 auto 10px', display: 'block' }} />
          <p style={{ color: '#4a6080', fontSize: 14, margin: 0 }}>No notifications yet</p>
        </div>
      ) : (
        <div style={{ ...card, overflow: 'hidden' }}>
          {notifications.map((n, i) => {
            const color = TYPE_COLOR[n.type] ?? '#8ba3c7';
            const icon = TYPE_ICON[n.type] ?? <Bell size={15} />;
            return (
              <div key={n.id} onClick={() => !n.isRead && markRead(n.id)}
                style={{ display: 'flex', gap: 14, padding: '16px 20px', borderBottom: i < notifications.length - 1 ? '1px solid rgba(139,163,199,0.08)' : 'none', cursor: n.isRead ? 'default' : 'pointer', background: n.isRead ? 'transparent' : 'rgba(26,86,219,0.03)' }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: `${color}18`, color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>{icon}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 4 }}>
                    <p style={{ color: n.isRead ? '#8ba3c7' : '#f0f4ff', fontSize: 14, fontWeight: 600, margin: 0 }}>{n.title}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                      {!n.isRead && <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#1a56db' }} />}
                      <span style={{ color: '#4a6080', fontSize: 11, whiteSpace: 'nowrap' }}>{format(n.createdAt, 'MMM d, h:mm a')}</span>
                    </div>
                  </div>
                  <p style={{ color: '#8ba3c7', fontSize: 13, margin: 0, lineHeight: 1.5 }}>{n.message}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
