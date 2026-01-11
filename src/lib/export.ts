import { Project, BeatCard, Act } from '@/types';

// ===========================
// JSON Export
// ===========================

export function exportProjectAsJSON(project: Project): void {
    const jsonString = JSON.stringify(project, null, 2);
    const date = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const fileName = `${sanitizeFileName(project.title)}_${date}.json`;

    downloadFile(jsonString, fileName, 'application/json');
}

// ===========================
// Markdown Export
// ===========================

export function exportProjectAsMarkdown(project: Project): void {
    const markdown = generateMarkdown(project);
    const date = new Date().toISOString().split('T')[0];
    const fileName = `${sanitizeFileName(project.title)}_${date}.md`;

    downloadFile(markdown, fileName, 'text/markdown');
}

function generateMarkdown(project: Project): string {
    const lines: string[] = [];

    // Project title
    lines.push(`# ${project.title}`);
    lines.push('');
    lines.push(`> 作成日: ${new Date(project.createdAt).toLocaleDateString('ja-JP')}`);
    lines.push(`> 更新日: ${new Date(project.updatedAt).toLocaleDateString('ja-JP')}`);
    lines.push('');
    lines.push('---');
    lines.push('');

    // Group beats by act
    const actGroups: Record<Act, BeatCard[]> = {
        1: project.rootBeats.filter(b => b.act === 1),
        2: project.rootBeats.filter(b => b.act === 2),
        3: project.rootBeats.filter(b => b.act === 3),
    };

    const actNames: Record<Act, string> = {
        1: '第一幕 - セットアップ',
        2: '第二幕 - 葛藤',
        3: '第三幕 - 解決',
    };

    for (const act of [1, 2, 3] as Act[]) {
        const beats = actGroups[act];
        if (beats.length === 0) continue;

        lines.push(`## ${actNames[act]}`);
        lines.push('');

        for (const beat of beats.sort((a, b) => a.order - b.order)) {
            renderBeatToMarkdown(beat, lines, 3);
        }
    }

    return lines.join('\n');
}

function renderBeatToMarkdown(beat: BeatCard, lines: string[], headingLevel: number): void {
    const prefix = '#'.repeat(Math.min(headingLevel, 6));
    const title = beat.title !== beat.type ? beat.title : '';

    // Format: ### [Opening Image] カードタイトル
    if (title) {
        lines.push(`${prefix} [${beat.type}] ${title}`);
    } else {
        lines.push(`${prefix} [${beat.type}]`);
    }
    lines.push('');

    // Content
    if (beat.content) {
        lines.push(beat.content);
        lines.push('');
    }

    // Children (recursive)
    if (beat.children && beat.children.length > 0) {
        lines.push(`*--- ${beat.title || beat.type} の詳細 ---*`);
        lines.push('');

        for (const child of beat.children.sort((a, b) => a.order - b.order)) {
            renderBeatToMarkdown(child, lines, headingLevel + 1);
        }
    }
}

// ===========================
// Utility Functions
// ===========================

function sanitizeFileName(name: string): string {
    return name
        .replace(/[<>:"/\\|?*]/g, '_')
        .replace(/\s+/g, '_')
        .substring(0, 50);
}

function downloadFile(content: string, fileName: string, mimeType: string): void {
    const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
}
