/**
 * Normalizes text for better regex matching:
 * - Uppercase
 * - Normalize spacing
 * - Standardize units
 */
export function normalizeText(text: string): string {
    return text
        .toUpperCase()
        .replace(/\s+/g, ' ')               // Collapse multiple spaces
        .replace(/\u00A0/g, ' ')            // Replace non-breaking spaces
        .replace(/ *: */g, ': ')            // Normalize colon spacing
        .replace(/MG\/DL/g, 'MG/DL')        // Standardize units
        .replace(/MGDL/g, 'MG/DL')
        .replace(/MMOL\/L/g, 'MMOL/L');
}

/**
 * Extracts a specific numeric value based on regex patterns.
 * Returns the value, unit (inferred from context/default), and confidence.
 */
function extractMetricValue(
    text: string,
    patterns: RegExp[],
    defaultUnit: string
): { value: number | null, unit: string | null, confidence: number, match?: string } {

    for (const pattern of patterns) {
        // Regex should generally look for "KEY ... VALUE"
        // Example: /FASTING BLOOD SUGAR.*?(\d+(?:\.\d+)?)/
        const match = text.match(pattern);
        if (match && match[1]) {
            const num = parseFloat(match[1]);
            if (!isNaN(num)) {
                // Determine confidence:
                // High if pattern is very specific.
                // We can adjust based on distance later if needed.
                return {
                    value: num,
                    unit: defaultUnit, // Ideally we parse unit too, but default is often safe if context is clear
                    confidence: 0.8,
                    match: match[0]
                };
            }
        }
    }

    return { value: null, unit: null, confidence: 0 };
}


export function extractSugarMetrics(rawText: string) {
    const text = normalizeText(rawText);

    // Patterns for Fasting Blood Sugar
    // Look for variations like "FBS", "FASTING", followed by a number
    const fbsPatterns = [
        /FASTING\s+BLOOD\s+SUGAR\s*[:\-\s]\s*(\d+(?:\.\d+)?)/,
        /FBS\s*[:\-\s]\s*(\d+(?:\.\d+)?)/,
        /GLUCOSE\s+FASTING\s*[:\-\s]\s*(\d+(?:\.\d+)?)/,
        /FASTING\s+PLASMA\s+GLUCOSE\s*[:\-\s]\s*(\d+(?:\.\d+)?)/
    ];

    // Post Prandial
    const ppbsPatterns = [
        /POST\s+PRANDIAL\s+BLOOD\s+SUGAR\s*[:\-\s]\s*(\d+(?:\.\d+)?)/,
        /PPBS\s*[:\-\s]\s*(\d+(?:\.\d+)?)/,
        /GLUCOSE\s+PP\s*[:\-\s]\s*(\d+(?:\.\d+)?)/,
        /2\s*HRS\s+AFTER\s+MEAL\s*[:\-\s]\s*(\d+(?:\.\d+)?)/
    ];

    // HbA1c
    const hba1cPatterns = [
        /HBA1C\s*[:\-\s]\s*(\d+(?:\.\d+)?)/,
        /GLYCATED\s+HEMOGLOBIN\s*[:\-\s]\s*(\d+(?:\.\d+)?)/,
        /HB\s+A1C\s*[:\-\s]\s*(\d+(?:\.\d+)?)/
    ];

    return {
        fbs: extractMetricValue(text, fbsPatterns, 'mg/dL'),
        ppbs: extractMetricValue(text, ppbsPatterns, 'mg/dL'),
        hba1c: extractMetricValue(text, hba1cPatterns, '%'),
    };
}

export function extractLipidMetrics(rawText: string) {
    const text = normalizeText(rawText);

    const totalCholPatterns = [
        /TOTAL\s+CHOLESTEROL\s*[:\-\s]\s*(\d+(?:\.\d+)?)/,
        /SERUM\s+CHOLESTEROL\s*[:\-\s]\s*(\d+(?:\.\d+)?)/,
        /CHOLESTEROL\s*,\s*TOTAL\s*[:\-\s]\s*(\d+(?:\.\d+)?)/
    ];

    const hdlPatterns = [
        /HDL\s+CHOLESTEROL\s*[:\-\s]\s*(\d+(?:\.\d+)?)/,
        /HDL\s*[:\-\s]\s*(\d+(?:\.\d+)?)/,
        /HIGH\s+DENSITY\s+LIPOPROTEIN\s*[:\-\s]\s*(\d+(?:\.\d+)?)/
    ];

    const ldlPatterns = [
        /LDL\s+CHOLESTEROL\s*[:\-\s]\s*(\d+(?:\.\d+)?)/,
        /LDL\s*[:\-\s]\s*(\d+(?:\.\d+)?)/,
        /LOW\s+DENSITY\s+LIPOPROTEIN\s*[:\-\s]\s*(\d+(?:\.\d+)?)/
    ];

    const tgPatterns = [
        /TRIGLYCERIDES\s*[:\-\s]\s*(\d+(?:\.\d+)?)/,
        /SERUM\s+TRIGLYCERIDES\s*[:\-\s]\s*(\d+(?:\.\d+)?)/
    ];

    return {
        totalCholesterol: extractMetricValue(text, totalCholPatterns, 'mg/dL'),
        hdl: extractMetricValue(text, hdlPatterns, 'mg/dL'),
        ldl: extractMetricValue(text, ldlPatterns, 'mg/dL'),
        triglycerides: extractMetricValue(text, tgPatterns, 'mg/dL'),
    };
}
