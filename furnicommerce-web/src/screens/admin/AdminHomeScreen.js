import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import WorkspacePage, { WorkspaceLinks } from '../../components/WorkspacePage';
import ApiCustomerService from '../../services/customer/ApiCustomerService';

const labels = ['Suppliers', 'Customers', 'Delivery partners', 'Pending orders', 'Delivered orders'];

function DashboardChart({ title, data }) {
    return (
        <section>
            <h2>{title}</h2>
            <ResponsiveContainer width="100%" height={200}>
                <BarChart data={data} margin={{ left: -18, right: 8, top: 10 }}>
                    <CartesianGrid vertical={false} stroke="#e5e1d9" />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                    <Tooltip cursor={{ fill: '#f7f6f3' }} />
                    <Bar dataKey="count" name="Count" fill="#282723" maxBarSize={58} radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </section>
    );
}

export default function AdminHomeScreen() {
    const [counts, setCounts] = useState(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        let active = true;
        ApiCustomerService.getCountForAdmin()
            .then(({ data }) => {
                if (!Array.isArray(data.result) || data.result.length < labels.length) {
                    throw new Error('Incomplete dashboard totals');
                }
                if (active) setCounts(data.result);
            })
            .catch(() => { if (active) setError(true); });
        return () => { active = false; };
    }, []);

    const metrics = counts && labels.map((label, index) => ({ label, count: counts[index] }));

    return (
        <WorkspacePage title="Admin dashboard" layout="dashboard">
            <WorkspaceLinks label="Store operations" links={[
                ['Pending orders', '/pendingorderforadmin'],
                ['Delivered orders', '/deliveredorderforadmin'],
                ['Suppliers', '/showsupplier'],
                ['Delivery partners', '/showdeliveryboy'],
            ]} />
            {error && <p className="workspace-page__notice" role="alert">Could not load dashboard totals.</p>}
            {!error && !metrics && <p className="workspace-page__notice" role="status">Loading dashboard totals…</p>}
            {metrics && (
                <>
                    <dl className="workspace-metrics" aria-label="Store totals">
                        {metrics.map(({ label, count }) => (
                            <div key={label}><dt>{label}</dt><dd>{count}</dd></div>
                        ))}
                    </dl>
                    <div className="workspace-charts">
                        <DashboardChart title="People" data={metrics.slice(0, 3)} />
                        <DashboardChart title="Orders" data={metrics.slice(3)} />
                    </div>
                </>
            )}
            <div className="workspace-dashboard-account">
                <WorkspaceLinks label="Account actions" links={[
                    ['Profile', '/myaccount/profile'],
                    ['Edit profile', '/myaccount/editprofile'],
                    ['Change password', '/myaccount/change-password'],
                    ['Log out', '/logout'],
                ]} />
            </div>
        </WorkspacePage>
    );
}
