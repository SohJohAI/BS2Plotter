'use client';

import { useProjectStore } from '@/store/projectStore';

interface ProjectSelectorProps {
    onClose?: () => void;
}

export function ProjectSelector({ onClose }: ProjectSelectorProps) {
    const {
        projects,
        currentProjectId,
        createProject,
        setCurrentProject,
        deleteProject
    } = useProjectStore();

    const handleCreateProject = () => {
        createProject();
        onClose?.();
    };

    const handleSelectProject = (projectId: string) => {
        setCurrentProject(projectId);
        onClose?.();
    };

    const handleDeleteProject = (e: React.MouseEvent, projectId: string) => {
        e.stopPropagation();
        if (confirm('このプロジェクトを削除しますか？')) {
            deleteProject(projectId);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800 flex items-center justify-center p-4">
            <div className="max-w-2xl w-full">
                {/* Hero Section */}
                <div className="text-center mb-12">
                    <h1 className="text-5xl font-bold text-white mb-4 tracking-tight">
                        <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                            BS2Plotter
                        </span>
                    </h1>
                    <p className="text-zinc-400 text-lg">
                        フラクタル構造のプロット作成ツール
                    </p>
                    <p className="text-zinc-500 text-sm mt-2">
                        BS2（15のビート）に基づいた物語構造を、どこまでもズームインできます
                    </p>
                </div>

                {/* Create New Project Button */}
                <button
                    onClick={handleCreateProject}
                    className="w-full mb-8 py-4 px-6 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl text-white font-semibold text-lg transition-all shadow-lg hover:shadow-blue-500/25"
                >
                    ✨ 新しいプロジェクトを作成
                </button>

                {/* Existing Projects */}
                {projects.length > 0 && (
                    <div>
                        <h2 className="text-zinc-400 text-sm font-medium mb-3 uppercase tracking-wider">
                            既存のプロジェクト
                        </h2>
                        <div className="space-y-3">
                            {projects.map(project => (
                                <div
                                    key={project.id}
                                    onClick={() => handleSelectProject(project.id)}
                                    className={`
                    group p-4 rounded-xl border cursor-pointer transition-all
                    ${currentProjectId === project.id
                                            ? 'border-blue-500 bg-blue-500/10'
                                            : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700 hover:bg-zinc-800/50'}
                  `}
                                >
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="text-white font-semibold text-lg">{project.title}</h3>
                                            <p className="text-zinc-500 text-sm mt-1">
                                                更新: {new Date(project.updatedAt).toLocaleDateString('ja-JP')}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-zinc-500 text-sm">
                                                {project.rootBeats.length}ビート
                                            </span>
                                            <button
                                                onClick={(e) => handleDeleteProject(e, project.id)}
                                                className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-all p-2"
                                                title="削除"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Empty State */}
                {projects.length === 0 && (
                    <div className="text-center py-12 text-zinc-500">
                        <p className="text-6xl mb-4">📖</p>
                        <p>まだプロジェクトがありません</p>
                        <p className="text-sm mt-2">上のボタンから新しいプロジェクトを作成しましょう</p>
                    </div>
                )}
            </div>
        </div>
    );
}
