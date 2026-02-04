'use client';

import { Select } from '@/components/ui';
import type { ImportColumn, ColumnMapping } from '@/types';

interface ColumnMapperProps {
    columns: ImportColumn[];
    mapping: ColumnMapping;
    onChange: (mapping: ColumnMapping) => void;
}

const FIELD_OPTIONS: Array<{ key: keyof ColumnMapping; label: string; required: boolean }> = [
    { key: 'term', label: 'Term (Word)', required: true },
    { key: 'translation', label: 'Translation', required: true },
    { key: 'pronunciation', label: 'Pronunciation', required: false },
    { key: 'example', label: 'Example Sentence', required: false },
    { key: 'notes', label: 'Notes', required: false },
    { key: 'tags', label: 'Tags', required: false },
];

export function ColumnMapper({ columns, mapping, onChange }: ColumnMapperProps) {
    // Get column options
    const columnOptions = [
        { value: '-1', label: '— Not mapped —' },
        ...columns.map((col) => ({
            value: String(col.index),
            label: `${col.header || `Column ${col.index + 1}`}`,
        })),
    ];

    // Handle mapping change
    const handleChange = (field: keyof ColumnMapping, value: string) => {
        const newMapping = { ...mapping };
        newMapping[field] = value === '-1' ? null : parseInt(value, 10);
        onChange(newMapping);
    };

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-semibold text-text-primary mb-2">
                    Map Your Columns
                </h3>
                <p className="text-sm text-text-secondary">
                    Tell us which columns in your file correspond to each field.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {FIELD_OPTIONS.map(({ key, label, required }) => {
                    const currentValue = mapping[key];
                    const selectedColumn = currentValue !== null ? columns[currentValue] : null;

                    return (
                        <div key={key} className="space-y-2">
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-medium text-text-secondary">
                                    {label}
                                </span>
                                {required && (
                                    <span className="text-xs text-accent-error">Required</span>
                                )}
                            </div>

                            <Select
                                value={currentValue !== null ? String(currentValue) : '-1'}
                                onChange={(e) => handleChange(key, e.target.value)}
                                options={columnOptions}
                            />

                            {/* Sample preview */}
                            {selectedColumn && selectedColumn.sample[0] && (
                                <p className="text-xs text-text-muted truncate">
                                    Sample: "{selectedColumn.sample[0]}"
                                </p>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Validation message */}
            {(mapping.term === null || mapping.translation === null) && (
                <div className="p-3 rounded-lg bg-accent-warning/10 border border-accent-warning/20">
                    <p className="text-sm text-accent-warning">
                        Please map at least the Term and Translation columns to continue.
                    </p>
                </div>
            )}
        </div>
    );
}
