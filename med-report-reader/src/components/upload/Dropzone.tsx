import React, { useRef, useState } from "react";
import { UploadCloud, FileType } from "lucide-react";

interface DropzoneProps {
    onFileAccepted: (file: File) => void;
    isLoading?: boolean;
}

const ACCEPTED_TYPES = new Set([
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/webp",
]);

function isAccepted(file: File) {
    return ACCEPTED_TYPES.has(file.type);
}

export function Dropzone({ onFileAccepted, isLoading }: DropzoneProps) {
    const inputRef = useRef<HTMLInputElement | null>(null);
    const [isDragActive, setIsDragActive] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const pickFile = () => {
        if (!isLoading) inputRef.current?.click();
    };

    const handleFile = (file?: File | null) => {
        setError(null);
        if (!file) return;

        if (!isAccepted(file)) {
            setError("Unsupported file type. Please upload PDF, JPG, PNG, or WEBP.");
            return;
        }

        onFileAccepted(file);
    };

    const onInputChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
        const file = e.target.files?.[0];
        handleFile(file);
        // allow picking same file again
        e.target.value = "";
    };

    const onDragOver: React.DragEventHandler<HTMLDivElement> = (e) => {
        e.preventDefault();
        if (isLoading) return;
        setIsDragActive(true);
    };

    const onDragLeave: React.DragEventHandler<HTMLDivElement> = () => {
        setIsDragActive(false);
    };

    const onDrop: React.DragEventHandler<HTMLDivElement> = (e) => {
        e.preventDefault();
        setIsDragActive(false);
        if (isLoading) return;

        const file = e.dataTransfer.files?.[0];
        if (e.dataTransfer.files.length > 1) {
            setError("Please upload only one file.");
            return;
        }
        handleFile(file);
    };

    const borderClass = isDragActive
        ? "border-primary-500 bg-primary-50 ring-4 ring-primary-500/10"
        : "border-secondary-200 bg-surface-50 hover:border-primary-400 hover:bg-white hover:shadow-sm";

    return (
        <div
            role="button"
            tabIndex={0}
            onClick={pickFile}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") pickFile();
            }}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-300 outline-none
        ${borderClass}
        ${isLoading ? "opacity-50 pointer-events-none" : ""}
      `}
            aria-disabled={!!isLoading}
        >
            <input
                ref={inputRef}
                type="file"
                className="hidden"
                onChange={onInputChange}
                disabled={!!isLoading}
                accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp"
            />

            <div className="flex flex-col items-center space-y-4">
                <div className="p-5 bg-primary-50 rounded-full text-primary-600 ring-4 ring-primary-100/50 transition-transform group-hover:scale-110 duration-300">
                    <UploadCloud size={32} />
                </div>

                <div>
                    <p className="text-lg font-medium text-secondary-900">
                        {isDragActive ? "Drop the report here..." : "Click or drag report to upload"}
                    </p>
                    <p className="text-sm text-secondary-500 mt-1">
                        Supports PDF, JPG, PNG
                    </p>
                </div>

                <div className="flex items-center space-x-4 text-xs text-secondary-400 mt-2">
                    <span className="flex items-center">
                        <FileType size={12} className="mr-1" /> PDF
                    </span>
                    <span className="flex items-center">
                        <FileType size={12} className="mr-1" /> Images
                    </span>
                </div>

                {error && (
                    <p className="text-sm mt-3 text-red-600">{error}</p>
                )}
            </div>
        </div>
    );
}
