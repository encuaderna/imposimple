/** @type {import('tailwindcss').Config} */
// Familias de color de Tailwind llevadas a la paleta del taller: los colores escritos a mano
// en los componentes (azul, morado, ámbar…) quedan en tonos apagados y armónicos.
const neutro = {50:"#FBF9F5",100:"#F4F1EB",200:"#E6E0D6",300:"#CFC6B8",400:"#A69C8E",500:"#8C8376",600:"#6B645B",700:"#57524B",800:"#3A3733",900:"#2A2825",950:"#1B1A18"};
const tinta = {50:"#F1F4F7",100:"#E2E9EF",200:"#C6D3DF",300:"#9FB5C8",400:"#7795AE",500:"#557894",600:"#3F5F7A",700:"#344E64",800:"#2A3E50",900:"#22313F",950:"#161F28"};
const ciruela = {50:"#F7F2F7",100:"#EDE4EE",200:"#DCCADE",300:"#C3A7C6",400:"#A684AA",500:"#8A668F",600:"#6B4C70",700:"#58405C",800:"#46344A",900:"#36293A",950:"#231A26"};
const salvia = {50:"#F1F5F1",100:"#E1E8DF",200:"#C5D3C6",300:"#9DB8A3",400:"#7A9A82",500:"#5F7F67",600:"#4F6B57",700:"#415847",800:"#344639",900:"#28362C",950:"#18211B"};
const ocre = {50:"#FBF6EB",100:"#F5ECD6",200:"#EAD7AA",300:"#DDBD78",400:"#CFA24F",500:"#B48632",600:"#8F6A1F",700:"#7A5A12",800:"#5E4510",900:"#47350F",950:"#2C2109"};
const arcilla = {50:"#FAF1EE",100:"#F4E1DC",200:"#E9C2B9",300:"#DB9C8E",400:"#CB7867",500:"#B5574A",600:"#9A3B2E",700:"#7F3026",800:"#64271F",900:"#4C1F19",950:"#2E120F"};

module.exports = {
    darkMode: ["class"],
    content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
  	extend: {
  		fontFamily: {
  			sans: ['var(--font-sans)'],
  			mono: ['var(--font-mono)'],
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		colors: {
			slate: neutro, gray: neutro, zinc: neutro, neutral: neutro, stone: neutro,
			blue: tinta, indigo: tinta, sky: tinta, cyan: tinta,
			purple: ciruela, violet: ciruela, fuchsia: ciruela,
			green: salvia, emerald: salvia, teal: salvia, lime: salvia,
			amber: ocre, yellow: ocre, orange: ocre,
			red: arcilla, rose: arcilla, pink: arcilla,
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
				claro: 'hsl(var(--primary-claro))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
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
  			}
  		},
  		keyframes: {
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			}
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out'
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
}