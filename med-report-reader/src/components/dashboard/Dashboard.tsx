import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Activity, Droplet, FileText, TrendingUp } from 'lucide-react';
import { TrendsChart } from '../trends/TrendsChart';

export function Dashboard() {
    // TODO: Fetch real stats from Dexie
    const stats = [
        { label: 'Total Reports', value: '12', icon: <FileText className="text-primary-600" />, change: '+2 this month' },
        { label: 'Avg Fasting Sugar', value: '98 mg/dL', icon: <Activity className="text-emerald-500" />, change: 'Normal' },
        { label: 'Latest HbA1c', value: '5.4%', icon: <TrendingUp className="text-amber-500" />, change: 'Good' },
        { label: 'Cholesterol', value: '185 mg/dL', icon: <Droplet className="text-rose-500" />, change: 'Borderline' },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-secondary-900">Dashboard</h2>
                <p className="text-secondary-500">Welcome back. Here is your health overview.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, i) => (
                    <Card key={i}>
                        <CardContent className="flex items-center p-4 space-x-4">
                            <div className="p-3 bg-secondary-50 rounded-full">
                                {stat.icon}
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-secondary-500">{stat.label}</p>
                                <h4 className="text-2xl font-bold text-secondary-900">{stat.value}</h4>
                                <span className="text-xs font-medium text-secondary-400">{stat.change}</span>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Gluscose Trends</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-64 mt-4">
                            <TrendsChart />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Recent Reports</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {[1, 2, 3].map((_, i) => (
                                <div key={i} className="flex items-center justify-between p-3 bg-secondary-50 rounded-lg hover:bg-secondary-100 transition-colors cursor-pointer">
                                    <div className="flex items-center space-x-3">
                                        <FileText size={18} className="text-secondary-500" />
                                        <div>
                                            <p className="text-sm font-medium text-secondary-900">Lab Report - Oct {10 + i}</p>
                                            <p className="text-xs text-secondary-500">XYZ Labs • PDF</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <button className="w-full text-center text-sm text-primary-600 hover:text-primary-700 font-medium py-2">
                                View All
                            </button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
