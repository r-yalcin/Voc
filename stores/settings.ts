import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppSettings, TTSSettings } from '@/types';

const DEFAULT_TTS_SETTINGS: TTSSettings = {
    voice: null,
    rate: 1,
    pitch: 1,
    volume: 1,
};

const DEFAULT_SETTINGS: AppSettings = {
    theme: 'dark',
    reducedMotion: false,
    lowGpuMode: false,
    soundEnabled: false,
    tts: DEFAULT_TTS_SETTINGS,
    defaultLanguageFrom: 'en',
    defaultLanguageTo: 'de',
};

interface SettingsStore extends AppSettings {
    updateSettings: (settings: Partial<AppSettings>) => void;
    updateTTS: (tts: Partial<TTSSettings>) => void;
    resetSettings: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
    persist(
        (set) => ({
            ...DEFAULT_SETTINGS,

            updateSettings: (settings) =>
                set((state) => ({ ...state, ...settings })),

            updateTTS: (tts) =>
                set((state) => ({
                    ...state,
                    tts: { ...state.tts, ...tts },
                })),

            resetSettings: () => set(DEFAULT_SETTINGS),
        }),
        {
            name: 'luxicon-settings',
        }
    )
);
