import * as pdfjsLib from 'pdfjs-dist';

// Set up the worker source.
// In a Vite environment, we can point to the copy in node_modules or a CDN.
// A reliable way for local-first apps is bundling it or using the public folder.
// For simplicity in Vite, we can try using the explicit import.
import pdfWorker from 'pdfjs-dist/build/pdf.worker?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

/**
 * Extracts text content from a PDF file (Blob/File).
 */
export async function extractTextFromPDF(file: File): Promise<string> {
    const arrayBuffer = await file.arrayBuffer();

    // Load the document
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;

    let fullText = '';

    // Iterate over all pages
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();

        // Concatenate text items. 
        // textContent.items has 'str' property.
        const pageText = textContent.items
            .map((item: any) => item.str)
            .join(' ');

        fullText += pageText + '\n\n';
    }

    return fullText.trim();
}
