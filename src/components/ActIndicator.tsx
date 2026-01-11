'use client';

import { useEffect, useState, useCallback } from 'react';
import { useProjectStore } from '@/store/projectStore';
import { Act } from '@/types';

interface ActRatio {
    act: Act;
    ratio: number;
    label: string;
    color: string;
    bgColor: string;
}

export function ActIndicator() {
    const { getCurrentBeats } = useProjectStore();
    const beats = getCurrentBeats();

    const [actRatios, setActRatios] = useState<ActRatio[]>([
        { act: 1, ratio: 25, label: '第一幕', color: '#3B82F6', bgColor: 'bg-blue-500' },
        { act: 2, ratio: 50, label: '第二幕', color: '#F97316', bgColor: 'bg-orange-500' },
        { act: 3, ratio: 25, label: '第三幕', color: '#22C55E', bgColor: 'bg-green-500' },
    ]);

    // Calculate ratios based on content length
    const calculateRatios = useCallback(() => {
        if (beats.length === 0) {
            return [
                { act: 1 as Act, ratio: 25, label: '第一幕', color: '#3B82F6', bgColor: 'bg-blue-500' },
                { act: 2 as Act, ratio: 50, label: '第二幕', color: '#F97316', bgColor: 'bg-orange-500' },
                { act: 3 as Act, ratio: 25, label: '第三幕', color: '#22C55E', bgColor: 'bg-green-500' },
            ];
        }

        // Calculate content weight for each act
        const actWeights: Record<Act, number> = { 1: 0, 2: 0, 3: 0 };

        beats.forEach(beat => {
            // Base weight + content length
            const weight = 100 + (beat.content?.length || 0);
            actWeights[beat.act] += weight;
        });

        const totalWeight = actWeights[1] + actWeights[2] + actWeights[3];

        // Ensure minimum visibility (10% each)
        const minRatio = 10;
        let ratios = {
            1: Math.max(minRatio, (actWeights[1] / totalWeight) * 100),
            2: Math.max(minRatio, (actWeights[2] / totalWeight) * 100),
            3: Math.max(minRatio, (actWeights[3] / totalWeight) * 100),
        };

        // Normalize to 100%
        const sum = ratios[1] + ratios[2] + ratios[3];
        ratios = {
            1: (ratios[1] / sum) * 100,
            2: (ratios[2] / sum) * 100,
            3: (ratios[3] / sum) * 100,
        };

        return [
            { act: 1 as Act, ratio: ratios[1], label: '第一幕', color: '#3B82F6', bgColor: 'bg-blue-500' },
            { act: 2 as Act, ratio: ratios[2], label: '第二幕', color: '#F97316', bgColor: 'bg-orange-500' },
            { act: 3 as Act, ratio: ratios[3], label: '第三幕', color: '#22C55E', bgColor: 'bg-green-500' },
        ];
    }, [beats]);

    useEffect(() => {
        setActRatios(calculateRatios());
    }, [calculateRatios]);

    return (
        <div className="sticky top-[73px] z-40 bg-zinc-900/95 backdrop-blur px-4 py-3 border-b border-zinc-800">
            <div className="max-w-7xl mx-auto">
                {/* Act Bar */}
                <div className="flex h-8 rounded-lg overflow-hidden shadow-lg">
                    {actRatios.map((actData, index) => (
                        <div
                            key={actData.act}
                            className={`act-bar ${actData.bgColor} flex items-center justify-center relative`}
                            style={{
                                flexGrow: actData.ratio,
                                minWidth: '60px',
                            }}
                        >
                            <span className="text-white font-semibold text-sm drop-shadow-md">
                                {actData.label}
                            </span>
                            <span className="absolute right-2 text-white/70 text-xs">
                                {Math.round(actData.ratio)}%
                            </span>

                            {/* Divider */}
                            {index < actRatios.length - 1 && (
                                <div className="absolute right-0 top-0 bottom-0 w-0.5 bg-black/20" />
                            )}
                        </div>
                    ))}
                </div>

                {/* Act Labels */}
                <div className="flex mt-2 text-xs text-zinc-500">
                    <div className="flex-grow" style={{ flexGrow: actRatios[0]?.ratio || 25 }}>
                        セットアップ
                    </div>
                    <div className="flex-grow text-center" style={{ flexGrow: actRatios[1]?.ratio || 50 }}>
                        葛藤・対立
                    </div>
                    <div className="flex-grow text-right" style={{ flexGrow: actRatios[2]?.ratio || 25 }}>
                        解決
                    </div>
                </div>
            </div>
        </div>
    );
}
