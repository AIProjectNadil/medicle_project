import { useState } from 'react';
import { Dropzone } from './Dropzone';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { extractTextFromPDF } from '../../lib/pdf';
import { extractTextFromImage } from '../../lib/ocr';
import { FileText, ArrowRight, AlertCircle } from 'lucide-react';

interface UploadViewProps {
    onProcessingComplete: (file: File, text: string) => void;
}

export function UploadView({ onProcessingComplete }: UploadViewProps) {
    const [file, setFile] = useState<File | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileAccepted = (acceptedFile: File) => {
        setFile(acceptedFile);
        setError(null);
    };

    const processFile = async () => {
        if (!file) return;

        setIsProcessing(true);
        setError(null);

        try {
            let text = '';
            if (file.type === 'application/pdf') {
                text = await extractTextFromPDF(file);
            } else if (file.type.startsWith('image/')) {
                text = await extractTextFromImage(file);
            } else {
                throw new Error("Unsupported file type");
            }

            // Short delay to show completion state if fast (UX)
            await new Promise(r => setTimeout(r, 500));

            onProcessingComplete(file, text);

        } catch (err) {
            console.error(err);
            setError("Failed to read file. Please ensure it is a valid medical report.");
        } finally {
            setIsProcessing(false);
        }
    };

    if (!file) {
        return (
            <div className="max-w-2xl mx-auto space-y-6">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-secondary-900">Upload Medical Report</h2>
                    <p className="text-secondary-500">We'll scan it to extract health metrics.</p>
                </div>
                <Card>
                    <CardContent className="p-8">
                        <Dropzone onFileAccepted={handleFileAccepted} />
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="max-w-xl mx-auto space-y-6">
            <div className="text-center">
                <h2 className="text-2xl font-bold text-secondary-900">Review File</h2>
            </div>

            <Card>
                <CardContent className="p-6 space-y-6">
                    <div className="flex items-center p-4 bg-secondary-50 rounded-lg border border-secondary-200">
                        <div className="p-3 bg-white border border-secondary-100 rounded-lg mr-4">
                            <FileText className="text-primary-600" size={24} />
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <p className="font-medium text-secondary-900 truncate">{file.name}</p>
                            <p className="text-sm text-secondary-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                        <Button variant="ghost" size="sm" onClick={() => setFile(null)} disabled={isProcessing}>
                            Change
                        </Button>
                    </div>

                    {error && (
                        <div className="flex items-start p-4 bg-red-50 text-red-700 rounded-lg text-sm">
                            <AlertCircle size={18} className="mr-2 mt-0.5 flex-shrink-0" />
                            {error}
                        </div>
                    )}

                    <Button
                        variant="primary"
                        className="w-full"
                        size="lg"
                        onClick={processFile}
                        isLoading={isProcessing}
                    >
                        {isProcessing ? "Analyzing..." : "Process Report"}
                        {!isProcessing && <ArrowRight size={18} className="ml-2" />}
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
