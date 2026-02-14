import { CheckCircle2, AlertTriangle, AlertCircle, XCircle, Info } from 'lucide-react';
import type { MetricInterpretation } from '../../types/health';
import { useState } from 'react';

interface MetricCardProps {
    label: string;
    value: number | null;
    unit: string | null;
    interpretation: MetricInterpretation | null;
}

export function MetricCard({ label, value, unit, interpretation }: MetricCardProps) {
    const [showDetails, setShowDetails] = useState(false);

    if (value === null) {
        return (
            <div className="p-4 bg-surface-50 border border-secondary-200 rounded-xl">
                <div className="flex justify-between items-center">
                    <span className="font-medium text-secondary-600">{label}</span>
                    <span className="text-sm text-secondary-400">No data</span>
                </div>
            </div>
        );
    }

    if (!interpretation) {
        return (
            <div className="p-4 bg-surface-50 border border-secondary-100 rounded-xl">
                <div className="flex justify-between items-center">
                    <span className="font-medium text-secondary-600">{label}</span>
                    <div className="text-right">
                        <span className="text-lg font-bold text-secondary-900 font-display">
                            {value}
                        </span>
                        <span className="text-sm text-secondary-500 ml-1.5 font-medium">
                            {unit}
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    const { status, whatItMeans, recommendations, explanation } = interpretation;

    const getIcon = () => {
        switch (status.icon) {
            case 'check':
                return <CheckCircle2 className="w-5 h-5" />;
            case 'warning':
                return <AlertTriangle className="w-5 h-5" />;
            case 'alert':
                return <AlertCircle className="w-5 h-5" />;
            case 'danger':
                return <XCircle className="w-5 h-5" />;
            default:
                return <Info className="w-5 h-5" />;
        }
    };

    return (
        <div className="bg-white border border-secondary-100 rounded-2xl shadow-card hover:shadow-float transition-all duration-300 overflow-hidden">
            {/* Header */}
            <div className="p-5 border-b border-secondary-100">
                <div className="flex justify-between items-start">
                    <div className="flex-1">
                        <h4 className="font-semibold text-secondary-900 mb-1">{label}</h4>
                        <p className="text-xs text-secondary-500">{explanation}</p>
                    </div>
                    <div className="text-right ml-4">
                        <div className="text-2xl font-display font-bold text-secondary-900">
                            {value}
                        </div>
                        <div className="text-sm text-secondary-500 font-medium">{unit}</div>
                    </div>
                </div>
            </div>

            {/* Status Badge */}
            <div className="px-5 py-3 bg-surface-50">
                <div className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-full border ${status.color}`}>
                    {getIcon()}
                    <span className="text-sm font-semibold">{status.label}</span>
                </div>
            </div>

            {/* Interpretation */}
            <div className="p-5">
                <p className="text-sm text-secondary-700 leading-relaxed">{whatItMeans}</p>

                {/* Toggle Details Button */}
                <button
                    onClick={() => setShowDetails(!showDetails)}
                    className="mt-3 text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center space-x-1 transition-colors"
                >
                    <span>{showDetails ? 'Hide' : 'Show'} recommendations</span>
                    <svg
                        className={`w-4 h-4 transition-transform ${showDetails ? 'rotate-180' : ''}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>

                {/* Expandable Recommendations */}
                {showDetails && (
                    <div className="mt-4 p-4 bg-primary-50/50 rounded-xl border border-primary-100">
                        <h5 className="text-sm font-semibold text-primary-900 mb-2">What you can do:</h5>
                        <ul className="space-y-2">
                            {recommendations.map((rec, idx) => (
                                <li key={idx} className="flex items-start space-x-2 text-sm text-primary-800">
                                    <span className="text-primary-500 mt-0.5">•</span>
                                    <span>{rec}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}
