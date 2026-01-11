/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
        './src/components/**/*.{js,ts,jsx,tsx,mdx}',
        './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                // Act colors
                'act-1': {
                    DEFAULT: '#3B82F6', // Blue
                    light: '#60A5FA',
                    dark: '#2563EB',
                    bg: '#EFF6FF',
                },
                'act-2': {
                    DEFAULT: '#F97316', // Orange
                    light: '#FB923C',
                    dark: '#EA580C',
                    bg: '#FFF7ED',
                },
                'act-3': {
                    DEFAULT: '#22C55E', // Green
                    light: '#4ADE80',
                    dark: '#16A34A',
                    bg: '#F0FDF4',
                },
            },
        },
    },
    plugins: [],
}
