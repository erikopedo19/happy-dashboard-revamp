
import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			fontFamily: {
				geist: ['"Geist Variable"', 'Geist', '-apple-system', 'BlinkMacSystemFont', 'SF Pro Text', 'Inter', 'sans-serif'],
				'geist-mono': ['"Geist Mono Variable"', 'Geist Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
			},
			colors: {
				rose: {
					50: '#FFF1F2',
					100: '#FFE1E4',
					200: '#FFC4CB',
					300: '#FF97A3',
					400: '#FF5A6E',
					500: '#FF2D46',
					600: '#E0152F',
					700: '#B80F26',
					800: '#8F1224',
					900: '#751424',
					950: '#430811',
				},
                action: {
                    DEFAULT: 'hsl(var(--action))',
                    hover: 'hsl(var(--action-hover))',
                    foreground: 'hsl(var(--action-foreground))',
                    border: 'hsl(var(--action-border))',
                },
				border: 'hsl(var(--border))',
				'phone-blue': 'hsl(var(--phone-blue))',
				'phone-violet': 'hsl(var(--phone-violet))',
				success: 'hsl(var(--success))',
				warning: 'hsl(var(--warning))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				},
				glass: {
					background: 'var(--glass-background)',
					border: 'var(--glass-border)',
					shadow: 'var(--glass-shadow)'
				}
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				ripple: {
					'0%, 100%': { transform: 'translate(-50%, -50%) scale(1)' },
					'50%': { transform: 'translate(-50%, -50%) scale(0.9)' },
				},
				"accordion-down": {
					from: { height: "0" },
					to: { height: "var(--radix-accordion-content-height)" },
				},
				"accordion-up": {
					from: { height: "var(--radix-accordion-content-height)" },
					to: { height: "0" },
				},
				"fade-in-up": {
					"0%": { opacity: "0", transform: "translateY(8px)" },
					"100%": { opacity: "1", transform: "translateY(0)" },
				},
				"fade-in": {
					"0%": { opacity: "0" },
					"100%": { opacity: "1" },
				},
				"scale-in": {
					"0%": { opacity: "0", transform: "scale(0.96)" },
					"100%": { opacity: "1", transform: "scale(1)" },
				},
				"gradient-x": {
					"0%, 100%": { backgroundPosition: "0% 50%" },
					"50%": { backgroundPosition: "100% 50%" },
				},
				"appt-arrive": {
					"0%": { opacity: "0", transform: "translateY(10px) scale(0.96)" },
					"60%": { opacity: "1", transform: "translateY(0) scale(1.015)" },
					"100%": { opacity: "1", transform: "translateY(0) scale(1)" },
				},
				"arrive-ring": {
					"0%": { boxShadow: "0 0 0 0 rgba(59,130,246,0.55)" },
					"100%": { boxShadow: "0 0 0 14px rgba(59,130,246,0)" },
				},
				"aurora-sweep": {
					"0%": { backgroundPosition: "0% 50%" },
					"50%": { backgroundPosition: "100% 50%" },
					"100%": { backgroundPosition: "0% 50%" },
				},
				"marquee": {
					"0%": { transform: "translateX(0)" },
					"100%": { transform: "translateX(-50%)" },
				},
				"light-sweep": {
					"0%": { transform: "translateX(-120%) skewX(-18deg)" },
					"55%": { transform: "translateX(240%) skewX(-18deg)" },
					"100%": { transform: "translateX(240%) skewX(-18deg)" },
				},
				"aurora-drift": {
					"0%, 100%": { transform: "translate3d(0,0,0) scale(1)" },
					"50%": { transform: "translate3d(4%, 3%, 0) scale(1.06)" },
				},
				"orbit": {
					"0%": { transform: "rotate(calc(var(--angle) * 1deg)) translateY(calc(var(--radius) * 1px)) rotate(calc(var(--angle) * -1deg))" },
					"100%": { transform: "rotate(calc(var(--angle) * 1deg + 360deg)) translateY(calc(var(--radius) * 1px)) rotate(calc((var(--angle) * -1deg) - 360deg))" },
				},
			},
			animation: {
				ripple: 'ripple var(--duration, 2s) ease calc(var(--i, 0) * 0.2s) infinite',
				"accordion-down": "accordion-down 0.2s ease-out",
				"accordion-up": "accordion-up 0.2s ease-out",
				"fade-in-up": "fade-in-up 0.26s cubic-bezier(0.22, 1, 0.36, 1) both",
				"fade-in": "fade-in 0.22s cubic-bezier(0.22, 1, 0.36, 1) both",
				"scale-in": "scale-in 0.2s cubic-bezier(0.22, 1, 0.36, 1) both",
				"gradient-x": "gradient-x 5s ease infinite",
				"appt-arrive": "appt-arrive 0.42s cubic-bezier(0.22, 1, 0.36, 1) both",
				"arrive-ring": "arrive-ring 1.1s ease-out 2",
				"aurora-sweep": "aurora-sweep 8s ease-in-out infinite",
				"light-sweep": "light-sweep 3.2s cubic-bezier(0.4,0,0.2,1) infinite",
				"aurora-drift": "aurora-drift 14s ease-in-out infinite",
				"orbit": "orbit calc(var(--duration) * 1s) linear infinite",

			},
		backgroundImage: {
			'gradient-brand': 'var(--gradient-brand)',
		},
			boxShadow: {
				'rose': 'var(--shadow-rose)',
				'elevated': '0 4px 16px rgba(0,0,0,0.12), 0 1px 3px rgba(0,0,0,0.08)',
				'smooth-shadow-ring-lg': '0 12px 32px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.06)',
			},
			spacing: {
				'4.5': '1.125rem',
				'13': '3.25rem',
				'105': '26.25rem',
			},
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
