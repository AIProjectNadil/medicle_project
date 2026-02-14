import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { extractSugarMetrics, extractLipidMetrics } from '../../lib/extraction';
import type { Metric, Report, ReportType } from '../../types';
import { db } from '../../db/db';
import { ArrowLeft, Save, AlertTriangle, CheckCircle2, AlertCircle } from 'lucide-react';
import { interpretMetric } from '../../lib/healthInterpretation';

interface ReviewScreenProps {
    file: File;
    text: string;
    onBack: () => void;
    onSave: () => void;
}

export function ReviewScreen({ file, text, onBack, onSave }: ReviewScreenProps) {
    const [reportType, setReportType] = useState<ReportType>('SUGAR');
    const [metrics, setMetrics] = useState<Metric[]>([]);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        // Auto-detect type could be added here based on keywords
        // For now, default to SUGAR, but run both extractors to see what matches
        const sugar = extractSugarMetrics(text);
        const lipid = extractLipidMetrics(text);

        // Simple heuristic: which one has more matches?
        const sugarMatches = Object.values(sugar).filter(m => m.value !== null).length;
        const lipidMatches = Object.values(lipid).filter(m => m.value !== null).length;

        let initialMetrics: Metric[] = [];
        if (lipidMatches > sugarMatches) {
            setReportType('LIPID');
            initialMetrics = [
                { key: 'total_cholesterol', label: 'Total Cholesterol', ...lipid.totalCholesterol },
                { key: 'hdl', label: 'HDL Cholesterol', ...lipid.hdl },
                { key: 'ldl', label: 'LDL Cholesterol', ...lipid.ldl },
                { key: 'triglycerides', label: 'Triglycerides', ...lipid.triglycerides },
            ];
        } else {
            console.log(sugar)
            setReportType('SUGAR');
            initialMetrics = [
                { key: 'fbs', label: 'Fasting Blood Sugar', ...sugar.fbs },
                { key: 'ppbs', label: 'PP Blood Sugar', ...sugar.ppbs },
                { key: 'hba1c', label: 'HbA1c', ...sugar.hba1c },
            ];
        }
        setMetrics(initialMetrics);

    }, [text]);

    const handleMetricChange = (index: number, field: keyof Metric, value: any) => {
        const newMetrics = [...metrics];
        newMetrics[index] = { ...newMetrics[index], [field]: value, edited: true };
        setMetrics(newMetrics);
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const report: Report = {
                type: reportType,
                reportDateISO: new Date().toISOString().split('T')[0], // Default to today
                createdAtISO: new Date().toISOString(),
                metrics: metrics,
                file: {
                    name: file.name,
                    mime: file.type,
                    size: file.size,
                    blobId: '' // Will fill after saving file
                },
                rawText: text
            };

            // Save file blob
            const fileId = await db.files.add({ data: file });
            if (fileId) {
                report.file.blobId = fileId.toString();
            } else {
                throw new Error("Failed to save file");
            }

            // Save report
            await db.reports.add(report);

            onSave();
        } catch (error) {
            console.error("Failed to save report:", error);
            alert("Failed to save report. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    const getStatusIcon = (metric: Metric) => {
        if (metric.value === null) return null;

        const interpretation = interpretMetric(metric.key, metric.value, metric.unit);
        if (!interpretation) return null;

        const { status } = interpretation;

        switch (status.level) {
            case 'optimal':
            case 'normal':
                return <CheckCircle2 className="w-5 h-5 text-green-600" />;
            case 'borderline':
                return <AlertTriangle className="w-5 h-5 text-amber-600" />;
            case 'high':
            case 'low':
            case 'critical':
                return <AlertCircle className="w-5 h-5 text-orange-600" />;
            default:
                return null;
        }
    };

    const getStatusBadge = (metric: Metric) => {
        if (metric.value === null) return null;

        const interpretation = interpretMetric(metric.key, metric.value, metric.unit);
        if (!interpretation) return null;

        const { status } = interpretation;

        return (
            <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-semibold border ${status.color}`}>
                {getStatusIcon(metric)}
                <span>{status.label}</span>
            </div>
        );
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <Button variant="ghost" onClick={onBack}>
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <h2 className="text-2xl font-bold text-secondary-900">Review & Save</h2>
                <Button onClick={handleSave} isLoading={isSaving}>
                    <Save className="w-4 h-4 mr-2" /> Save Report
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Extracted Form */}
                <Card>
                    <CardHeader>
                        <CardTitle>Extracted Data</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex space-x-4 mb-4">
                            <label className="flex items-center space-x-2">
                                <input
                                    type="radio"
                                    checked={reportType === 'SUGAR'}
                                    onChange={() => setReportType('SUGAR')}
                                    className="text-primary-600 focus:ring-primary-500"
                                />
                                <span>Sugar Profile</span>
                            </label>
                            <label className="flex items-center space-x-2">
                                <input
                                    type="radio"
                                    checked={reportType === 'LIPID'}
                                    onChange={() => setReportType('LIPID')}
                                    className="text-primary-600 focus:ring-primary-500"
                                />
                                <span>Lipid Profile</span>
                            </label>
                        </div>

                        {metrics.map((metric, i) => (
                            <div key={metric.key} className="p-4 bg-secondary-50 rounded-xl border border-secondary-200 space-y-3">
                                <div className="flex justify-between items-start">
                                    <label className="text-sm font-medium text-secondary-700">{metric.label}</label>
                                    <div className="flex items-center space-x-2">
                                        {metric.confidence < 0.6 && metric.value !== null && (
                                            <span className="flex items-center text-xs text-amber-600">
                                                <AlertTriangle size={12} className="mr-1" /> Check
                                            </span>
                                        )}
                                        {getStatusBadge(metric)}
                                    </div>
                                </div>
                                <div className="flex space-x-2">
                                    <Input
                                        type="number"
                                        value={metric.value ?? ''}
                                        onChange={(e) => handleMetricChange(i, 'value', e.target.value ? parseFloat(e.target.value) : null)}
                                        placeholder="Value"
                                        className="flex-1"
                                    />
                                    <Input
                                        value={metric.unit ?? ''}
                                        onChange={(e) => handleMetricChange(i, 'unit', e.target.value)}
                                        placeholder="Unit"
                                        className="w-24"
                                    />
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                {/* Raw Text Preview */}
                <Card className="h-[600px] flex flex-col">
                    <CardHeader>
                        <CardTitle>Raw Text</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-hidden">
                        <div className="bg-secondary-900 text-secondary-100 p-4 rounded-lg font-mono text-xs h-full overflow-auto whitespace-pre-wrap">
                            {text}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
