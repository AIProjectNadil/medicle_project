import type { HealthStatus, HealthStatusLevel, MetricInterpretation, ReferenceRange } from '../types/health';

// Reference ranges for common lab metrics
export const REFERENCE_RANGES = {
    // Sugar/Glucose metrics (mg/dL)
    fbs: {
        optimal: { min: 70, max: 99 },
        normal: { min: 70, max: 99 },
        borderline: { min: 100, max: 125 },
        // >125 is high (diabetes), <70 is low (hypoglycemia)
    } as ReferenceRange,

    ppbs: {
        optimal: { min: 70, max: 139 },
        normal: { min: 70, max: 139 },
        borderline: { min: 140, max: 199 },
        // >199 is high
    } as ReferenceRange,

    hba1c: {
        optimal: { min: 4, max: 5.6 },
        normal: { min: 4, max: 5.6 },
        borderline: { min: 5.7, max: 6.4 },
        // >6.4 is high (diabetes)
    } as ReferenceRange,

    // Lipid metrics (mg/dL)
    total_cholesterol: {
        optimal: { min: 0, max: 200 },
        normal: { min: 0, max: 200 },
        borderline: { min: 200, max: 239 },
        // >239 is high
    } as ReferenceRange,

    hdl: {
        optimal: { min: 60, max: 999 },
        normal: { min: 40, max: 999 },
        // <40 is low (risk factor)
    } as ReferenceRange,

    ldl: {
        optimal: { min: 0, max: 100 },
        normal: { min: 0, max: 129 },
        borderline: { min: 130, max: 159 },
        // >159 is high
    } as ReferenceRange,

    triglycerides: {
        optimal: { min: 0, max: 150 },
        normal: { min: 0, max: 150 },
        borderline: { min: 150, max: 199 },
        // >199 is high
    } as ReferenceRange,
};

/**
 * Determines health status level based on value and reference range
 */
export function getHealthStatusLevel(
    value: number,
    range: ReferenceRange
): HealthStatusLevel {
    // Check critical low
    if (value < (range.normal.min - 20)) {
        return 'critical';
    }

    // Check low
    if (value < range.normal.min) {
        return 'low';
    }

    // Check optimal
    if (range.optimal && value >= range.optimal.min && value <= range.optimal.max) {
        return 'optimal';
    }

    // Check normal
    if (value >= range.normal.min && value <= range.normal.max) {
        return 'normal';
    }

    // Check borderline
    if (range.borderline && value >= range.borderline.min && value <= range.borderline.max) {
        return 'borderline';
    }

    // Check critical high
    if (value > (range.normal.max + 100)) {
        return 'critical';
    }

    // Otherwise high
    return 'high';
}

/**
 * Gets visual representation of health status
 */
export function getHealthStatus(level: HealthStatusLevel): HealthStatus {
    const statusMap: Record<HealthStatusLevel, HealthStatus> = {
        optimal: {
            level: 'optimal',
            label: 'Optimal',
            color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
            icon: 'check',
        },
        normal: {
            level: 'normal',
            label: 'Normal',
            color: 'text-green-600 bg-green-50 border-green-200',
            icon: 'check',
        },
        borderline: {
            level: 'borderline',
            label: 'Borderline',
            color: 'text-amber-600 bg-amber-50 border-amber-200',
            icon: 'warning',
        },
        high: {
            level: 'high',
            label: 'High',
            color: 'text-orange-600 bg-orange-50 border-orange-200',
            icon: 'alert',
        },
        low: {
            level: 'low',
            label: 'Low',
            color: 'text-blue-600 bg-blue-50 border-blue-200',
            icon: 'alert',
        },
        critical: {
            level: 'critical',
            label: 'Critical',
            color: 'text-red-600 bg-red-50 border-red-200',
            icon: 'danger',
        },
    };

    return statusMap[level];
}

/**
 * Interprets a specific metric value
 */
