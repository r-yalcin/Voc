'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, Download, FileJson, FileSpreadsheet } from 'lucide-react';
import { Button, Input, useToast } from '@/components/ui';
import { DropZone, ColumnMapper, PreviewTable } from '@/components/import';
import {
    parseFile,
    parseCSVContent,
    validateCards,
    downloadCSVTemplate,
    downloadJSONTemplate,
} from '@/lib/import';
import { createDeck, createCards } from '@/lib/db';
import type { ImportPreview, ColumnMapping, ImportValidationError, LuxiconDeckJSON } from '@/types';

type Step = 'upload' | 'mapping' | 'preview' | 'details';

export default function ImportPage() {
    const router = useRouter();
    const toast = useToast();

    const [step, setStep] = useState<Step>('upload');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // File data
    const [file, setFile] = useState<File | null>(null);
    const [fileType, setFileType] = useState<'csv' | 'json'>('csv');
    const [preview, setPreview] = useState<ImportPreview | null>(null);
    const [jsonData, setJsonData] = useState<LuxiconDeckJSON | null>(null);

    // Mapping
    const [mapping, setMapping] = useState<ColumnMapping>({
        term: null,
        translation: null,
        pronunciation: null,
        example: null,
        notes: null,
        tags: null,
    });

    // Validated data
    const [validRows, setValidRows] = useState<Record<string, string>[]>([]);
    const [validationErrors, setValidationErrors] = useState<ImportValidationError[]>([]);

    // Deck details
    const [deckName, setDeckName] = useState('');
    const [deckDescription, setDeckDescription] = useState('');
    const [languageFrom, setLanguageFrom] = useState('en');
    const [languageTo, setLanguageTo] = useState('de');

    // Handle file selection
    const handleFileSelect = useCallback(async (selectedFile: File) => {
        setFile(selectedFile);
        setError(null);
        setIsLoading(true);

        try {
            const result = await parseFile(selectedFile);

            if (!result.success) {
                setError(result.error || 'Failed to parse file');
                setIsLoading(false);
                return;
            }

            setFileType(result.type);

            if (result.type === 'json' && result.deckData) {
                setJsonData(result.deckData);
                setDeckName(result.deckData.deck.name);
                setDeckDescription(result.deckData.deck.description || '');
                setLanguageFrom(result.deckData.deck.languageFrom);
                setLanguageTo(result.deckData.deck.languageTo);
                setStep('preview');
            } else if (result.preview) {
                setPreview(result.preview);
                setMapping(result.preview.suggestedMapping);
                setDeckName(selectedFile.name.replace(/\.(csv|tsv|txt)$/i, ''));
                setStep('mapping');
            }
        } catch (e) {
            setError('Failed to process file');
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Validate CSV with current mapping
    const handleValidateCSV = useCallback(async () => {
        if (!file || !preview) return;

        setIsLoading(true);

        try {
            const content = await file.text();
            const parsed = await parseCSVContent(content);

            if (!parsed) {
                setError('Failed to parse CSV');
                setIsLoading(false);
                return;
            }

            const { valid, errors } = validateCards(parsed.rows, mapping);

            setValidRows(parsed.rows);
            setValidationErrors(errors);
            setStep('preview');
        } catch (e) {
            setError('Validation failed');
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    }, [file, preview, mapping]);

    // Import deck
    const handleImport = useCallback(async () => {
        setIsLoading(true);

        try {
            // Create deck
            const deck = await createDeck({
                name: deckName || 'Imported Deck',
                description: deckDescription || undefined,
                languageFrom,
                languageTo,
            });

            // Prepare cards
            let cardsToImport: Array<{
                deckId: string;
                term: string;
                translation: string;
                pronunciation?: string;
                example?: string;
                notes?: string;
                tags: string[];
            }> = [];

            if (jsonData) {
                // From JSON
                cardsToImport = jsonData.cards.map((card) => ({
                    deckId: deck.id,
                    term: card.term,
                    translation: card.translation,
                    pronunciation: card.pronunciation,
                    example: card.example,
                    notes: card.notes,
                    tags: card.tags || [],
                }));
            } else {
                // From CSV
                const { valid } = validateCards(validRows, mapping);
                cardsToImport = valid.map((card) => ({
                    deckId: deck.id,
                    ...card,
                }));
            }

            // Create cards
            await createCards(cardsToImport);

            toast.success(`Imported ${cardsToImport.length} cards!`);
            router.push(`/decks/${deck.id}`);
        } catch (e) {
            toast.error('Failed to import deck');
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    }, [deckName, deckDescription, languageFrom, languageTo, jsonData, validRows, mapping, router, toast]);

    // Check if can proceed
    const canProceedFromMapping = mapping.term !== null && mapping.translation !== null;
    const canProceedFromPreview = jsonData ? true : validationErrors.length === 0 || validRows.length > validationErrors.length;

    return (
        <div className="container-app max-w-3xl">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <h1 className="text-heading-2 font-bold text-text-primary mb-2">
                    Import Deck
                </h1>
                <p className="text-text-secondary">
                    Upload a CSV or JSON file to import your vocabulary.
                </p>
            </motion.div>

            {/* Progress steps */}
            <div className="flex items-center gap-2 mb-8">
                {(['upload', 'mapping', 'preview', 'details'] as Step[]).map((s, i) => (
                    <div key={s} className="flex items-center">
                        {i > 0 && <div className="w-8 h-px bg-surface-border mx-2" />}
                        <div
                            className={`
                w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                ${step === s
                                    ? 'bg-accent-primary text-white'
                                    : ['upload', 'mapping', 'preview', 'details'].indexOf(step) > i
                                        ? 'bg-accent-success text-white'
                                        : 'bg-surface-glass text-text-muted'
                                }
              `}
                        >
                            {i + 1}
                        </div>
                    </div>
                ))}
            </div>

            {/* Step content */}
            <AnimatePresence mode="wait">
                {/* Upload step */}
                {step === 'upload' && (
                    <motion.div
                        key="upload"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                    >
                        <DropZone
                            onFileSelect={handleFileSelect}
                            isLoading={isLoading}
                            error={error || undefined}
                        />

                        {/* Template downloads */}
                        <div className="mt-6 p-4 rounded-lg bg-surface-glass border border-surface-border">
                            <p className="text-sm text-text-secondary mb-3">
                                Need a template to get started?
                            </p>
                            <div className="flex flex-wrap gap-3">
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={downloadCSVTemplate}
                                    leftIcon={<FileSpreadsheet className="w-4 h-4" />}
                                >
                                    CSV Template
                                </Button>
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={downloadJSONTemplate}
                                    leftIcon={<FileJson className="w-4 h-4" />}
                                >
                                    JSON Template
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Mapping step (CSV only) */}
                {step === 'mapping' && preview && (
                    <motion.div
                        key="mapping"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                    >
                        <ColumnMapper
                            columns={preview.columns}
                            mapping={mapping}
                            onChange={setMapping}
                        />

                        <div className="flex items-center justify-between mt-8">
                            <Button
                                variant="ghost"
                                onClick={() => setStep('upload')}
                                leftIcon={<ChevronLeft className="w-4 h-4" />}
                            >
                                Back
                            </Button>
                            <Button
                                variant="primary"
                                onClick={handleValidateCSV}
                                disabled={!canProceedFromMapping}
                                isLoading={isLoading}
                                rightIcon={<ChevronRight className="w-4 h-4" />}
                            >
                                Continue
                            </Button>
                        </div>
                    </motion.div>
                )}

                {/* Preview step */}
                {step === 'preview' && (
                    <motion.div
                        key="preview"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                    >
                        {jsonData ? (
                            <div className="space-y-4">
                                <div className="p-4 rounded-lg bg-accent-success/10 border border-accent-success/20">
                                    <p className="text-sm text-accent-success">
                                        ✓ Valid JSON file with {jsonData.cards.length} cards
                                    </p>
                                </div>
                                <PreviewTable
                                    data={jsonData.cards.map((c) => ({
                                        term: c.term,
                                        translation: c.translation,
                                        pronunciation: c.pronunciation || '',
                                        example: c.example || '',
                                    }))}
                                    errors={[]}
                                />
                            </div>
                        ) : (
                            <PreviewTable data={validRows} errors={validationErrors} />
                        )}

                        <div className="flex items-center justify-between mt-8">
                            <Button
                                variant="ghost"
                                onClick={() => setStep(fileType === 'json' ? 'upload' : 'mapping')}
                                leftIcon={<ChevronLeft className="w-4 h-4" />}
                            >
                                Back
                            </Button>
                            <Button
                                variant="primary"
                                onClick={() => setStep('details')}
                                disabled={!canProceedFromPreview}
                                rightIcon={<ChevronRight className="w-4 h-4" />}
                            >
                                Continue
                            </Button>
                        </div>
                    </motion.div>
                )}

                {/* Details step */}
                {step === 'details' && (
                    <motion.div
                        key="details"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                    >
                        <Input
                            label="Deck Name"
                            value={deckName}
                            onChange={(e) => setDeckName(e.target.value)}
                            placeholder="My Vocabulary Deck"
                        />

                        <Input
                            label="Description (optional)"
                            value={deckDescription}
                            onChange={(e) => setDeckDescription(e.target.value)}
                            placeholder="A collection of..."
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <Input
                                label="Language From"
                                value={languageFrom}
                                onChange={(e) => setLanguageFrom(e.target.value)}
                                placeholder="en"
                            />
                            <Input
                                label="Language To"
                                value={languageTo}
                                onChange={(e) => setLanguageTo(e.target.value)}
                                placeholder="de"
                            />
                        </div>

                        <div className="flex items-center justify-between pt-4">
                            <Button
                                variant="ghost"
                                onClick={() => setStep('preview')}
                                leftIcon={<ChevronLeft className="w-4 h-4" />}
                            >
                                Back
                            </Button>
                            <Button
                                variant="primary"
                                onClick={handleImport}
                                isLoading={isLoading}
                                leftIcon={<Download className="w-4 h-4" />}
                            >
                                Import Deck
                            </Button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
