# Patient Medical Report Reader (Front‑End Only) — React Web App

> **Purpose:** A clean, calm, professional **front‑end-only** web app where a user can **upload medical reports (PDF/images)**, extract key lab values (e.g., **Blood Sugar**, **Lipid Profile**), store reports locally, and view **previous history** (trends + past reports) — **without a server/backend**.

⚠️ **Medical disclaimer:** This app is for **organizing and summarizing** user-provided reports. It does **not** provide diagnosis or medical advice. Always consult a qualified clinician.

---

## 1) Goals

- Upload medical reports as **PDF / JPG / PNG**
- Extract common lab values:
  - **Blood Sugar:** FBS / RBS / PPBS, **HbA1c**
  - **Lipid Profile:** Total Cholesterol, LDL, HDL, Triglycerides
  - **Optional:** Creatinine, Urea, ALT/AST, etc. (extendable)
- Store reports **locally in the browser** (private-by-default):
  - Report list, report details, and charts over time
- Work **offline** after first load
- Provide a **review screen** so the user can correct extracted values

Non-goals (for this version):
- No clinician-grade interpretation
- No automated X‑ray diagnosis (we store and display the image/report, optionally extract the **radiology text** if available)

---

## 2) How it works (Front‑End‑Only Architecture)

### Inputs
- **PDF:** Extract text using `pdfjs-dist`
- **Image scans/photos:** Extract text using client-side OCR via `tesseract.js` (best-effort)

### Pipeline
1. User uploads a report file
2. App extracts **raw text** (PDF text layer OR OCR for images)
3. Normalize text (cleanup, spacing, case, unit symbols)
4. Run **regex + rule-based extraction** for known test names/variants
5. Show **Review & Edit** screen (user confirms/corrects)
6. Save report + extracted metrics into **IndexedDB** (local database)

### Storage
- **IndexedDB** (recommended) for:
  - Report metadata (date, type, lab name)
  - Extracted metrics (name, value, unit)
  - File blobs (original report file)
- **LocalStorage** for simple UI preferences (theme, unit preferences)

> Optional: Add **local encryption** using WebCrypto so reports are stored encrypted at rest in the browser (see section 9).

---

## 3) UX / UI (Clean, Calm, Professional)

### Main screens
1. **Dashboard**
   - quick stats: latest sugar, latest lipids
   - trend cards (mini charts)
2. **Upload Report**
   - drag & drop zone
   - select report type (Sugar / Lipid / X‑ray / Other)
   - capture report date
3. **Review Extraction**
   - extracted fields in a clean form
   - highlight uncertain fields (low confidence)
4. **Reports**
   - list view with search & filters (type, date range)
5. **Report Details**
   - file preview (PDF viewer / image preview)
   - extracted table
   - notes + tags
6. **Trends**
   - charts for each metric over time

### Visual style
- Plenty of whitespace
- Neutral background, soft borders, subtle shadows
- Clear typography (system font or Inter)
- Color usage minimal; reserve color for status only (e.g., “missing”, “edited”)

---

## 4) Tech Stack

- **React** + **Vite** (fast setup)
- **TypeScript** (recommended)
- UI:
  - `tailwindcss` + `@headlessui/react` *(or Material UI if you prefer)*
- Upload UX:
  - `react-dropzone`
- PDF text + preview:
  - `pdfjs-dist`
- OCR (images):
  - `tesseract.js`
- Local DB:
  - `dexie` (IndexedDB wrapper)
- Charts:
  - `recharts`
- Dates:
  - `date-fns`

> This is “front-end only” in the sense of **no server/backend**. Development/build uses Node tooling (Vite), but deployment is static (Netlify/Vercel/GitHub Pages).

---

## 5) Project Setup

### Create app
```bash
npm create vite@latest med-report-reader -- --template react-ts
cd med-report-reader
npm install
```

### Install deps
```bash
npm i react-dropzone dexie pdfjs-dist tesseract.js date-fns recharts
npm i -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### Tailwind config
`tailwind.config.js`:
```js
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: {} },
  plugins: [],
};
```

`src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

Run:
```bash
npm run dev
```

---

## 6) Folder Structure (Recommended)

```
src/
  app/
    routes/
    layout/
  components/
    ui/                # Button, Card, Input, Modal
    upload/            # Dropzone, FilePreview
    reports/           # ReportList, ReportDetails
    trends/            # Chart components
  db/
    schema.ts          # Dexie schema
    repo.ts            # CRUD functions
  parsing/
    pdfText.ts         # pdf.js extractors
    ocrText.ts         # tesseract extractors
    normalize.ts       # text cleaning
    extractors/
      sugar.ts
      lipid.ts
      common.ts
  models/
    report.ts
    metric.ts
  utils/
    units.ts
    confidence.ts
```