export function interpretMetric(
    metricKey: string,
    value: number | null,
    unit: string | null
): MetricInterpretation | null {
    if (value === null) return null;

    const range = REFERENCE_RANGES[metricKey as keyof typeof REFERENCE_RANGES];
    if (!range) return null;

    const level = getHealthStatusLevel(value, range);
    const status = getHealthStatus(level);

    // Get metric-specific interpretation
    const interpretation = getMetricSpecificInterpretation(metricKey, value, level, unit);

    return {
        status,
        ...interpretation,
    };
}

/**
 * Provides metric-specific explanations and recommendations
 */
function getMetricSpecificInterpretation(
    metricKey: string,
    value: number,
    level: HealthStatusLevel,
    unit: string | null
): Omit<MetricInterpretation, 'status'> {
    const interpretations: Record<string, any> = {
        fbs: {
            explanation: 'Fasting Blood Sugar measures glucose levels after not eating for 8-12 hours.',
            whatItMeans: {
                optimal: `Your fasting blood sugar of ${value} ${unit} is in the optimal range. This indicates excellent glucose control.`,
                normal: `Your fasting blood sugar of ${value} ${unit} is normal. Keep maintaining your healthy lifestyle.`,
                borderline: `Your fasting blood sugar of ${value} ${unit} is in the prediabetes range. This is a warning sign that needs attention.`,
                high: `Your fasting blood sugar of ${value} ${unit} is high, indicating diabetes. Consult your doctor immediately.`,
                low: `Your fasting blood sugar of ${value} ${unit} is low (hypoglycemia). This can be dangerous.`,
                critical: `Your fasting blood sugar of ${value} ${unit} is at a critical level. Seek immediate medical attention.`,
            },
            recommendations: {
                optimal: [
                    'Continue your current healthy eating habits',
                    'Maintain regular physical activity',
                    'Get annual checkups to monitor your health',
                ],
                normal: [
                    'Maintain a balanced diet with whole grains and vegetables',
                    'Exercise regularly (150 minutes per week)',
                    'Monitor your blood sugar annually',
                ],
                borderline: [
                    'Reduce sugar and refined carbohydrate intake',
                    'Increase physical activity to 30 minutes daily',
                    'Lose 5-10% of body weight if overweight',
                    'Get tested every 3-6 months',
                    'Consult a doctor or nutritionist',
                ],
                high: [
                    'See your doctor immediately for diabetes management',
                    'Follow prescribed medication strictly',
                    'Monitor blood sugar daily',
                    'Work with a diabetes educator',
                    'Make significant lifestyle changes',
                ],
                low: [
                    'Eat small, frequent meals throughout the day',
                    'Avoid skipping meals',
                    'Consult your doctor about medication adjustments',
                    'Carry glucose tablets or candy',
                ],
                critical: [
                    'Seek immediate medical attention',
                    'Do not delay treatment',
                ],
            },
        },

        hba1c: {
            explanation: 'HbA1c shows your average blood sugar levels over the past 2-3 months.',
            whatItMeans: {
                optimal: `Your HbA1c of ${value}% is optimal, showing excellent long-term glucose control.`,
                normal: `Your HbA1c of ${value}% is normal. Your blood sugar has been well-controlled.`,
                borderline: `Your HbA1c of ${value}% indicates prediabetes. You're at increased risk for diabetes.`,
                high: `Your HbA1c of ${value}% indicates diabetes. Medical intervention is needed.`,
                critical: `Your HbA1c of ${value}% is critically high. Immediate medical care required.`,
            },
            recommendations: {
                optimal: ['Continue current lifestyle', 'Annual checkups'],
                normal: ['Maintain healthy diet', 'Regular exercise', 'Annual HbA1c tests'],
                borderline: ['Reduce carbohydrate intake', 'Exercise 30+ minutes daily', 'Lose weight if needed', 'Test every 3-6 months'],
                high: ['Consult doctor immediately', 'Start diabetes management', 'Daily blood sugar monitoring', 'Medication as prescribed'],
                critical: ['Emergency medical attention', 'Intensive diabetes management'],
            },
        },

        total_cholesterol: {
            explanation: 'Total Cholesterol is the sum of all cholesterol in your blood.',
            whatItMeans: {
                optimal: `Your total cholesterol of ${value} ${unit} is optimal for heart health.`,
                normal: `Your total cholesterol of ${value} ${unit} is within normal range.`,
                borderline: `Your total cholesterol of ${value} ${unit} is borderline high, increasing heart disease risk.`,
                high: `Your total cholesterol of ${value} ${unit} is high, significantly increasing cardiovascular risk.`,
                critical: `Your total cholesterol of ${value} ${unit} is critically high. Immediate intervention needed.`,
            },
            recommendations: {
                optimal: ['Maintain heart-healthy diet', 'Regular exercise', 'Annual lipid panel'],
                normal: ['Eat more fiber and omega-3s', 'Limit saturated fats', 'Stay physically active'],
                borderline: ['Reduce saturated and trans fats', 'Increase soluble fiber intake', 'Exercise 30+ minutes daily', 'Consider plant sterols', 'Retest in 3-6 months'],
                high: ['Consult doctor about medication', 'Strict low-fat diet', 'Daily exercise', 'Quit smoking if applicable', 'Regular monitoring'],
                critical: ['Immediate medical consultation', 'Likely medication needed', 'Intensive lifestyle changes'],
            },
        },

        hdl: {
            explanation: 'HDL (Good Cholesterol) helps remove bad cholesterol from your arteries.',
            whatItMeans: {
                optimal: `Your HDL of ${value} ${unit} is optimal, providing excellent heart protection.`,
                normal: `Your HDL of ${value} ${unit} is acceptable, offering some heart protection.`,
                low: `Your HDL of ${value} ${unit} is low, which is a risk factor for heart disease.`,
                critical: `Your HDL of ${value} ${unit} is critically low. This significantly increases heart disease risk.`,
            },
            recommendations: {
                optimal: ['Continue current healthy habits', 'Maintain regular exercise'],
                normal: ['Increase aerobic exercise', 'Eat healthy fats (nuts, fish, olive oil)', 'Avoid trans fats'],
                low: ['Exercise 30-60 minutes daily', 'Quit smoking', 'Lose weight if overweight', 'Eat more omega-3 rich foods', 'Consult doctor about medication'],
                critical: ['Immediate medical consultation', 'Aggressive lifestyle changes', 'Likely medication needed'],
            },
        },

        ldl: {
            explanation: 'LDL (Bad Cholesterol) can build up in arteries and cause heart disease.',
            whatItMeans: {
                optimal: `Your LDL of ${value} ${unit} is optimal for heart health.`,
                normal: `Your LDL of ${value} ${unit} is near optimal or above optimal.`,
                borderline: `Your LDL of ${value} ${unit} is borderline high, increasing heart disease risk.`,
                high: `Your LDL of ${value} ${unit} is high. This significantly increases cardiovascular risk.`,
                critical: `Your LDL of ${value} ${unit} is very high. Immediate medical attention needed.`,
            },
            recommendations: {
                optimal: ['Maintain current diet', 'Regular exercise', 'Annual monitoring'],
                normal: ['Limit saturated fats', 'Eat more fruits and vegetables', 'Stay active'],
                borderline: ['Reduce saturated fat to <7% of calories', 'Increase soluble fiber', 'Exercise daily', 'Consider plant sterols', 'Retest in 3 months'],
                high: ['Consult doctor about statins', 'Very low saturated fat diet', 'Daily exercise', 'Weight loss if needed', 'Regular monitoring'],
                critical: ['Immediate medical consultation', 'Medication likely required', 'Intensive dietary changes', 'Cardiac risk assessment'],
            },
        },

        triglycerides: {
            explanation: 'Triglycerides are a type of fat in your blood. High levels increase heart disease risk.',
            whatItMeans: {
                optimal: `Your triglycerides of ${value} ${unit} are optimal.`,
                normal: `Your triglycerides of ${value} ${unit} are normal.`,
                borderline: `Your triglycerides of ${value} ${unit} are borderline high.`,
                high: `Your triglycerides of ${value} ${unit} are high, increasing heart disease and pancreatitis risk.`,
                critical: `Your triglycerides of ${value} ${unit} are very high. Risk of acute pancreatitis.`,
            },
            recommendations: {
                optimal: ['Maintain current lifestyle', 'Limit alcohol', 'Regular exercise'],
                normal: ['Limit sugar and refined carbs', 'Reduce alcohol', 'Stay active'],
                borderline: ['Cut sugar and refined carbs', 'Limit alcohol significantly', 'Exercise 30+ minutes daily', 'Eat more omega-3s', 'Lose weight if needed'],
                high: ['Consult doctor about medication', 'Very low sugar/carb diet', 'No alcohol', 'Daily exercise', 'Fish oil supplements', 'Weight loss'],
                critical: ['Immediate medical attention', 'Medication required', 'Strict dietary restrictions', 'Risk of pancreatitis'],
            },
        },
    };

    const metricInfo = interpretations[metricKey];
    if (!metricInfo) {
        return {
            explanation: 'This metric measures an important health indicator.',
            whatItMeans: `Your value is ${value} ${unit}.`,
            recommendations: ['Consult your healthcare provider for interpretation.'],
        };
    }

    return {
        explanation: metricInfo.explanation,
        whatItMeans: metricInfo.whatItMeans[level] || metricInfo.whatItMeans.normal,
        recommendations: metricInfo.recommendations[level] || metricInfo.recommendations.normal,
    };
}

