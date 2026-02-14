import Dexie, { type EntityTable } from 'dexie';
import type { Report, ReportFile } from '../types';

const db = new Dexie('MedicalReportDB') as Dexie & {
    reports: EntityTable<Report, 'id'>;
    files: EntityTable<ReportFile, 'id'>;
};

// Schema declaration:
// We index fields that we want to filter/sort by.
// 'id' is the primary key.
db.version(1).stores({
    reports: '++id, type, reportDateISO, createdAtISO, labName',
    files: '++id' // We just need to retrieve files by ID
});

export { db };
