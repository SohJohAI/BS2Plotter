'use client';

import { useState, useRef, useEffect } from 'react';
import { BeatCard as BeatCardType, BEAT_DEFINITIONS } from '@/types';
import { useProjectStore } from '@/store/projectStore';

interface BeatCardProps {
    beat: BeatCardType;
}

const actColors = {
    1: {
        border: 'border-blue-500',
        doubleBorder: 'ring-2 ring-blue-400 ring-offset-2 ring-offset-zinc-900',
        bg: 'bg-blue-500/10',
        hover: 'hover:border-blue-400',
        badge: 'bg-blue-500',
        icon: '🔵',
    },
    2: {
        border: 'border-orange-500',
        doubleBorder: 'ring-2 ring-orange-400 ring-offset-2 ring-offset-zinc-900',
        bg: 'bg-orange-500/10',
        hover: 'hover:border-orange-400',
        badge: 'bg-orange-500',
        icon: '🟠',
    },
    3: {
        border: 'border-green-500',
        doubleBorder: 'ring-2 ring-green-400 ring-offset-2 ring-offset-zinc-900',
        bg: 'bg-green-500/10',
        hover: 'hover:border-green-400',
        badge: 'bg-green-500',
        icon: '🟢',
    },
};

export function BeatCard({ beat }: BeatCardProps) {
    const { updateBeatCard, zoomIn } = useProjectStore();
    const [isEditingContent, setIsEditingContent] = useState(false);
    const [localContent, setLocalContent] = useState(beat.content);
    const [localTitle, setLocalTitle] = useState(beat.title);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const colors = actColors[beat.act];
    const beatDef = BEAT_DEFINITIONS.find(d => d.type === beat.type);
    const hasChildren = beat.children && beat.children.length > 0;

    // Sync local state with props
    useEffect(() => {
        setLocalContent(beat.content);
    }, [beat.content]);

    useEffect(() => {
        setLocalTitle(beat.title);
    }, [beat.title]);

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    }, [localContent, isEditingContent]);

    // Debounced save for content
    const handleContentChange = (value: string) => {
        setLocalContent(value);
        debouncedSave({ content: value });
    };

    // Debounced save for title
    const handleTitleChange = (value: string) => {
        setLocalTitle(value);
        debouncedSave({ title: value });
    };

    const debouncedSave = (updates: Partial<BeatCardType>) => {
        if (saveTimeoutRef.current) {
            clearTimeout(saveTimeoutRef.current);
        }
        saveTimeoutRef.current = setTimeout(() => {
            updateBeatCard(beat.id, updates);
        }, 500);
    };

    // Cleanup timeout
    useEffect(() => {
        return () => {
            if (saveTimeoutRef.current) {
                clearTimeout(saveTimeoutRef.current);
            }
        };
    }, []);

    const handleDive = () => {
        zoomIn(beat.id, localTitle || beat.type);
    };

    return (
        <div
            className={`
        beat-card
        rounded-xl border-2 ${colors.border} ${colors.bg} ${colors.hover}
        ${hasChildren ? colors.doubleBorder : ''}
        p-4 transition-all relative
      `}
        >
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                    <span className={`${colors.badge} text-white text-xs font-bold px-2 py-0.5 rounded`}>
                        Act {beat.act}
                    </span>
                    <span className="text-xs text-zinc-500">#{beat.order + 1}</span>
                </div>

                <button
                    onClick={handleDive}
                    className={`text-xs px-3 py-1 ${hasChildren ? 'bg-purple-600 hover:bg-purple-500' : 'bg-zinc-800 hover:bg-zinc-700'} text-white rounded-full transition-colors flex items-center gap-1`}
                    title={hasChildren ? '子階層を表示' : '新しい子階層を作成して展開'}
                >
                    <span>{hasChildren ? '📂' : '➕'}</span>
                    <span>Dive</span>
                </button>
            </div>

            {/* Beat Type Label */}
            <div className="text-sm font-medium text-zinc-400 mb-1">{beat.type}</div>

            {/* Editable Title */}
            <input
                type="text"
                value={localTitle}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="カードタイトルを入力..."
                className="w-full bg-transparent text-lg font-bold text-white border-none outline-none focus:ring-2 focus:ring-zinc-500 rounded px-1 py-0.5 mb-1 placeholder:text-zinc-600"
            />

            {/* Description */}
            {beatDef && (
                <p className="text-xs text-zinc-500 mb-3">{beatDef.description}</p>
            )}

            {/* Content Editor */}
            <div
                className="relative"
                onClick={() => setIsEditingContent(true)}
            >
                {!isEditingContent && !localContent && (
                    <div className="text-zinc-600 italic py-2 cursor-text">
                        クリックして内容を入力...
                    </div>
                )}

                <textarea
                    ref={textareaRef}
                    value={localContent}
                    onChange={(e) => handleContentChange(e.target.value)}
                    onFocus={() => setIsEditingContent(true)}
                    onBlur={() => setIsEditingContent(false)}
                    placeholder="このビートの内容を入力..."
                    className={`
            w-full bg-zinc-900/50 rounded-lg p-3 text-white resize-none
            border border-zinc-700 focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500
            outline-none transition-all min-h-[80px]
            ${!isEditingContent && !localContent ? 'hidden' : ''}
          `}
                    rows={3}
                />
            </div>

            {/* Children indicator */}
            {hasChildren && (
                <div className="absolute bottom-2 right-2 flex items-center gap-1 text-xs text-zinc-500">
                    <span className="text-base">📁</span>
                    <span>{beat.children!.length}</span>
                </div>
            )}
        </div>
    );
}