/**
 * Gets overall health summary from multiple metrics
 */
export function getOverallHealthSummary(metrics: Array<{ key: string; value: number | null; unit: string | null }>): {
    overallStatus: HealthStatusLevel;
    keyFindings: string[];
    priorities: string[];
} {
    const interpretations = metrics
        .map(m => ({ key: m.key, interp: interpretMetric(m.key, m.value, m.unit) }))
        .filter(m => m.interp !== null);

    // Determine overall status (worst status wins)
    const statusPriority: HealthStatusLevel[] = ['critical', 'high', 'low', 'borderline', 'normal', 'optimal'];
    let overallStatus: HealthStatusLevel = 'optimal';

    for (const priority of statusPriority) {
        if (interpretations.some(m => m.interp!.status.level === priority)) {
            overallStatus = priority;
            break;
        }
    }

    // Key findings
    const keyFindings: string[] = [];
    const priorities: string[] = [];

    interpretations.forEach(({ key, interp }) => {
        if (!interp) return;

        if (interp.status.level === 'critical' || interp.status.level === 'high') {
            keyFindings.push(`${key.toUpperCase()}: ${interp.status.label} - Needs immediate attention`);
            priorities.push(`Address ${key.replace('_', ' ')} levels urgently`);
        } else if (interp.status.level === 'borderline') {
            keyFindings.push(`${key.toUpperCase()}: ${interp.status.label} - Monitor closely`);
            priorities.push(`Improve ${key.replace('_', ' ')} through lifestyle changes`);
        } else if (interp.status.level === 'optimal') {
            keyFindings.push(`${key.toUpperCase()}: ${interp.status.label} - Excellent!`);
        }
    });

    if (keyFindings.length === 0) {
        keyFindings.push('All metrics are within normal range');
    }

    if (priorities.length === 0) {
        priorities.push('Maintain current healthy lifestyle');
    }

    return {
        overallStatus,
        keyFindings,
        priorities,
    };
}
