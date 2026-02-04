'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { BookOpen, Upload, Settings, Home } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
    { href: '/decks', label: 'Decks', icon: Home },
    { href: '/import', label: 'Import', icon: Upload },
    { href: '/settings', label: 'Settings', icon: Settings },
];

export function Header() {
    const pathname = usePathname();

    return (
        <header className="sticky top-0 z-sticky w-full border-b border-surface-border bg-bg-primary/80 backdrop-blur-lg">
            <div className="container-app">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link
                        href="/"
                        className="flex items-center gap-3 text-xl font-bold tracking-tight"
                    >
                        <BookOpen className="w-6 h-6 text-accent-primary" />
                        <span className="gradient-text">LUXICON</span>
                    </Link>

                    {/* Navigation */}
                    <nav className="flex items-center gap-1">
                        {NAV_ITEMS.map((item) => {
                            const isActive = pathname.startsWith(item.href);
                            const Icon = item.icon;

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        'relative flex items-center gap-2 px-4 py-2 rounded-lg',
                                        'text-sm font-medium transition-colors',
                                        isActive
                                            ? 'text-text-primary'
                                            : 'text-text-secondary hover:text-text-primary hover:bg-surface-glass'
                                    )}
                                >
                                    <Icon className="w-4 h-4" />
                                    <span className="hidden sm:inline">{item.label}</span>

                                    {isActive && (
                                        <motion.div
                                            layoutId="nav-indicator"
                                            className="absolute inset-0 bg-surface-glass rounded-lg -z-10"
                                            transition={{
                                                type: 'spring',
                                                stiffness: 500,
                                                damping: 30,
                                            }}
                                        />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>
                </div>
            </div>
        </header>
    );
}
