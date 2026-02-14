import { Activity, TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react';
import type { HealthStatusLevel } from '../../types/health';
import { Card, CardContent } from '../ui/Card';

interface HealthSummaryProps {
    overallStatus: HealthStatusLevel;
    keyFindings: string[];
    priorities: string[];
}

export function HealthSummary({ overallStatus, keyFindings, priorities }: HealthSummaryProps) {
    const getStatusConfig = (status: HealthStatusLevel) => {
        const configs = {
            optimal: {
                icon: <CheckCircle2 className="w-6 h-6" />,
                color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
                bgGradient: 'from-emerald-50 to-green-50',
                title: 'Excellent Health!',
                message: 'Your results are in the optimal range. Keep up the great work!',
            },
            normal: {
                icon: <CheckCircle2 className="w-6 h-6" />,
                color: 'text-green-600 bg-green-50 border-green-200',
                bgGradient: 'from-green-50 to-emerald-50',
                title: 'Good Health',
                message: 'Your results are within normal range. Continue your healthy habits.',
            },
            borderline: {
                icon: <AlertCircle className="w-6 h-6" />,
                color: 'text-amber-600 bg-amber-50 border-amber-200',
                bgGradient: 'from-amber-50 to-yellow-50',
                title: 'Needs Attention',
                message: 'Some results are borderline. Small changes can make a big difference.',
            },
            high: {
                icon: <AlertCircle className="w-6 h-6" />,
                color: 'text-orange-600 bg-orange-50 border-orange-200',
                bgGradient: 'from-orange-50 to-amber-50',
                title: 'Action Required',
                message: 'Some results are elevated. Consult your healthcare provider.',
            },
            low: {
                icon: <AlertCircle className="w-6 h-6" />,
                color: 'text-blue-600 bg-blue-50 border-blue-200',
                bgGradient: 'from-blue-50 to-cyan-50',
                title: 'Action Required',
                message: 'Some results are low. Consult your healthcare provider.',
            },
            critical: {
                icon: <AlertCircle className="w-6 h-6" />,
                color: 'text-red-600 bg-red-50 border-red-200',
                bgGradient: 'from-red-50 to-orange-50',
                title: 'Urgent: See Doctor',
                message: 'Critical values detected. Seek medical attention immediately.',
            },
        };
        return configs[status];
    };

    const config = getStatusConfig(overallStatus);

    return (
        <Card className="overflow-hidden">
            <div className={`bg-gradient-to-br ${config.bgGradient} p-6 border-b border-secondary-100`}>
                <div className="flex items-start space-x-4">
                    <div className={`p-3 rounded-full ${config.color}`}>
                        {config.icon}
                    </div>
                    <div className="flex-1">
                        <h3 className="text-xl font-display font-bold text-secondary-900 mb-1">
                            {config.title}
                        </h3>
                        <p className="text-sm text-secondary-600">
                            {config.message}
                        </p>
                    </div>
                </div>
            </div>

            <CardContent className="p-6 space-y-6">
                {/* Key Findings */}
                <div>
                    <div className="flex items-center space-x-2 mb-3">
                        <Activity className="w-5 h-5 text-primary-600" />
                        <h4 className="font-semibold text-secondary-900">Key Findings</h4>
                    </div>
                    <div className="space-y-2">
                        {keyFindings.map((finding, idx) => (
                            <div
                                key={idx}
                                className="flex items-start space-x-2 text-sm text-secondary-700 p-3 bg-surface-50 rounded-lg"
                            >
                                <span className="text-primary-500 mt-0.5">•</span>
                                <span>{finding}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Priorities */}
                {priorities.length > 0 && (
                    <div>
                        <div className="flex items-center space-x-2 mb-3">
                            <TrendingUp className="w-5 h-5 text-primary-600" />
                            <h4 className="font-semibold text-secondary-900">What to Focus On</h4>
                        </div>
                        <div className="space-y-2">
                            {priorities.map((priority, idx) => (
                                <div
                                    key={idx}
                                    className="flex items-start space-x-2 text-sm text-secondary-700 p-3 bg-primary-50/50 rounded-lg border border-primary-100"
                                >
                                    <span className="text-primary-600 font-bold mt-0.5">{idx + 1}.</span>
                                    <span>{priority}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Disclaimer */}
                <div className="pt-4 border-t border-secondary-100">
                    <p className="text-xs text-secondary-500 leading-relaxed">
                        <strong className="text-secondary-600">Medical Disclaimer:</strong> This information is for educational purposes only and should not replace professional medical advice. Always consult your healthcare provider for personalized medical guidance.
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}
