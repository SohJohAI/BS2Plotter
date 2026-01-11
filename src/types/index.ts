// ===========================
// BS2 (Beat Sheet 2) Types
// ===========================

export type BeatType =
    | 'Opening Image'
    | 'Theme Stated'
    | 'Set-up'
    | 'Catalyst'
    | 'Debate'
    | 'Break into Two'
    | 'B Story'
    | 'Fun and Games'
    | 'Midpoint'
    | 'Bad Guys Close In'
    | 'All is Lost'
    | 'Dark Night of the Soul'
    | 'Break into Three'
    | 'Finale'
    | 'Final Image';

export type Act = 1 | 2 | 3;

// Beat metadata for template generation
export interface BeatMeta {
    type: BeatType;
    act: Act;
    description: string;
    order: number;
}

// The 15 beats with their act assignments
export const BEAT_DEFINITIONS: BeatMeta[] = [
    // Act 1 - Setup (25%)
    { type: 'Opening Image', act: 1, order: 0, description: '物語の最初のイメージ。テーマや雰囲気を暗示する。' },
    { type: 'Theme Stated', act: 1, order: 1, description: '物語のテーマが（多くの場合さりげなく）提示される。' },
    { type: 'Set-up', act: 1, order: 2, description: '主人公の日常世界、欠点、願望を描く。' },
    { type: 'Catalyst', act: 1, order: 3, description: '主人公の日常を打ち破る出来事。物語の起点。' },
    { type: 'Debate', act: 1, order: 4, description: '主人公が新しい世界に踏み出すか迷う。' },

    // Act 2 - Confrontation (50%)
    { type: 'Break into Two', act: 2, order: 5, description: '第二幕への突入。主人公が新しい世界に踏み出す決意。' },
    { type: 'B Story', act: 2, order: 6, description: 'サブプロット（多くは恋愛や友情）。テーマを補強する。' },
    { type: 'Fun and Games', act: 2, order: 7, description: '物語の"お約束"。ジャンルの魅力を最大限に発揮。' },
    { type: 'Midpoint', act: 2, order: 8, description: '物語の折り返し点。偽りの勝利または敗北。' },
    { type: 'Bad Guys Close In', act: 2, order: 9, description: '敵対勢力が迫り、内外の問題が深刻化。' },
    { type: 'All is Lost', act: 2, order: 10, description: '主人公の最大の敗北。希望が失われる瞬間。' },
    { type: 'Dark Night of the Soul', act: 2, order: 11, description: '絶望の底。主人公が自分と向き合う。' },

    // Act 3 - Resolution (25%)
    { type: 'Break into Three', act: 3, order: 12, description: '第三幕への突入。解決策のひらめき。' },
    { type: 'Finale', act: 3, order: 13, description: 'クライマックス。主人公が成長した姿で問題を解決。' },
    { type: 'Final Image', act: 3, order: 14, description: '物語の最後のイメージ。Opening Imageと対比。' },
];

// ===========================
// Beat Card (Fractal Structure)
// ===========================

export interface BeatCard {
    id: string;
    type: BeatType;
    title: string;
    content: string;
    act: Act;
    children: BeatCard[] | null; // Fractal: can contain another BS2 structure
    level: number; // 0: Global, 1: Chapter, 2: Scene
    order: number;
    collapsed?: boolean; // UI state: is the card collapsed?
}

// ===========================
// Project
// ===========================

export interface Project {
    id: string;
    title: string;
    rootBeats: BeatCard[];
    createdAt: string; // ISO string
    updatedAt: string; // ISO string
}

// ===========================
// Navigation State
// ===========================

export interface NavigationPath {
    beatId: string;
    title: string;
}

// ===========================
// Utility Functions
// ===========================

export function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export function createEmptyBeatCard(meta: BeatMeta, level: number): BeatCard {
    return {
        id: generateId(),
        type: meta.type,
        title: meta.type,
        content: '',
        act: meta.act,
        children: null,
        level,
        order: meta.order,
    };
}

export function createBS2Template(level: number = 0): BeatCard[] {
    return BEAT_DEFINITIONS.map(meta => createEmptyBeatCard(meta, level));
}

export function createNewProject(title: string = '新しいプロジェクト'): Project {
    const now = new Date().toISOString();
    return {
        id: generateId(),
        title,
        rootBeats: createBS2Template(0),
        createdAt: now,
        updatedAt: now,
    };
}
