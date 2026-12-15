module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],

  theme: {
    extend: {
      colors: {
        // Core surface tokens — values come from CSS variables in globals.css,
        // so the same class (e.g. bg-bg) renders differently in light vs dark.
        bg: 'rgb(var(--bg) / <alpha-value>)',
        panel: 'rgb(var(--panel) / <alpha-value>)',
        panel2: 'rgb(var(--panel-2) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)',
        mute: 'rgb(var(--mute) / <alpha-value>)',

        // Primary accent pair — cyan/teal "defense console" palette,
        // replacing the old purple (mint/cyan/violet) palette.
        accent: 'rgb(var(--accent) / <alpha-value>)',
        accent2: 'rgb(var(--accent-2) / <alpha-value>)',

        danger: 'rgb(var(--danger) / <alpha-value>)',
        warn: 'rgb(var(--warn) / <alpha-value>)',

        // Backward-compatible aliases so any existing component (e.g.
        // components/ui.jsx) using the old names keeps working without edits.
        mint: 'rgb(var(--accent) / <alpha-value>)',
        cyan: 'rgb(var(--accent) / <alpha-value>)',
        violet: 'rgb(var(--accent-2) / <alpha-value>)',
        amber: 'rgb(var(--warn) / <alpha-value>)',
        orange: '#F97316',
        red: 'rgb(var(--danger) / <alpha-value>)',
      },

      fontFamily: {
        head: ['var(--font-head)'],
        body: ['var(--font-body)'],
        mono: ['var(--font-mono, ui-monospace)', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
    },
  },

  plugins: [],
};