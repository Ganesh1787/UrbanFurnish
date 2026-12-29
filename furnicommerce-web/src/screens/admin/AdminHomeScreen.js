import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faBoxOpen, faCheckCircle, faClock, faTruck, faUsers } from '@fortawesome/free-solid-svg-icons';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import WorkspacePage, { WorkspaceLinks, WorkspaceTable } from '../../components/WorkspacePage';
import ApiCustomerService from '../../services/customer/ApiCustomerService';
import './AdminHomeScreen.css';

const metrics = [
    { label: 'Suppliers', icon: faBoxOpen, color: 'violet', to: '/showsupplier' },
    { label: 'Customers', icon: faUsers, color: 'blue' },
    { label: 'Delivery partners', icon: faTruck, color: 'cyan', to: '/showdeliveryboy' },
    { label: 'Pending orders', icon: faClock, color: 'amber', to: '/pendingorderforadmin' },
    { label: 'Delivered orders', icon: faCheckCircle, color: 'green', to: '/deliveredorderforadmin' },
];

const periods = [7, 30, 90];
const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const dateLabel = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const fullDate = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const number = new Intl.NumberFormat('en-IN');

function toDateKey(date) {
    return date.toISOString().slice(0, 10);
}

function formatDate(key, formatter) {
    const date = new Date(key ?? '');
    return Number.isFinite(date.getTime()) ? formatter.format(date) : '—';
}

function buildTrend(orders, days) {
    const totalsByDate = new Map();
    const now = new Date();
    const today = toDateKey(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
    let latest = '';
    for (const { orderDate } of orders) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(orderDate) || orderDate > today || !Number.isFinite(Date.parse(orderDate))) continue;
        totalsByDate.set(orderDate, (totalsByDate.get(orderDate) || 0) + 1);
        if (orderDate > latest) latest = orderDate;
    }

    const defaultStart = new Date(today);
    defaultStart.setUTCDate(defaultStart.getUTCDate() - 29);
    const end = latest && latest < toDateKey(defaultStart) ? latest : today;
    return Array.from({ length: days }, (_, index) => {
        const date = new Date(end);
        date.setUTCDate(date.getUTCDate() - (days - 1 - index));
        const day = toDateKey(date);
        return { day, count: totalsByDate.get(day) || 0 };
    });
}

function MetricCard({ metric, value }) {
    const { label, icon, color, to } = metric;
    const classes = `admin-metric admin-metric--${color}`;
    const card = (
        <>
            <span className="admin-metric__icon"><FontAwesomeIcon icon={icon} aria-hidden="true" /></span>
            {to && <FontAwesomeIcon className="admin-metric__arrow" icon={faArrowRight} aria-hidden="true" />}
            <span className="admin-metric__label">{label}</span>
            <strong>{value == null ? '—' : number.format(value)}</strong>
        </>
    );
    return to ? <Link className={classes} to={to}>{card}</Link> : <div className={classes}>{card}</div>;
}

function OrderTrend({ orders, error }) {
    const [days, setDays] = useState(30);
    const trend = orders ? buildTrend(orders, days) : [];
    const ordersInPeriod = trend.reduce((sum, { count }) => sum + count, 0);
    const first = trend[0]?.day;
    const last = trend[trend.length - 1]?.day;

    return (
        <section className="admin-panel" aria-labelledby="order-trend-title">
            <div className="admin-panel__heading">
                <div>
                    <h2 id="order-trend-title">Order activity</h2>
                    {first && <p>{formatDate(first, fullDate)} – {formatDate(last, fullDate)}</p>}
                </div>
                <div className="admin-periods" role="group" aria-label="Order activity period">
                    {periods.map(period => (
                        <button type="button" key={period} aria-pressed={days === period} onClick={() => setDays(period)}>
                            {period} days
                        </button>
                    ))}
                </div>
            </div>
            {error && <p className="admin-panel__empty" role="alert">Could not load order activity.</p>}
            {!error && !orders && <p className="admin-panel__empty" role="status">Loading order activity…</p>}
            {orders && ordersInPeriod === 0 && <p className="admin-panel__empty">No orders in this period.</p>}
            {ordersInPeriod > 0 && (
                <>
                    <p className="admin-trend-total" aria-live="polite"><strong>{number.format(ordersInPeriod)}</strong> orders placed</p>
                    <div className="admin-trend-chart" aria-hidden="true">
                        <ResponsiveContainer width="100%" height={230}>
                            <AreaChart data={trend} margin={{ top: 12, right: 12, bottom: 0, left: 0 }}>
                                <defs>
                                    <linearGradient id="admin-orders-fill" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#7360ec" stopOpacity={0.35} />
                                        <stop offset="100%" stopColor="#7360ec" stopOpacity={0.02} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid stroke="#e8e6f2" strokeDasharray="4 4" vertical={false} />
                                <XAxis dataKey="day" tickFormatter={day => formatDate(day, dateLabel)} minTickGap={26}
                                    tickLine={false} axisLine={false} tick={{ fill: '#615c72', fontSize: 11 }} />
                                <YAxis allowDecimals={false} width={34} domain={[0, 'auto']}
                                    tickLine={false} axisLine={false} tick={{ fill: '#615c72', fontSize: 11 }} />
                                <Tooltip labelFormatter={day => formatDate(day, fullDate)}
                                    contentStyle={{ border: '1px solid #dad5f0', borderRadius: 12 }} />
                                <Area dataKey="count" name="Orders placed" type="linear" stroke="#5a43d6"
                                    strokeWidth={3} fill="url(#admin-orders-fill)" isAnimationActive={false} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                    <details className="admin-daily-counts">
                        <summary>View daily counts</summary>
                        <WorkspaceTable label="Daily order counts">
                            <thead><tr><th scope="col">Date</th><th scope="col">Orders placed</th></tr></thead>
                            <tbody>{trend.map(({ day, count }) => (
                                <tr key={day}><td>{formatDate(day, fullDate)}</td><td>{number.format(count)}</td></tr>
                            ))}</tbody>
                        </WorkspaceTable>
                    </details>
                </>
            )}
        </section>
    );
}