---

## 7) Data Model

### Report
```ts
type ReportType = "SUGAR" | "LIPID" | "XRAY" | "OTHER";

type Metric = {
  key: string;          // e.g., "glucose_fasting", "ldl"
  label: string;        // "Fasting Blood Sugar"
  value: number | null; // numeric if found
  unit: string | null;  // mg/dL, mmol/L, g/L etc.
  confidence: number;   // 0..1
  sourceText?: string;  // matched snippet (for debugging)
  edited?: boolean;     // true if user changed it
};

type Report = {
  id: string;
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
    previewThumb?: string;   // optional small image
  };
};
```

---

## 8) Parsing & Extraction (Most Effective Practical Approach)

Since reports vary by lab format, the best front-end-only approach is:

### A) Extract text
- PDF: `pdfjs-dist` → `getTextContent()`
- Image: `tesseract.js` OCR (slower, but works offline)

### B) Normalize text
- Convert to uppercase
- Replace multiple spaces with single space
- Standardize separators (`:` `-`)
- Normalize units (`MG/DL`, `MMOL/L`)

### C) Metric extraction with rules
Use *multiple aliases* for the same metric and scan in priority order.

#### Sugar patterns
- Fasting blood sugar: `FBS`, `FASTING BLOOD SUGAR`, `GLUCOSE FASTING`
- Random: `RBS`, `RANDOM BLOOD SUGAR`, `GLUCOSE RANDOM`
- HbA1c: `HBA1C`, `HB A1C`, `GLYCATED HEMOGLOBIN`

#### Lipid patterns
- Total: `TOTAL CHOLESTEROL`, `CHOLESTEROL TOTAL`
- LDL: `LDL`, `LDL-CHOLESTEROL`
- HDL: `HDL`, `HDL-CHOLESTEROL`
- TG: `TRIGLYCERIDES`, `TRIGLYCERIDE`

### D) Confidence scoring (simple but useful)
- 1.0 if metric name and value appear on same line and unit matches expected
- 0.7 if metric name near value (within N chars)
- 0.4 if only value appears after a weak alias

### E) Human-in-the-loop review
Always show a review screen; it dramatically improves reliability.

---

## 9) Privacy & Optional Local Encryption (Highly Recommended)

Because this is sensitive health data:

### Minimum
- Store everything locally in IndexedDB
- Provide a “Delete All Data” button

### Better (Optional)
- Encrypt `rawText` + metrics + blobs using WebCrypto
- Derive key from a passphrase using PBKDF2
- Store only encrypted bytes in IndexedDB
- Require passphrase on app load (or per session)

> This keeps data private even if someone has access to the browser profile files.

---

## 10) Handling X‑Ray & Imaging Reports

Front-end only, reliable “reading” (diagnosis) is not realistic.

Recommended approach:
- Allow upload of:
  - X‑ray image (JPG/PNG) **and/or**
  - Radiology report PDF
- Extract and display **radiology report text** if present
- Provide:
  - Tagging (e.g., “Chest X-ray”)
  - Notes field
  - Date + facility

---

## 11) Key UI Components (Suggested)

- `<DropzoneUpload />` — drag & drop
- `<FilePreview />` — PDF viewer or image preview
- `<ExtractionReviewForm />` — editable extracted metrics with confidence badges
- `<ReportList />` — filter + search
- `<ReportDetails />` — show file + metrics + notes
- `<TrendChart metricKey="hba1c" />` — line chart over time
- `<Settings />` — units, theme, encryption (optional)

---

## 12) Deployment (Static Hosting)

Build:
```bash
npm run build
```

Deploy the `dist/` folder to:
- Netlify
- Vercel (static)
- GitHub Pages

No backend required.

---

## 13) Roadmap (Nice-to-have)

- Multiple patient profiles (local only)
- Unit conversion (mg/dL ↔ mmol/L) with user preference
- Export/Import backup (encrypted zip)
- Better OCR preview: show the line where value was extracted
- Template library per-lab (user can save mapping rules)

---

## 14) Safety & Compliance Notes

- Clearly state this app **does not diagnose**
- Avoid showing “normal/abnormal” unless user enables it and understands ranges vary by lab
- Provide a “Share with doctor” export that includes source file + extracted table

---

## 15) Next Step (If you want me to generate code)

If you want, I can generate the **full React + Tailwind + IndexedDB project skeleton** with:
- Upload → parse → review → save
- Reports list + details
- Trends dashboard

(Still front-end only; deploy as static.)
# medicle_project
