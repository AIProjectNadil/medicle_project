import Tesseract from 'tesseract.js';

export async function extractTextFromImage(file: File): Promise<string> {
    // Tesseract.js worker needs to be initialized.
    // The recognize function handles initialization and termination automatically for single-shot use.
    // For better performance on multiple images, we could manage a worker, but for this app complexity, 
    // simple one-off recognition is safer to avoid state management issues.

    try {
        const { data: { text } } = await Tesseract.recognize(
            file,
            'eng',
            {
                logger: _m => { /* console.log(m) */ } // specific logger can be added if needed
            }
        );
        return text;
    } catch (error) {
        console.error("OCR Failed:", error);
        throw new Error("Failed to extract text from image.");
    }
}
