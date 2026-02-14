import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/db';
import { Card, CardContent } from '../ui/Card';
import { Input } from '../ui/Input';
import { FileText, Calendar, Search } from 'lucide-react';
import { format } from 'date-fns';

interface ReportListProps {
    onSelect?: (reportId: number) => void;
}

export function ReportList({ onSelect }: ReportListProps) {


    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState<string>('ALL');

    const reports = useLiveQuery(async () => {
        let collection = db.reports.orderBy('reportDateISO').reverse();

        if (filterType !== 'ALL') {
            // @ts-ignore
            collection = collection.filter(r => r.type === filterType);
        }

        const all = await collection.toArray();

        if (!searchTerm) return all;

        const lowerTerm = searchTerm.toLowerCase();
        return all.filter(r =>
            (r.labName && r.labName.toLowerCase().includes(lowerTerm)) ||
            (r.notes && r.notes.toLowerCase().includes(lowerTerm)) ||
            (r.file.name.toLowerCase().includes(lowerTerm))
        );
    }, [searchTerm, filterType]);

    if (!reports) return <div className="text-center p-10">Loading reports...</div>;

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-secondary-900">Your Reports</h2>
                    <p className="text-secondary-500">Manage and view your stored medical history.</p>
                </div>
                <div className="flex gap-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 text-secondary-400 w-4 h-4" />
                        <Input
                            placeholder="Search reports..."
                            className="pl-9 w-full md:w-64"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex space-x-2 overflow-x-auto pb-2">
                {['ALL', 'SUGAR', 'LIPID', 'XRAY', 'OTHER'].map(type => (
                    <button
                        key={type}
                        onClick={() => setFilterType(type)}
                        className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap
                            ${filterType === type
                                ? 'bg-primary-600 text-white shadow-sm'
                                : 'bg-white text-secondary-600 border border-secondary-200 hover:bg-secondary-50'
                            }`}
                    >
                        {type === 'ALL' ? 'All Reports' : type}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-4">
                {reports.length === 0 ? (
                    <div className="text-center py-20 bg-secondary-50 rounded-xl border border-dashed border-secondary-200">
                        <FileText className="w-12 h-12 text-secondary-300 mx-auto mb-3" />
                        <p className="text-secondary-500 font-medium">No reports found</p>
                        <p className="text-secondary-400 text-sm">Try adjusting filters or upload a new report.</p>
                    </div>
                ) : (
                    reports.map(report => (
                        <Card
                            key={report.id}
                            className={`hover:border-primary-200 transition-colors group ${onSelect ? 'cursor-pointer' : ''}`}
                            onClick={() => onSelect && report.id && onSelect(report.id)}
                        >
                            <CardContent className="p-4 flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                    <div className={`p-3 rounded-lg ${report.type === 'SUGAR' ? 'bg-emerald-100 text-emerald-600' :
                                        report.type === 'LIPID' ? 'bg-amber-100 text-amber-600' :
                                            'bg-primary-100 text-primary-600'
                                        }`}>
                                        <FileText size={24} />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-secondary-900 group-hover:text-primary-700">
                                            {report.type} Report
                                        </h4>
                                        <div className="flex items-center text-sm text-secondary-500 space-x-3">
                                            <span className="flex items-center">
                                                <Calendar size={14} className="mr-1" />
                                                {format(new Date(report.reportDateISO), 'MMM dd, yyyy')}
                                            </span>
                                            {report.labName && (
                                                <span>• {report.labName}</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right hidden md:block">
                                    <span className="text-xs font-medium bg-secondary-100 text-secondary-600 px-2 py-1 rounded">
                                        {report.metrics.filter(m => m.value !== null).length} metrics
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
