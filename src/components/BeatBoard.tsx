'use client';

import { useProjectStore } from '@/store/projectStore';
import { BeatCard } from './BeatCard';

export function BeatBoard() {
    const { getCurrentBeats, currentPath } = useProjectStore();
    const beats = getCurrentBeats();

    if (beats.length === 0) {
        return (
            <div className="flex items-center justify-center h-64 text-zinc-500">
                <p>ビートがありません</p>
            </div>
        );
    }

    // Group beats by act
    const actGroups = [
        { act: 1, title: '第一幕 - セットアップ', beats: beats.filter(b => b.act === 1) },
        { act: 2, title: '第二幕 - 葛藤', beats: beats.filter(b => b.act === 2) },
        { act: 3, title: '第三幕 - 解決', beats: beats.filter(b => b.act === 3) },
    ];

    return (
        <div className="max-w-4xl mx-auto px-4 py-6 space-y-8">
            {/* Level Indicator */}
            {currentPath.length > 0 && (
                <div className="text-center mb-6">
                    <span className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-800 rounded-full text-sm">
                        <span className="text-zinc-400">階層:</span>
                        <span className="font-semibold text-white">
                            {currentPath.length === 1 ? 'チャプター' : currentPath.length === 2 ? 'シーン' : `レベル ${currentPath.length}`}
                        </span>
                    </span>
                </div>
            )}

            {actGroups.map(group => (
                <section key={group.act}>
                    {/* Act Section Header */}
                    <div className="flex items-center gap-3 mb-4">
                        <h2 className={`text-lg font-bold ${group.act === 1 ? 'text-blue-400' :
                                group.act === 2 ? 'text-orange-400' : 'text-green-400'
                            }`}>
                            {group.title}
                        </h2>
                        <div className="flex-1 h-px bg-zinc-800" />
                        <span className="text-sm text-zinc-500">
                            {group.beats.length}ビート
                        </span>
                    </div>

                    {/* Beat Cards */}
                    <div className="space-y-4">
                        {group.beats
                            .sort((a, b) => a.order - b.order)
                            .map(beat => (
                                <BeatCard key={beat.id} beat={beat} />
                            ))}
                    </div>
                </section>
            ))}
        </div>
    );
}
