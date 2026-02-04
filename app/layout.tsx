import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
    title: 'LUXICON — Write it. Hear it. Own it.',
    description:
        'Premium vocabulary learning platform with cinematic design. Import your vocabulary, learn through multiple modes, and master words with spaced repetition.',
    keywords: [
        'vocabulary',
        'learning',
        'language',
        'flashcards',
        'spaced repetition',
        'text to speech',
    ],
    authors: [{ name: 'RAY Group', url: 'https://ray-group.eu' }],
    openGraph: {
        title: 'LUXICON — Write it. Hear it. Own it.',
        description: 'Premium vocabulary learning platform',
        type: 'website',
    },
};

export const viewport: Viewport = {
    themeColor: '#09090b',
    colorScheme: 'dark',
    width: 'device-width',
    initialScale: 1,
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className="dark">
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link
                    rel="preconnect"
                    href="https://fonts.gstatic.com"
                    crossOrigin="anonymous"
                />
                <link
                    href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
                    rel="stylesheet"
                />
            </head>
            <body className="min-h-screen bg-bg-primary text-text-primary antialiased">
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}
