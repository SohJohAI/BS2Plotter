'use client';

import { useState } from 'react';
import { useProjectStore } from '@/store/projectStore';
import { exportProjectAsJSON, exportProjectAsMarkdown } from '@/lib/export';

export function ExportMenu() {
    const { getCurrentProject } = useProjectStore();
    const [isOpen, setIsOpen] = useState(false);

    const project = getCurrentProject();

    if (!project) return null;

    const handleExportJSON = () => {
        exportProjectAsJSON(project);
        setIsOpen(false);
    };

    const handleExportMarkdown = () => {
        exportProjectAsMarkdown(project);
        setIsOpen(false);
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm transition-colors"
            >
                <span>📤</span>
                <span>エクスポート</span>
            </button>

            {isOpen && (
                <>
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsOpen(false)}
                    />

                    {/* Dropdown */}
                    <div className="absolute right-0 top-full mt-2 w-56 bg-zinc-800 rounded-xl shadow-xl border border-zinc-700 overflow-hidden z-50">
                        <div className="p-2 border-b border-zinc-700">
                            <p className="text-xs text-zinc-400 px-2">エクスポート形式を選択</p>
                        </div>

                        <button
                            onClick={handleExportJSON}
                            className="w-full px-4 py-3 text-left hover:bg-zinc-700 transition-colors flex items-center gap-3"
                        >
                            <span className="text-xl">💾</span>
                            <div>
                                <div className="text-white font-medium">JSON (バックアップ)</div>
                                <div className="text-xs text-zinc-400">全データをJSONで保存</div>
                            </div>
                        </button>

                        <button
                            onClick={handleExportMarkdown}
                            className="w-full px-4 py-3 text-left hover:bg-zinc-700 transition-colors flex items-center gap-3"
                        >
                            <span className="text-xl">📝</span>
                            <div>
                                <div className="text-white font-medium">Markdown (読みやすい)</div>
                                <div className="text-xs text-zinc-400">階層構造をMDで出力</div>
                            </div>
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}
