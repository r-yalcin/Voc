'use client';

import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface CardProps extends HTMLMotionProps<'div'> {
    variant?: 'default' | 'glass' | 'gradient';
    hover?: boolean;
    glow?: boolean;
}

const Card = forwardRef<HTMLDivElement, CardProps>(
    ({ className, variant = 'default', hover = false, glow = false, children, ...props }, ref) => {
        const variantClasses = {
            default: 'card',
            glass: 'card card-glass',
            gradient: 'gradient-border',
        };

        return (
            <motion.div
                ref={ref}
                className={cn(
                    variantClasses[variant],
                    hover && 'transition-all duration-300 hover:-translate-y-1 hover:shadow-lg',
                    glow && 'glow-primary',
                    className
                )}
                {...props}
            >
                {children}
            </motion.div>
        );
    }
);

Card.displayName = 'Card';

// Card Header
interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
    title?: string;
    description?: string;
    action?: ReactNode;
}

function CardHeader({ className, title, description, action, children, ...props }: CardHeaderProps) {
    return (
        <div className={cn('flex items-start justify-between gap-4 mb-4', className)} {...props}>
            <div>
                {title && (
                    <h3 className="text-lg font-semibold text-text-primary">{title}</h3>
                )}
                {description && (
                    <p className="text-sm text-text-secondary mt-1">{description}</p>
                )}
                {children}
            </div>
            {action && <div className="flex-shrink-0">{action}</div>}
        </div>
    );
}

// Card Content
function CardContent({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
    return (
        <div className={cn('', className)} {...props}>
            {children}
        </div>
    );
}

// Card Footer
function CardFooter({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn(
                'flex items-center gap-3 mt-6 pt-4 border-t border-surface-border',
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
}

export { Card, CardHeader, CardContent, CardFooter };
