import { createClient } from '@supabase/supabase-js';
import { Project } from '@/types';

// ===========================
// Supabase Client
// ===========================

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ===========================
// Database Types
// ===========================

export interface DbProject {
    id: string;
    title: string;
    root_beats: unknown; // JSONB
    created_at: string;
    updated_at: string;
}

// ===========================
// Project CRUD Operations
// ===========================

export async function fetchProjects(): Promise<Project[]> {
    const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('updated_at', { ascending: false });

    if (error) {
        console.error('Error fetching projects:', error);
        return [];
    }

    return (data || []).map(dbProjectToProject);
}

export async function saveProject(project: Project): Promise<boolean> {
    const dbProject: DbProject = {
        id: project.id,
        title: project.title,
        root_beats: project.rootBeats,
        created_at: project.createdAt,
        updated_at: project.updatedAt,
    };

    const { error } = await supabase
        .from('projects')
        .upsert(dbProject, { onConflict: 'id' });

    if (error) {
        console.error('Error saving project:', error);
        return false;
    }

    return true;
}

export async function deleteProjectFromDb(projectId: string): Promise<boolean> {
    const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', projectId);

    if (error) {
        console.error('Error deleting project:', error);
        return false;
    }

    return true;
}

// ===========================
// Helpers
// ===========================

function dbProjectToProject(dbProject: DbProject): Project {
    return {
        id: dbProject.id,
        title: dbProject.title,
        rootBeats: dbProject.root_beats as Project['rootBeats'],
        createdAt: dbProject.created_at,
        updatedAt: dbProject.updated_at,
    };
}
