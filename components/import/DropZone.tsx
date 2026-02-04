'use client';

import { useState, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, X, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';

interface DropZoneProps {
    onFileSelect: (file: File) => void;
    isLoading?: boolean;
    error?: string;
    accept?: string;
}

export function DropZone({
    onFileSelect,
    isLoading = false,
    error,
    accept = '.csv,.tsv,.json,.txt',
}: DropZoneProps) {
    const [isDragOver, setIsDragOver] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Handle drag events
    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);
    }, []);

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDragOver(false);

            const file = e.dataTransfer.files[0];
            if (file) {
                setSelectedFile(file);
                onFileSelect(file);
            }
        },
        [onFileSelect]
    );

    // Handle file input
    const handleFileChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            if (file) {
                setSelectedFile(file);
                onFileSelect(file);
            }
        },
        [onFileSelect]
    );

    // Clear selection
    const handleClear = useCallback(() => {
        setSelectedFile(null);
        if (inputRef.current) {
            inputRef.current.value = '';
        }
    }, []);

    return (
        <div className="w-full">
            <motion.div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                animate={{
                    scale: isDragOver ? 1.02 : 1,
                    borderColor: isDragOver
                        ? 'var(--color-accent-primary)'
                        : error
                            ? 'var(--color-accent-error)'
                            : 'var(--color-surface-border)',
                }}
                className={cn(
                    'relative flex flex-col items-center justify-center',
                    'min-h-[200px] p-8 rounded-xl',
                    'border-2 border-dashed',
                    'bg-surface-glass',
                    'transition-colors cursor-pointer',
                    'hover:border-text-muted hover:bg-surface-glass-hover',
                    isLoading && 'pointer-events-none opacity-50'
                )}
                onClick={() => inputRef.current?.click()}
                role="button"
                tabIndex={0}
                aria-label="Upload file"
            >
                <input
                    ref={inputRef}
                    type="file"
                    accept={accept}
                    onChange={handleFileChange}
                    className="hidden"
                    aria-hidden="true"
                />

                {selectedFile ? (
                    // File selected
                    <div className="flex flex-col items-center">
                        <div className="flex items-center gap-3 mb-4">
                            <FileText className="w-8 h-8 text-accent-primary" />
                            <div>
                                <p className="font-medium text-text-primary">
                                    {selectedFile.name}
                                </p>
                                <p className="text-sm text-text-muted">
                                    {formatFileSize(selectedFile.size)}
                                </p>
                            </div>
                            <Button
                                variant="ghost"
                                size="sm"
                                iconOnly
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleClear();
                                }}
                                aria-label="Remove file"
                            >
                                <X className="w-4 h-4" />
                            </Button>
                        </div>
                        {isLoading && (
                            <div className="flex items-center gap-2 text-sm text-text-muted">
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                    className="w-4 h-4 border-2 border-accent-primary border-t-transparent rounded-full"
                                />
                                Processing...
                            </div>
                        )}
                    </div>
                ) : (
                    // No file selected
                    <>
                        <motion.div
                            animate={{
                                y: isDragOver ? -5 : 0,
                            }}
                            className="mb-4"
                        >
                            <Upload
                                className={cn(
                                    'w-12 h-12',
                                    isDragOver ? 'text-accent-primary' : 'text-text-muted'
                                )}
                            />
                        </motion.div>
                        <p className="text-lg font-medium text-text-primary mb-2">
                            Drop your file here
                        </p>
                        <p className="text-sm text-text-muted mb-4">
                            or click to browse
                        </p>
                        <p className="text-xs text-text-tertiary">
                            Supports CSV, TSV, and JSON files
                        </p>
                    </>
                )}
            </motion.div>

            {/* Error message */}
            {error && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 mt-3 text-sm text-accent-error"
                >
                    <AlertCircle className="w-4 h-4" />
                    {error}
                </motion.div>
            )}
        </div>
    );
}

function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
