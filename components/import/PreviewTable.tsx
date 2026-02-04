'use client';

import { useState } from 'react';
import { AlertTriangle, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ImportValidationError } from '@/types';

interface PreviewTableProps {
    data: Record<string, string>[];
    errors: ImportValidationError[];
    maxRows?: number;
}

export function PreviewTable({
    data,
    errors,
    maxRows = 10,
}: PreviewTableProps) {
    const [showAll, setShowAll] = useState(false);

    if (data.length === 0) {
        return (
            <div className="text-center py-8 text-text-muted">
                No data to preview
            </div>
        );
    }

    const headers = Object.keys(data[0]);
    const displayData = showAll ? data : data.slice(0, maxRows);
    const hasMore = data.length > maxRows;

    // Get error rows
    const errorRows = new Set(errors.map((e) => e.row));

    return (
        <div className="space-y-4">
            {/* Stats */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <span className="text-sm text-text-secondary">
                        {data.length} rows total
                    </span>
                    {errors.length > 0 && (
                        <span className="flex items-center gap-1 text-sm text-accent-error">
                            <AlertTriangle className="w-4 h-4" />
                            {errors.length} errors
                        </span>
                    )}
                </div>
                {hasMore && (
                    <button
                        onClick={() => setShowAll(!showAll)}
                        className="text-sm text-accent-primary hover:underline"
                    >
                        {showAll ? 'Show less' : `Show all ${data.length} rows`}
                    </button>
                )}
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-lg border border-surface-border">
                <table className="w-full text-sm">
                    <thead className="bg-bg-tertiary">
                        <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">
                                #
                            </th>
                            {headers.map((header) => (
                                <th
                                    key={header}
                                    className="px-4 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider"
                                >
                                    {header}
                                </th>
                            ))}
                            <th className="px-4 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">
                                Status
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-border">
                        {displayData.map((row, index) => {
                            const rowNumber = index + 2; // +2 for header and 0-indexing
                            const hasError = errorRows.has(rowNumber);
                            const rowErrors = errors.filter((e) => e.row === rowNumber);

                            return (
                                <tr
                                    key={index}
                                    className={cn(
                                        'hover:bg-surface-glass',
                                        hasError && 'bg-accent-error/5'
                                    )}
                                >
                                    <td className="px-4 py-3 text-text-muted tabular-nums">
                                        {rowNumber}
                                    </td>
                                    {headers.map((header) => (
                                        <td
                                            key={header}
                                            className="px-4 py-3 text-text-primary max-w-[200px] truncate"
                                            title={row[header]}
                                        >
                                            {row[header] || (
                                                <span className="text-text-muted italic">empty</span>
                                            )}
                                        </td>
                                    ))}
                                    <td className="px-4 py-3">
                                        {hasError ? (
                                            <div className="flex items-center gap-2">
                                                <X className="w-4 h-4 text-accent-error" />
                                                <span
                                                    className="text-xs text-accent-error"
                                                    title={rowErrors.map((e) => `${e.column}: ${e.message}`).join(', ')}
                                                >
                                                    {rowErrors.length} error{rowErrors.length > 1 ? 's' : ''}
                                                </span>
                                            </div>
                                        ) : (
                                            <Check className="w-4 h-4 text-accent-success" />
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Error details */}
            {errors.length > 0 && (
                <div className="p-4 rounded-lg bg-accent-error/10 border border-accent-error/20">
                    <h4 className="font-medium text-accent-error mb-2">
                        Validation Errors
                    </h4>
                    <ul className="space-y-1 text-sm text-text-secondary">
                        {errors.slice(0, 5).map((error, i) => (
                            <li key={i}>
                                Row {error.row}, {error.column}: {error.message}
                            </li>
                        ))}
                        {errors.length > 5 && (
                            <li className="text-text-muted">
                                ...and {errors.length - 5} more errors
                            </li>
                        )}
                    </ul>
                </div>
            )}
        </div>
    );
}
