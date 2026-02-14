import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/db';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

import { format } from 'date-fns';

export function TrendsChart() {
    // Fetch all reports to compute trends
    // For now, let's just chart Fasting Blood Sugar
    const data = useLiveQuery(async () => {
        const reports = await db.reports
            .where('type').equals('SUGAR')
            .sortBy('reportDateISO');

        return reports.map(r => {
            const fbs = r.metrics.find(m => m.key === 'fbs')?.value;
            if (!fbs) return null;
            return {
                date: r.reportDateISO,
                fbs: fbs,
                label: format(new Date(r.reportDateISO), 'MMM dd')
            };
        }).filter(Boolean);
    }, []);

    if (!data || data.length === 0) {
        return (
            <div className="h-64 flex items-center justify-center text-secondary-400 border border-dashed border-secondary-200 rounded-lg">
                Not enough data for trends
            </div>
        );
    }

    return (
        <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                />
                <YAxis
                    tick={{ fontSize: 12, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                />
                <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.03), 0 4px 6px -2px rgba(0, 0, 0, 0.01)', padding: '12px' }}
                    itemStyle={{ color: '#0f766e', fontWeight: 600 }}
                    cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }}
                />
                <Line
                    type="monotone"
                    dataKey="fbs"
                    stroke="#0d9488"
                    strokeWidth={3}
                    dot={{ fill: '#0d9488', strokeWidth: 0, r: 5 }}
                    activeDot={{ r: 7, stroke: '#f0fdfa', strokeWidth: 3 }}
                />
            </LineChart>
        </ResponsiveContainer>
    );
}
