'use client';

import { useProjectStore } from '@/store/projectStore';
import { ExportMenu } from './ExportMenu';

export function Header() {
    const {
        getCurrentProject,
        currentPath,
        zoomOut,
        navigateTo,
        updateProjectTitle,
        syncStatus,
    } = useProjectStore();

    const project = getCurrentProject();

    if (!project) return null;

    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        updateProjectTitle(project.id, e.target.value);
    };

    const syncIndicator = {
        synced: { color: 'bg-green-500', text: '☁️ 同期済み' },
        syncing: { color: 'bg-yellow-500 animate-pulse', text: '🔄 同期中...' },
        error: { color: 'bg-red-500', text: '⚠️ 同期エラー' },
        offline: { color: 'bg-zinc-500', text: '📴 オフライン' },
    };

    const currentSync = syncIndicator[syncStatus];

    return (
        <header className="sticky top-0 z-50 bg-zinc-900/95 backdrop-blur border-b border-zinc-800">
            <div className="max-w-7xl mx-auto px-4 py-3">
                <div className="flex items-center justify-between">
                    {/* Left: Project Title */}
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <span className="text-2xl">📖</span>
                            <input
                                type="text"
                                value={project.title}
                                onChange={handleTitleChange}
                                className="bg-transparent text-xl font-bold text-white border-none outline-none focus:ring-2 focus:ring-blue-500 rounded px-2 py-1"
                            />
                        </div>
                    </div>

                    {/* Right: Export + Sync Status */}
                    <div className="flex items-center gap-4">
                        <ExportMenu />
                        <span className="flex items-center gap-2 text-sm text-zinc-400">
                            <span className={`w-2 h-2 ${currentSync.color} rounded-full`}></span>
                            {currentSync.text}
                        </span>
                    </div>
                </div>

                {/* Breadcrumb Navigation */}
                <nav className="mt-2 flex items-center gap-2 text-sm">
                    <button
                        onClick={() => navigateTo(-1)}
                        className={`px-2 py-1 rounded transition-colors ${currentPath.length === 0
                            ? 'text-white font-semibold'
                            : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                            }`}
                    >
                        🏠 全体
                    </button>

                    {currentPath.map((nav, index) => (
                        <span key={nav.beatId} className="flex items-center gap-2">
                            <span className="text-zinc-600">/</span>
                            <button
                                onClick={() => navigateTo(index)}
                                className={`px-2 py-1 rounded transition-colors ${index === currentPath.length - 1
                                    ? 'text-white font-semibold'
                                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                                    }`}
                            >
                                {nav.title}
                            </button>
                        </span>
                    ))}

                    {currentPath.length > 0 && (
                        <button
                            onClick={zoomOut}
                            className="ml-4 px-3 py-1 text-xs bg-zinc-800 hover:bg-zinc-700 rounded-full transition-colors"
                        >
                            ⬆️ 戻る
                        </button>
                    )}
                </nav>
            </div>
        </header>
    );
}
