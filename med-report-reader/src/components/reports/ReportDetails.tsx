import { useState, useEffect } from 'react';
import { db } from '../../db/db';
import type { Report } from '../../types';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { MetricCard } from '../health/MetricCard';
import { HealthSummary } from '../health/HealthSummary';
import { interpretMetric, getOverallHealthSummary } from '../../lib/healthInterpretation';
import { ArrowLeft, Download } from 'lucide-react';
import { format } from 'date-fns';

interface ReportDetailsProps {
    reportId: number;
    onBack: () => void;
}

export function ReportDetails({ reportId, onBack }: ReportDetailsProps) {
    const [report, setReport] = useState<Report | null>(null);

    useEffect(() => {
        db.reports.get(reportId).then(data => setReport(data ?? null));
    }, [reportId]);

    if (!report) return <div>Loading...</div>;

    // Generate interpretations for all metrics
    const metricsWithInterpretations = report.metrics.map(metric => ({
        ...metric,
        interpretation: interpretMetric(metric.key, metric.value, metric.unit),
    }));

    // Get overall health summary
    const healthSummary = getOverallHealthSummary(
        report.metrics.map(m => ({ key: m.key, value: m.value, unit: m.unit }))
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <Button variant="ghost" onClick={onBack}>
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <h2 className="text-2xl font-display font-bold text-secondary-900">
                    {report.type} Report
                </h2>
                <Button variant="outline">
                    <Download className="w-4 h-4 mr-2" /> Export
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    {/* Health Summary */}
                    <HealthSummary
                        overallStatus={healthSummary.overallStatus}
                        keyFindings={healthSummary.keyFindings}
                        priorities={healthSummary.priorities}
                    />

                    {/* Metrics with Interpretations */}
                    <div>
                        <h3 className="text-lg font-display font-semibold text-secondary-900 mb-4">
                            Detailed Results
                        </h3>
                        <div className="space-y-4">
                            {metricsWithInterpretations.map((metric, i) => (
                                <MetricCard
                                    key={i}
                                    label={metric.label}
                                    value={metric.value}
                                    unit={metric.unit}
                                    interpretation={metric.interpretation}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Raw Text */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Raw Text</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="bg-secondary-900 text-secondary-50 p-6 rounded-xl font-mono text-xs max-h-60 overflow-auto whitespace-pre-wrap shadow-inner">
                                {report.rawText}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div>
                    <Card>
                        <CardHeader>
                            <CardTitle>Report Info</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm text-secondary-500">Date</p>
                                <p className="font-medium">{format(new Date(report.reportDateISO), 'MMM dd, yyyy')}</p>
                            </div>
                            <div>
                                <p className="text-sm text-secondary-500">File Name</p>
                                <p className="font-medium truncate">{report.file.name}</p>
                            </div>
                            <div>
                                <p className="text-sm text-secondary-500">Lab Name</p>
                                <p className="font-medium">{report.labName || 'N/A'}</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
