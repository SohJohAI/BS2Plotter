import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
    title: 'BS2Plotter - フラクタル構造のプロット作成ツール',
    description: 'BS2（15のビート）に基づいた小説プロット作成SaaS。物語全体から章・シーンまでズームイン・アウトが可能。',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="ja">
            <body className="min-h-screen antialiased">
                {children}
            </body>
        </html>
    );
}
