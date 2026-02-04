'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { Plus, BookOpen, Languages, Calendar, MoreVertical, Trash2, Download } from 'lucide-react';
import { Button, Card, Modal, ModalFooter, Input, useToast } from '@/components/ui';
import { getAllDecks, deleteDeck, getCardsByDeck } from '@/lib/db';
import { exportDeckToJSON, exportDeckToCSV } from '@/lib/import';
import { formatRelativeTime, cn } from '@/lib/utils';
import type { Deck } from '@/types';

export default function DecksPage() {
    const [decks, setDecks] = useState<Deck[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [deleteModal, setDeleteModal] = useState<Deck | null>(null);
    const [exportMenu, setExportMenu] = useState<string | null>(null);
    const toast = useToast();

    // Load decks
    useEffect(() => {
        loadDecks();
    }, []);

    async function loadDecks() {
        try {
            const data = await getAllDecks();
            setDecks(data);
        } catch (error) {
            console.error('Failed to load decks:', error);
            toast.error('Failed to load decks');
        } finally {
            setIsLoading(false);
        }
    }

    // Delete deck
    async function handleDelete() {
        if (!deleteModal) return;

        try {
            await deleteDeck(deleteModal.id);
            setDecks((prev) => prev.filter((d) => d.id !== deleteModal.id));
            toast.success('Deck deleted');
        } catch (error) {
            console.error('Failed to delete deck:', error);
            toast.error('Failed to delete deck');
        } finally {
            setDeleteModal(null);
        }
    }

    // Export deck
    async function handleExport(deckId: string, format: 'json' | 'csv') {
        try {
            const deck = decks.find((d) => d.id === deckId);
            if (!deck) return;

            const cards = await getCardsByDeck(deckId);

            if (format === 'json') {
                exportDeckToJSON(deck, cards);
            } else {
                exportDeckToCSV(deck.name, cards);
            }

            toast.success(`Exported as ${format.toUpperCase()}`);
        } catch (error) {
            console.error('Failed to export deck:', error);
            toast.error('Failed to export deck');
        } finally {
            setExportMenu(null);
        }
    }

    return (
        <div className="container-app">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-heading-2 font-bold text-text-primary">
                        Your Decks
                    </h1>
                    <p className="text-text-secondary mt-1">
                        {decks.length} deck{decks.length !== 1 ? 's' : ''} total
                    </p>
                </div>
                <Link href="/import">
                    <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />}>
                        Import Deck
                    </Button>
                </Link>
            </div>

            {/* Loading */}
            {isLoading && (
                <div className="flex items-center justify-center py-20">
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-8 h-8 border-2 border-accent-primary border-t-transparent rounded-full"
                    />
                </div>
            )}

            {/* Empty state */}
            {!isLoading && decks.length === 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center py-20"
                >
                    <BookOpen className="w-16 h-16 text-text-muted mx-auto mb-4" />
                    <h2 className="text-xl font-semibold text-text-primary mb-2">
                        No decks yet
                    </h2>
                    <p className="text-text-secondary mb-6">
                        Import your first vocabulary deck to get started.
                    </p>
                    <Link href="/import">
                        <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />}>
                            Import Your First Deck
                        </Button>
                    </Link>
                </motion.div>
            )}

            {/* Deck grid */}
            {!isLoading && decks.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence mode="popLayout">
                        {decks.map((deck, index) => (
                            <motion.div
                                key={deck.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ delay: index * 0.05 }}
                            >
                                <Card hover className="relative group h-full">
                                    {/* Actions */}
                                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <div className="relative">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                iconOnly
                                                onClick={() => setExportMenu(exportMenu === deck.id ? null : deck.id)}
                                            >
                                                <MoreVertical className="w-4 h-4" />
                                            </Button>

                                            {/* Dropdown */}
                                            <AnimatePresence>
                                                {exportMenu === deck.id && (
                                                    <motion.div
                                                        initial={{ opacity: 0, scale: 0.95 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        exit={{ opacity: 0, scale: 0.95 }}
                                                        className="absolute right-0 top-full mt-1 w-40 py-1 bg-bg-elevated border border-surface-border rounded-lg shadow-lg z-dropdown"
                                                    >
                                                        <button
                                                            onClick={() => handleExport(deck.id, 'json')}
                                                            className="w-full px-3 py-2 text-sm text-left text-text-secondary hover:bg-surface-glass hover:text-text-primary flex items-center gap-2"
                                                        >
                                                            <Download className="w-4 h-4" />
                                                            Export JSON
                                                        </button>
                                                        <button
                                                            onClick={() => handleExport(deck.id, 'csv')}
                                                            className="w-full px-3 py-2 text-sm text-left text-text-secondary hover:bg-surface-glass hover:text-text-primary flex items-center gap-2"
                                                        >
                                                            <Download className="w-4 h-4" />
                                                            Export CSV
                                                        </button>
                                                        <hr className="my-1 border-surface-border" />
                                                        <button
                                                            onClick={() => {
                                                                setExportMenu(null);
                                                                setDeleteModal(deck);
                                                            }}
                                                            className="w-full px-3 py-2 text-sm text-left text-accent-error hover:bg-accent-error/10 flex items-center gap-2"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                            Delete
                                                        </button>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    </div>

                                    <Link href={`/decks/${deck.id}`} className="block">
                                        {/* Content */}
                                        <h3 className="text-xl font-semibold text-text-primary mb-2 pr-8">
                                            {deck.name}
                                        </h3>

                                        {deck.description && (
                                            <p className="text-sm text-text-secondary mb-4 line-clamp-2">
                                                {deck.description}
                                            </p>
                                        )}

                                        {/* Meta */}
                                        <div className="flex flex-wrap items-center gap-4 text-sm text-text-muted">
                                            <span className="flex items-center gap-1">
                                                <BookOpen className="w-4 h-4" />
                                                {deck.cardCount} cards
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Languages className="w-4 h-4" />
                                                {deck.languageFrom} → {deck.languageTo}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Calendar className="w-4 h-4" />
                                                {formatRelativeTime(deck.updatedAt)}
                                            </span>
                                        </div>
                                    </Link>
                                </Card>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}

            {/* Delete Modal */}
            <Modal
                isOpen={!!deleteModal}
                onClose={() => setDeleteModal(null)}
                title="Delete Deck"
                description={`Are you sure you want to delete "${deleteModal?.name}"? This will also delete all ${deleteModal?.cardCount} cards in this deck.`}
                size="sm"
            >
                <ModalFooter>
                    <Button variant="ghost" onClick={() => setDeleteModal(null)}>
                        Cancel
                    </Button>
                    <Button variant="danger" onClick={handleDelete}>
                        Delete Deck
                    </Button>
                </ModalFooter>
            </Modal>
        </div>
    );
}
