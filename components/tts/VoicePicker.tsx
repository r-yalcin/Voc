'use client';

import { useMemo } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Select, Slider, Button } from '@/components/ui';
import { useTTS } from './TTSProvider';
import { useSettingsStore } from '@/stores';

export function VoicePicker() {
    const { voices, selectedVoice, setVoice, isSupported, isSpeaking, speak, stop } = useTTS();
    const { tts, updateTTS } = useSettingsStore();

    // Group voices by language
    const voiceOptions = useMemo(() => {
        return voices.map((voice) => ({
            value: voice.name,
            label: `${voice.name} (${voice.lang})`,
        }));
    }, [voices]);

    if (!isSupported) {
        return (
            <div className="p-4 rounded-lg bg-accent-warning/10 border border-accent-warning/20">
                <p className="text-sm text-accent-warning">
                    Text-to-speech is not supported in your browser.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Voice selection */}
            <Select
                label="Voice"
                value={selectedVoice?.name || ''}
                onChange={(e) => setVoice(e.target.value)}
                options={voiceOptions}
                placeholder="Select a voice"
            />

            {/* Speed slider */}
            <Slider
                label="Speed"
                value={tts.rate}
                onChange={(value) => updateTTS({ rate: value })}
                min={0.5}
                max={2}
                step={0.1}
                formatValue={(v) => `${v.toFixed(1)}x`}
            />

            {/* Pitch slider */}
            <Slider
                label="Pitch"
                value={tts.pitch}
                onChange={(value) => updateTTS({ pitch: value })}
                min={0.5}
                max={2}
                step={0.1}
                formatValue={(v) => v.toFixed(1)}
            />

            {/* Volume slider */}
            <Slider
                label="Volume"
                value={tts.volume}
                onChange={(value) => updateTTS({ volume: value })}
                min={0}
                max={1}
                step={0.1}
                formatValue={(v) => `${Math.round(v * 100)}%`}
            />

            {/* Test button */}
            <div className="flex items-center gap-3">
                <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => speak('Hello! This is a test of the voice settings.')}
                    disabled={isSpeaking}
                    leftIcon={<Volume2 className="w-4 h-4" />}
                >
                    Test Voice
                </Button>
                {isSpeaking && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={stop}
                        leftIcon={<VolumeX className="w-4 h-4" />}
                    >
                        Stop
                    </Button>
                )}
            </div>
        </div>
    );
}
