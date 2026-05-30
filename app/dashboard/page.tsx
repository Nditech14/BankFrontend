'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { UserService, TransactionService, NotificationService } from '@/lib/services';
import { User, Transaction, Notification } from '@/lib/models';
import { 
  ArrowUpRight, ArrowDownLeft, Clock, CheckCircle, XCircle, 
  Bell, Eye, RefreshCw, Wallet, TrendingUp, Shield, CreditCard
} from 'lucide-react';

const cardStyle = {
  background: 'rgba(22,32,53,0.9)',
  border: '1px solid rgba(139,163,199,0.12)',
  borderRadius: '16px',
  backdropFilter: 'blur(10px)'
};

const statCard = {
  background: 'rgba(10,22,40,0.6)',
  border: '1px solid rgba(139,163,199,0.08)',
  borderRadius: '14px',
  padding: '16px'
};

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const userService = UserService.getInstance();
  const transactionService = TransactionService.getInstance();
  const notificationService = NotificationService.getInstance();

  const loadData = async () => {
    try {
      const [userData, transactionsData, unread] = await Promise.all([
        userService.getProfile(),
        transactionService.getMyTransactions(),
        notificationService.getUnreadCount()
      ]);
      setUser(userData);
      setTransactions(transactionsData.slice(0, 5));
      setUnreadCount(unread);
      
      // Load notifications
      const notificationsData = await notificationService.getAll();
      setNotifications(notificationsData.slice(0, 3));
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const refresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Approved': return <CheckCircle size={14} color="#10b981" />;
      case 'Declined': return <XCircle size={14} color="#ef4444" />;
      default: return <Clock size={14} color="#f59e0b" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved': return '#10b981';
      case 'Declined': return '#ef4444';
      default: return '#f59e0b';
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '20px' }}>
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
          {[1, 2, 3, 4].map(i => (
            <div key={i} style={{ flex: 1, minWidth: 200, height: 120, background: 'rgba(22,32,53,0.6)', borderRadius: 16, animation: 'pulse 1.5s infinite' }} />
          ))}
        </div>
        <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}`}</style>
      </div>
    );
  }

  if (!user) return null;

  // Get currency symbol from user
  const currencySymbol = user.currencySymbol || '₦';
  const currencyCode = user.currency || 'NGN';

  const stats = [
    { label: 'Current Balance', value: `${currencySymbol}${user.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, icon: Wallet, color: '#60a5fa' },
    { label: 'Daily Limit', value: `${currencySymbol}${user.dailyTransactionLimit.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, icon: Shield, color: '#f59e0b' },
    { label: 'Today\'s Spending', value: `${currencySymbol}${transactions.filter(t => new Date(t.createdAt).toDateString() === new Date().toDateString()).reduce((sum, t) => sum + t.amount, 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`, icon: TrendingUp, color: '#34d399' },
    { label: 'Total Transactions', value: transactions.length.toString(), icon: CreditCard, color: '#a78bfa' },
  ];

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ color: '#f0f4ff', fontSize: 24, fontWeight: 700, margin: '0 0 4px' }}>
            Welcome back, {user.fullName.split(' ')[0]}!
          </h1>
          <p style={{ color: '#8ba3c7', fontSize: 14, margin: 0 }}>
            Account: {user.accountNumber} • Currency: {currencySymbol} {currencyCode}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={refresh} disabled={refreshing} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 16px', borderRadius: 12, background: 'rgba(96,165,250,0.1)', border: '1px solid rgba(96,165,250,0.2)', color: '#60a5fa', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
            <RefreshCw size={14} className={refreshing ? 'spin' : ''} /> Refresh
          </button>
          <Link href="/transfer" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 20px', borderRadius: 12, background: '#1a56db', color: 'white', fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>
            <ArrowUpRight size={14} /> Send Money
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, marginBottom: 32 }}>
        {stats.map((stat, i) => (
          <div key={i} style={statCard}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <span style={{ color: '#8ba3c7', fontSize: 12, fontWeight: 500 }}>{stat.label}</span>
              <stat.icon size={20} color={stat.color} />
            </div>
            <div style={{ color: '#f0f4ff', fontSize: 24, fontWeight: 700 }}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Two Column Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 24 }}>
        {/* Recent Transactions */}
        <div style={cardStyle}>
          <div style={{ padding: '20px', borderBottom: '1px solid rgba(139,163,199,0.08)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ color: '#f0f4ff', fontSize: 16, fontWeight: 600, margin: 0 }}>Recent Transactions</h3>
              <Link href="/transactions" style={{ color: '#60a5fa', fontSize: 12, textDecoration: 'none' }}>View All →</Link>
            </div>
          </div>
          <div style={{ padding: '0 20px' }}>
            {transactions.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#4a6080' }}>
                <ArrowDownLeft size={32} style={{ marginBottom: 12, opacity: 0.5 }} />
                <p>No transactions yet</p>
                <Link href="/transfer" style={{ color: '#60a5fa', fontSize: 13, textDecoration: 'none' }}>Make your first transfer →</Link>
              </div>
            ) : (
              transactions.map((tx) => (
                <div key={tx.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid rgba(139,163,199,0.06)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: `rgba(${tx.type === 'Transfer' ? '16,185,129' : '96,165,250'},0.1)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {tx.type === 'Transfer' ? <ArrowUpRight size={16} color="#10b981" /> : <ArrowDownLeft size={16} color="#60a5fa" />}
                    </div>
                    <div>
                      <p style={{ color: '#f0f4ff', fontSize: 13, fontWeight: 500, margin: '0 0 2px' }}>
                        {tx.type === 'Transfer' ? `To: ${tx.recipientName}` : tx.type}
                      </p>
                      <p style={{ color: '#4a6080', fontSize: 11, margin: 0 }}>
                        {new Date(tx.createdAt).toLocaleDateString()} • {new Date(tx.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ color: tx.type === 'Transfer' ? '#f0f4ff' : '#10b981', fontSize: 14, fontWeight: 600 }}>
                      {tx.type === 'Transfer' ? '-' : '+'}{tx.formattedAmount}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                      {getStatusIcon(tx.status)}
                      <span style={{ color: getStatusColor(tx.status), fontSize: 11 }}>{tx.status}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Notifications */}
        <div style={cardStyle}>
          <div style={{ padding: '20px', borderBottom: '1px solid rgba(139,163,199,0.08)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Bell size={16} color="#60a5fa" />
                <h3 style={{ color: '#f0f4ff', fontSize: 16, fontWeight: 600, margin: 0 }}>Notifications</h3>
                {unreadCount > 0 && (
                  <span style={{ background: '#ef4444', color: 'white', fontSize: 10, padding: '2px 6px', borderRadius: 10 }}>{unreadCount}</span>
                )}
              </div>
              {notifications.length > 0 && (
                <button onClick={() => notificationService.markAllRead()} style={{ background: 'none', border: 'none', color: '#4a6080', fontSize: 11, cursor: 'pointer' }}>
                  Mark all read
                </button>
              )}
            </div>
          </div>
          <div style={{ padding: '0 20px' }}>
            {notifications.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#4a6080' }}>
                <Bell size={32} style={{ marginBottom: 12, opacity: 0.5 }} />
                <p>No notifications</p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div key={notif.id} style={{ padding: '14px 0', borderBottom: '1px solid rgba(139,163,199,0.06)', opacity: notif.isRead ? 0.6 : 1 }}>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: notif.isRead ? '#4a6080' : '#60a5fa', marginTop: 6 }} />
                    <div style={{ flex: 1 }}>
                      <p style={{ color: '#f0f4ff', fontSize: 13, fontWeight: 500, margin: '0 0 4px' }}>{notif.title}</p>
                      <p style={{ color: '#8ba3c7', fontSize: 12, margin: '0 0 4px' }}>{notif.message}</p>
                      <p style={{ color: '#4a6080', fontSize: 10, margin: 0 }}>{new Date(notif.createdAt).toLocaleString()}</p>
                    </div>
                    {!notif.isRead && (
                      <button onClick={() => notificationService.markRead(notif.id)} style={{ background: 'none', border: 'none', color: '#60a5fa', fontSize: 11, cursor: 'pointer' }}>
                        <Eye size={12} />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
}