function Fulfillment({ counts, error }) {
    const pending = counts?.[3] ?? 0;
    const delivered = counts?.[4] ?? 0;
    const total = pending + delivered;
    const deliveredShare = total ? delivered / total * 100 : 0;

    return (
        <section className="admin-panel admin-fulfillment" aria-labelledby="fulfillment-title">
            <div className="admin-panel__heading">
                <div><h2 id="fulfillment-title">Fulfillment</h2><p>All orders</p></div>
            </div>
            {error && <p className="admin-panel__empty" role="alert">Could not load fulfillment totals.</p>}
            {!error && !counts && <p className="admin-panel__empty" role="status">Loading fulfillment totals…</p>}
            {counts && (
                <>
                    <div className={`admin-fulfillment__ring${total ? '' : ' admin-fulfillment__ring--empty'}`}
                        style={{ '--delivered-share': `${deliveredShare}%` }}>
                        <div><strong>{number.format(total)}</strong><span>Total orders</span></div>
                    </div>
                    <div className="admin-fulfillment__links">
                        <Link to="/deliveredorderforadmin"><span>Delivered</span><strong>{number.format(delivered)}</strong></Link>
                        <Link to="/pendingorderforadmin"><span>Pending</span><strong>{number.format(pending)}</strong></Link>
                    </div>
                </>
            )}
        </section>
    );
}

function RecentOrders({ orders }) {
    const recent = [...orders]
        .sort((a, b) => String(b.orderDate ?? '').localeCompare(String(a.orderDate ?? '')) || b.id - a.id)
        .slice(0, 5);

    return (
        <section className="admin-panel admin-recent" aria-labelledby="recent-orders-title">
            <div className="admin-panel__heading"><h2 id="recent-orders-title">Recent orders</h2></div>
            {recent.length === 0 ? <p className="admin-panel__empty">No orders yet.</p> : (
                <WorkspaceTable label="Recent orders">
                    <thead><tr><th scope="col">Order</th><th scope="col">Placed</th><th scope="col">Total</th><th scope="col">Status</th></tr></thead>
                    <tbody>{recent.map(order => {
                        const delivered = order.orderDeliveryStatus === 'DELIVERED';
                        const pending = order.orderDeliveryStatus === 'PENDING';
                        const detailsUrl = delivered ? '/adminorderdetailsdelivered' : '/adminorderdetailspending';
                        return (
                            <tr key={order.id}>
                                <td>{delivered || pending ? (
                                    <Link to={detailsUrl} onClick={() => window.localStorage.setItem('orderIdForDetails', order.id)}>#{order.id}</Link>
                                ) : `#${order.id}`}</td>
                                <td>{formatDate(order.orderDate, fullDate)}</td>
                                <td>{currency.format(order.totalPrice)}</td>
                                <td><span className={`admin-status admin-status--${delivered ? 'delivered' : pending ? 'pending' : 'other'}`}>
                                    {delivered ? 'Delivered' : pending ? 'Pending' : order.orderDeliveryStatus || 'Unknown'}
                                </span></td>
                            </tr>
                        );
                    })}</tbody>
                </WorkspaceTable>
            )}
        </section>
    );
}

export default function AdminHomeScreen() {
    const [counts, setCounts] = useState(null);
    const [orders, setOrders] = useState(null);
    const [countsError, setCountsError] = useState(false);
    const [ordersError, setOrdersError] = useState(false);

    useEffect(() => {
        let active = true;
        ApiCustomerService.getCountForAdmin()
            .then(({ data }) => {
                if (!Array.isArray(data.result) || data.result.length < metrics.length) throw new Error('Incomplete dashboard totals');
                if (active) setCounts(data.result);
            })
            .catch(() => { if (active) setCountsError(true); });
        ApiCustomerService.fetchOrdersListAdmin()
            .then(({ data }) => {
                if (!Array.isArray(data.result)) throw new Error('Order activity unavailable');
                if (active) setOrders(data.result);
            })
            .catch(() => { if (active) setOrdersError(true); });
        return () => { active = false; };
    }, []);

    return (
        <WorkspacePage title="Store overview" layout="admin-analytics">
            <section className="admin-metrics" aria-label="Store totals" aria-busy={!counts && !countsError}>
                {metrics.map((metric, index) => <MetricCard key={metric.label} metric={metric} value={counts?.[index]} />)}
            </section>
            <div className="admin-charts">
                <OrderTrend orders={orders} error={ordersError} />
                <Fulfillment counts={counts} error={countsError} />
            </div>
            {orders && <RecentOrders orders={orders} />}
            <WorkspaceLinks label="Account actions" links={[
                ['Profile', '/myaccount/profile'],
                ['Edit profile', '/myaccount/editprofile'],
                ['Change password', '/myaccount/change-password'],
                ['Log out', '/logout'],
            ]} />
        </WorkspacePage>
    );
}
