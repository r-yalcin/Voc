'use client';

import { type ReactNode } from 'react';
import { TTSProvider } from '@/components/tts';
import { ToastContainer } from '@/components/ui';
import { IntroOverlay } from '@/components/intro';

interface ProvidersProps {
    children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
    return (
        <TTSProvider>
            <IntroOverlay />
            {children}
            <ToastContainer />
        </TTSProvider>
    );
}
