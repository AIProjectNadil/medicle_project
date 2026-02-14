export type HealthStatusLevel =
    | 'optimal'
    | 'normal'
    | 'borderline'
    | 'high'
    | 'low'
    | 'critical';

export interface HealthStatus {
    level: HealthStatusLevel;
    label: string;
    color: string; // Tailwind color class
    icon: 'check' | 'alert' | 'warning' | 'danger';
}

export interface MetricInterpretation {
    status: HealthStatus;
    explanation: string;
    whatItMeans: string;
    recommendations: string[];
    learnMoreUrl?: string;
}

export interface ReferenceRange {
    optimal?: { min: number; max: number };
    normal: { min: number; max: number };
    borderline?: { min: number; max: number };
    // Values outside normal/borderline are considered high or low
}

// Extend existing Metric type
export interface MetricWithInterpretation {
    interpretation?: MetricInterpretation;
}
