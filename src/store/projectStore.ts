'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
    Project,
    BeatCard,
    NavigationPath,
    createNewProject,
    createBS2Template,
} from '@/types';
import {
    fetchProjects,
    saveProject,
    deleteProjectFromDb,
} from '@/lib/supabase';

// ===========================
// Store State Interface
// ===========================

interface ProjectState {
    // Data
    projects: Project[];
    currentProjectId: string | null;

    // Navigation (Fractal)
    currentPath: NavigationPath[];

    // UI State
    isSaving: boolean;
    lastSaved: string | null;
    isOnline: boolean;
    syncStatus: 'synced' | 'syncing' | 'error' | 'offline';

    // Actions - Project Management
    createProject: (title?: string) => void;
    deleteProject: (projectId: string) => void;
    setCurrentProject: (projectId: string) => void;
    updateProjectTitle: (projectId: string, title: string) => void;

    // Actions - Beat Card
    updateBeatCard: (beatId: string, updates: Partial<BeatCard>) => void;
    initializeChildBeats: (beatId: string) => void;

    // Actions - Navigation
    zoomIn: (beatId: string, title: string) => void;
    zoomOut: () => void;
    navigateTo: (pathIndex: number) => void;

    // Actions - Sync
    syncWithSupabase: () => Promise<void>;
    loadFromSupabase: () => Promise<void>;

    // Getters
    getCurrentProject: () => Project | null;
    getCurrentBeats: () => BeatCard[];
    getBeatCardRef: (beats: BeatCard[], path: NavigationPath[]) => { cards: BeatCard[]; parent: BeatCard | null };
}

// ===========================
// Helper Functions
// ===========================

function findAndUpdateBeat(
    beats: BeatCard[],
    beatId: string,
    updates: Partial<BeatCard>
): BeatCard[] {
    return beats.map(beat => {
        if (beat.id === beatId) {
            return { ...beat, ...updates };
        }
        if (beat.children) {
            return { ...beat, children: findAndUpdateBeat(beat.children, beatId, updates) };
        }
        return beat;
    });
}

function findBeatById(beats: BeatCard[], beatId: string): BeatCard | null {
    for (const beat of beats) {
        if (beat.id === beatId) return beat;
        if (beat.children) {
            const found = findBeatById(beat.children, beatId);
            if (found) return found;
        }
    }
    return null;
}

function initializeChildren(
    beats: BeatCard[],
    beatId: string,
    parentLevel: number
): BeatCard[] {
    return beats.map(beat => {
        if (beat.id === beatId) {
            if (!beat.children) {
                return { ...beat, children: createBS2Template(parentLevel + 1) };
            }
            return beat;
        }
        if (beat.children) {
            return { ...beat, children: initializeChildren(beat.children, beatId, parentLevel) };
        }
        return beat;
    });
}

// Debounce helper
let syncTimeout: NodeJS.Timeout | null = null;

function debouncedSync(syncFn: () => Promise<void>, delayMs: number = 2000) {
    if (syncTimeout) {
        clearTimeout(syncTimeout);
    }
    syncTimeout = setTimeout(() => {
        syncFn();
    }, delayMs);
}

// ===========================
// Zustand Store
// ===========================

