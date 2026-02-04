'use client';

import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    type ReactNode,
} from 'react';
import { useSettingsStore } from '@/stores';

interface TTSContextValue {
    // State
    isSupported: boolean;
    isSpeaking: boolean;
    voices: SpeechSynthesisVoice[];
    selectedVoice: SpeechSynthesisVoice | null;

    // Actions
    speak: (text: string) => void;
    spell: (text: string) => void;
    stop: () => void;
    pause: () => void;
    resume: () => void;
    setVoice: (voiceName: string) => void;

    // Current state
    currentText: string;
    currentLetterIndex: number;
}

const TTSContext = createContext<TTSContextValue | null>(null);

export function TTSProvider({ children }: { children: ReactNode }) {
    const { tts, updateTTS } = useSettingsStore();
    const [isSupported, setIsSupported] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
    const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
    const [currentText, setCurrentText] = useState('');
    const [currentLetterIndex, setCurrentLetterIndex] = useState(-1);

    // Initialize speech synthesis
    useEffect(() => {
        if (typeof window === 'undefined') return;

        const supported = 'speechSynthesis' in window;
        setIsSupported(supported);

        if (!supported) {
            console.warn('[TTS] Speech synthesis not supported');
            return;
        }

        // Load voices
        const loadVoices = () => {
            const availableVoices = window.speechSynthesis.getVoices();
            setVoices(availableVoices);

            // Set selected voice from settings or default
            if (tts.voice) {
                const savedVoice = availableVoices.find((v) => v.name === tts.voice);
                if (savedVoice) {
                    setSelectedVoice(savedVoice);
                }
            } else if (availableVoices.length > 0) {
                // Try to find a good default voice
                const defaultVoice =
                    availableVoices.find((v) => v.lang.startsWith('en') && v.default) ||
                    availableVoices.find((v) => v.lang.startsWith('en')) ||
                    availableVoices[0];
                setSelectedVoice(defaultVoice);
            }
        };

        loadVoices();

        // Chrome loads voices async
        if (window.speechSynthesis.onvoiceschanged !== undefined) {
            window.speechSynthesis.onvoiceschanged = loadVoices;
        }

        return () => {
            window.speechSynthesis.cancel();
        };
    }, [tts.voice]);

    // Speak text
    const speak = useCallback(
        (text: string) => {
            if (!isSupported || !text) return;

            // Cancel any ongoing speech
            window.speechSynthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(text);

            if (selectedVoice) {
                utterance.voice = selectedVoice;
            }

            utterance.rate = tts.rate;
            utterance.pitch = tts.pitch;
            utterance.volume = tts.volume;

            utterance.onstart = () => {
                setIsSpeaking(true);
                setCurrentText(text);
            };

            utterance.onend = () => {
                setIsSpeaking(false);
                setCurrentText('');
                setCurrentLetterIndex(-1);
            };

            utterance.onerror = (event) => {
                console.error('[TTS] Speech error:', event.error);
                setIsSpeaking(false);
            };

            window.speechSynthesis.speak(utterance);
        },
        [isSupported, selectedVoice, tts.rate, tts.pitch, tts.volume]
    );

    // Spell text letter by letter
    const spell = useCallback(
        (text: string) => {
            if (!isSupported || !text) return;

            // Cancel any ongoing speech
            window.speechSynthesis.cancel();

            const letters = text.split('');
            let index = 0;

            setCurrentText(text);
            setIsSpeaking(true);

            const speakNextLetter = () => {
                if (index >= letters.length) {
                    setIsSpeaking(false);
                    setCurrentLetterIndex(-1);
                    return;
                }

                const letter = letters[index];
                setCurrentLetterIndex(index);

                // Skip spaces silently
                if (letter === ' ') {
                    index++;
                    setTimeout(speakNextLetter, 300);
                    return;
                }

                const utterance = new SpeechSynthesisUtterance(letter);

                if (selectedVoice) {
                    utterance.voice = selectedVoice;
                }

                // Slightly slower for spelling
                utterance.rate = tts.rate * 0.8;
                utterance.pitch = tts.pitch;
                utterance.volume = tts.volume;

                utterance.onend = () => {
                    index++;
                    setTimeout(speakNextLetter, 200);
                };

                utterance.onerror = () => {
                    setIsSpeaking(false);
                    setCurrentLetterIndex(-1);
                };

                window.speechSynthesis.speak(utterance);
            };

            speakNextLetter();
        },
        [isSupported, selectedVoice, tts.rate, tts.pitch, tts.volume]
    );

    // Stop speech
    const stop = useCallback(() => {
        if (!isSupported) return;
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
        setCurrentText('');
        setCurrentLetterIndex(-1);
    }, [isSupported]);

    // Pause speech
    const pause = useCallback(() => {
        if (!isSupported) return;
        window.speechSynthesis.pause();
    }, [isSupported]);

    // Resume speech
    const resume = useCallback(() => {
        if (!isSupported) return;
        window.speechSynthesis.resume();
    }, [isSupported]);

    // Set voice
    const setVoice = useCallback(
        (voiceName: string) => {
            const voice = voices.find((v) => v.name === voiceName);
            if (voice) {
                setSelectedVoice(voice);
                updateTTS({ voice: voiceName });
            }
        },
        [voices, updateTTS]
    );

    const value: TTSContextValue = {
        isSupported,
        isSpeaking,
        voices,
        selectedVoice,
        speak,
        spell,
        stop,
        pause,
        resume,
        setVoice,
        currentText,
        currentLetterIndex,
    };

    return <TTSContext.Provider value={value}>{children}</TTSContext.Provider>;
}

export function useTTS() {
    const context = useContext(TTSContext);
    if (!context) {
        throw new Error('useTTS must be used within a TTSProvider');
    }
    return context;
}
