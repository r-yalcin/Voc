'use client';

import { cn } from '@/lib/utils';

interface SliderProps {
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    label?: string;
    showValue?: boolean;
    formatValue?: (value: number) => string;
    className?: string;
    disabled?: boolean;
}

export function Slider({
    value,
    onChange,
    min = 0,
    max = 100,
    step = 1,
    label,
    showValue = true,
    formatValue = (v) => String(v),
    className,
    disabled = false,
}: SliderProps) {
    const percentage = ((value - min) / (max - min)) * 100;

    return (
        <div className={cn('w-full', className)}>
            {(label || showValue) && (
                <div className="flex items-center justify-between mb-2">
                    {label && (
                        <span className="text-sm font-medium text-text-secondary">{label}</span>
                    )}
                    {showValue && (
                        <span className="text-sm text-text-muted tabular-nums">
                            {formatValue(value)}
                        </span>
                    )}
                </div>
            )}
            <div className="relative h-6 flex items-center">
                <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={value}
                    onChange={(e) => onChange(parseFloat(e.target.value))}
                    disabled={disabled}
                    className={cn(
                        'w-full h-2 rounded-full appearance-none cursor-pointer',
                        'bg-surface-glass',
                        '[&::-webkit-slider-thumb]:appearance-none',
                        '[&::-webkit-slider-thumb]:w-4',
                        '[&::-webkit-slider-thumb]:h-4',
                        '[&::-webkit-slider-thumb]:rounded-full',
                        '[&::-webkit-slider-thumb]:bg-accent-primary',
                        '[&::-webkit-slider-thumb]:shadow-md',
                        '[&::-webkit-slider-thumb]:cursor-pointer',
                        '[&::-webkit-slider-thumb]:transition-transform',
                        '[&::-webkit-slider-thumb]:hover:scale-110',
                        '[&::-moz-range-thumb]:w-4',
                        '[&::-moz-range-thumb]:h-4',
                        '[&::-moz-range-thumb]:rounded-full',
                        '[&::-moz-range-thumb]:bg-accent-primary',
                        '[&::-moz-range-thumb]:border-none',
                        '[&::-moz-range-thumb]:cursor-pointer',
                        disabled && 'opacity-50 cursor-not-allowed'
                    )}
                    style={{
                        background: `linear-gradient(to right, var(--color-accent-primary) 0%, var(--color-accent-primary) ${percentage}%, var(--color-surface-glass) ${percentage}%, var(--color-surface-glass) 100%)`,
                    }}
                />
            </div>
        </div>
    );
}
