export type ReportType = "SUGAR" | "LIPID" | "XRAY" | "OTHER";

export interface Metric {
    key: string;          // e.g., "glucose_fasting", "ldl"
    label: string;        // "Fasting Blood Sugar"
    value: number | null; // numeric if found
    unit: string | null;  // mg/dL, mmol/L, g/L etc.
    confidence: number;   // 0..1
    sourceText?: string;  // matched snippet (for debugging)
    edited?: boolean;     // true if user changed it
}

export interface Report {
    id?: number; // Optional because Dexie handles auto-increment. WE USE NUMBER FOR DEXIE ++id
    type: ReportType;
    reportDateISO: string;     // YYYY-MM-DD
    createdAtISO: string;
    labName?: string;
    patientName?: string;
    notes?: string;

    rawText?: string;          // extracted plain text
    metrics: Metric[];

    file: {
        name: string;
        mime: string;
        size: number;
        blobId: string;          // IndexedDB blob reference
        previewThumb?: string;   // optional small image base64 or blob url
    };
}

export interface ReportFile {
    id?: number; // matches report.file.blobId (actually this table uses ++id too, so we store the returned id in report.file.blobId as string or number)
    data: Blob;
}
