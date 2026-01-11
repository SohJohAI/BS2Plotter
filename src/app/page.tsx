'use client';

import { useEffect, useState } from 'react';
import { useProjectStore } from '@/store/projectStore';
import { Header } from '@/components/Header';
import { ActIndicator } from '@/components/ActIndicator';
import { BeatBoard } from '@/components/BeatBoard';
import { ProjectSelector } from '@/components/ProjectSelector';

export default function Home() {
    const { currentProjectId, getCurrentProject, loadFromSupabase } = useProjectStore();
    const [isHydrated, setIsHydrated] = useState(false);

    // Handle hydration and load from Supabase
    useEffect(() => {
        setIsHydrated(true);
        loadFromSupabase();
    }, [loadFromSupabase]);

    // Show loading state during hydration
    if (!isHydrated) {
        return (
            <div className="min-h-screen bg-zinc-900 flex items-center justify-center">
                <div className="text-zinc-500 flex items-center gap-3">
                    <div className="animate-spin h-5 w-5 border-2 border-zinc-500 border-t-transparent rounded-full" />
                    読み込み中...
                </div>
            </div>
        );
    }

    const project = getCurrentProject();

    // Show project selector if no project is selected
    if (!currentProjectId || !project) {
        return <ProjectSelector />;
    }

    // Main editor view
    return (
        <div className="min-h-screen bg-zinc-900">
            <Header />
            <ActIndicator />
            <main className="pb-20">
                <BeatBoard />
            </main>
        </div>
    );
}