export const useProjectStore = create<ProjectState>()(
    persist(
        (set, get) => ({
            // Initial State
            projects: [],
            currentProjectId: null,
            currentPath: [],
            isSaving: false,
            lastSaved: null,
            isOnline: true,
            syncStatus: 'synced',

            // Sync with Supabase
            syncWithSupabase: async () => {
                const state = get();
                const project = state.projects.find(p => p.id === state.currentProjectId);

                if (!project) return;

                set({ syncStatus: 'syncing' });

                try {
                    const success = await saveProject(project);
                    if (success) {
                        set({ syncStatus: 'synced', lastSaved: new Date().toISOString() });
                    } else {
                        set({ syncStatus: 'error' });
                    }
                } catch {
                    set({ syncStatus: 'error' });
                }
            },

            loadFromSupabase: async () => {
                try {
                    const projects = await fetchProjects();
                    if (projects.length > 0) {
                        set({ projects, syncStatus: 'synced' });
                    }
                } catch {
                    set({ syncStatus: 'offline' });
                }
            },

            // Project Management
            createProject: (title = '新しいプロジェクト') => {
                const newProject = createNewProject(title);
                set(state => ({
                    projects: [...state.projects, newProject],
                    currentProjectId: newProject.id,
                    currentPath: [],
                    lastSaved: new Date().toISOString(),
                }));

                // Sync to Supabase
                debouncedSync(get().syncWithSupabase);
            },

            deleteProject: async (projectId: string) => {
                set(state => ({
                    projects: state.projects.filter(p => p.id !== projectId),
                    currentProjectId: state.currentProjectId === projectId ? null : state.currentProjectId,
                    currentPath: state.currentProjectId === projectId ? [] : state.currentPath,
                }));

                // Delete from Supabase
                await deleteProjectFromDb(projectId);
            },

            setCurrentProject: (projectId: string) => {
                set({ currentProjectId: projectId, currentPath: [] });
            },

            updateProjectTitle: (projectId: string, title: string) => {
                set(state => ({
                    projects: state.projects.map(p =>
                        p.id === projectId ? { ...p, title, updatedAt: new Date().toISOString() } : p
                    ),
                    lastSaved: new Date().toISOString(),
                }));

                debouncedSync(get().syncWithSupabase);
            },

            // Beat Card Updates
            updateBeatCard: (beatId: string, updates: Partial<BeatCard>) => {
                set(state => {
                    const project = state.projects.find(p => p.id === state.currentProjectId);
                    if (!project) return state;

                    const updatedBeats = findAndUpdateBeat(project.rootBeats, beatId, updates);
                    return {
                        projects: state.projects.map(p =>
                            p.id === state.currentProjectId
                                ? { ...p, rootBeats: updatedBeats, updatedAt: new Date().toISOString() }
                                : p
                        ),
                        lastSaved: new Date().toISOString(),
                    };
                });

                debouncedSync(get().syncWithSupabase);
            },

            initializeChildBeats: (beatId: string) => {
                const state = get();
                const project = state.projects.find(p => p.id === state.currentProjectId);
                if (!project) return;

                const beat = findBeatById(project.rootBeats, beatId);
                if (!beat) return;

                set(state => {
                    const currentProject = state.projects.find(p => p.id === state.currentProjectId);
                    if (!currentProject) return state;

                    const updatedBeats = initializeChildren(currentProject.rootBeats, beatId, beat.level);
                    return {
                        projects: state.projects.map(p =>
                            p.id === state.currentProjectId
                                ? { ...p, rootBeats: updatedBeats, updatedAt: new Date().toISOString() }
                                : p
                        ),
                        lastSaved: new Date().toISOString(),
                    };
                });

                debouncedSync(get().syncWithSupabase);
            },

            // Navigation
            zoomIn: (beatId: string, title: string) => {
                const state = get();
                state.initializeChildBeats(beatId);

                set(state => ({
                    currentPath: [...state.currentPath, { beatId, title }],
                }));
            },

            zoomOut: () => {
                set(state => ({
                    currentPath: state.currentPath.slice(0, -1),
                }));
            },

            navigateTo: (pathIndex: number) => {
                set(state => ({
                    currentPath: state.currentPath.slice(0, pathIndex + 1),
                }));
            },

            // Getters
            getCurrentProject: () => {
                const state = get();
                return state.projects.find(p => p.id === state.currentProjectId) || null;
            },

            getCurrentBeats: () => {
                const state = get();
                const project = state.projects.find(p => p.id === state.currentProjectId);
                if (!project) return [];

                const { cards } = state.getBeatCardRef(project.rootBeats, state.currentPath);
                return cards;
            },

            getBeatCardRef: (beats: BeatCard[], path: NavigationPath[]) => {
                if (path.length === 0) {
                    return { cards: beats, parent: null };
                }

                let currentCards = beats;
                let parent: BeatCard | null = null;

                for (const nav of path) {
                    const found = currentCards.find(b => b.id === nav.beatId);
                    if (!found || !found.children) {
                        return { cards: [], parent: null };
                    }
                    parent = found;
                    currentCards = found.children;
                }

                return { cards: currentCards, parent };
            },
        }),
        {
            name: 'bs2plotter-storage',
            partialize: (state) => ({
                projects: state.projects,
                currentProjectId: state.currentProjectId,
            }),
        }
    )
);
