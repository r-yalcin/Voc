'use client';

import { motion } from 'framer-motion';
import { Settings, Volume2, Palette, Zap } from 'lucide-react';
import { Card, CardHeader, CardContent } from '@/components/ui';
import { VoicePicker } from '@/components/tts';
import { useSettingsStore } from '@/stores';

export default function SettingsPage() {
    const { reducedMotion, lowGpuMode, updateSettings } = useSettingsStore();

    return (
        <div className="container-app max-w-2xl">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <h1 className="text-heading-2 font-bold text-text-primary mb-2">
                    Settings
                </h1>
                <p className="text-text-secondary">
                    Customize your learning experience.
                </p>
            </motion.div>

            <div className="space-y-6">
                {/* Voice Settings */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <Card>
                        <CardHeader
                            title="Voice Settings"
                            description="Configure text-to-speech options"
                            action={<Volume2 className="w-5 h-5 text-text-muted" />}
                        />
                        <CardContent>
                            <VoicePicker />
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Accessibility */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <Card>
                        <CardHeader
                            title="Accessibility"
                            description="Adjust motion and visual preferences"
                            action={<Palette className="w-5 h-5 text-text-muted" />}
                        />
                        <CardContent className="space-y-4">
                            <label className="flex items-center justify-between cursor-pointer">
                                <div>
                                    <p className="font-medium text-text-primary">Reduced Motion</p>
                                    <p className="text-sm text-text-muted">
                                        Minimize animations throughout the app
                                    </p>
                                </div>
                                <button
                                    role="switch"
                                    aria-checked={reducedMotion}
                                    onClick={() => updateSettings({ reducedMotion: !reducedMotion })}
                                    className={`
                    relative w-12 h-7 rounded-full transition-colors
                    ${reducedMotion ? 'bg-accent-primary' : 'bg-surface-glass'}
                  `}
                                >
                                    <span
                                        className={`
                      absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform
                      ${reducedMotion ? 'translate-x-5' : 'translate-x-0'}
                    `}
                                    />
                                </button>
                            </label>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Performance */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <Card>
                        <CardHeader
                            title="Performance"
                            description="Optimize for your device"
                            action={<Zap className="w-5 h-5 text-text-muted" />}
                        />
                        <CardContent className="space-y-4">
                            <label className="flex items-center justify-between cursor-pointer">
                                <div>
                                    <p className="font-medium text-text-primary">Low GPU Mode</p>
                                    <p className="text-sm text-text-muted">
                                        Use simplified effects for better performance
                                    </p>
                                </div>
                                <button
                                    role="switch"
                                    aria-checked={lowGpuMode}
                                    onClick={() => updateSettings({ lowGpuMode: !lowGpuMode })}
                                    className={`
                    relative w-12 h-7 rounded-full transition-colors
                    ${lowGpuMode ? 'bg-accent-primary' : 'bg-surface-glass'}
                  `}
                                >
                                    <span
                                        className={`
                      absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform
                      ${lowGpuMode ? 'translate-x-5' : 'translate-x-0'}
                    `}
                                    />
                                </button>
                            </label>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* About */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                >
                    <Card>
                        <CardHeader
                            title="About LUXICON"
                            action={<Settings className="w-5 h-5 text-text-muted" />}
                        />
                        <CardContent>
                            <p className="text-text-secondary mb-4">
                                <span className="gradient-text font-semibold">LUXICON</span> is a premium vocabulary learning platform
                                designed to help you master new words through cinematic, immersive experiences.
                            </p>
                            <p className="text-sm text-text-muted">
                                Version 1.0.0 — A{' '}
                                <a
                                    href="https://ray-group.eu"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-accent-primary hover:underline"
                                >
                                    RAY Group
                                </a>
                                {' '}project.
                            </p>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </div>
    );
}
