/** @type {import('tailwindcss').Config} */

import starlightTailwindPlugin from '@astrojs/starlight-tailwind';

const theme01 = {
	accent: { 200: '#b2c7ff', 600: '#324cff', 900: '#172775', 950: '#121f4f' },
	gray: {
		100: '#f6f6f6',
		200: '#eeeeee',
		300: '#c2c2c2',
		400: '#8b8b8b',
		500: '#585858',
		700: '#383838',
		800: '#272727',
		900: '#181818',
	},
};

const theme02 = {
	gray: {
		100: '#e9eefc',
		200: '#ced3e1',
		300: '#b1b6c4',
		400: '#9499a7',
		500: '#777c8a',
		600: '#5a5f6d',
		700: '#3d4250',
		800: '#202533',
		900: '#030816',
	},
	accent: {
		100: '#030816',
		200: '#132049',
		300: '#23387c',
		400: '#3350af',
		500: '#4169e1',
		600: '#6b8ae8',
		700: '#95abef',
		800: '#bfccf6',
		900: '#e9eefc',
		950: '#e9eefc',
	},
};

const piColors = {
	pi: {
		bg: {
			main: '#121212',
		},
		text: {
			main: '#fff',
		},
		blue: {
			main: '#4169e1',
		},
	},
};

const colorPalletes = {
	theme01: theme01,
	theme02: theme02,
	pi: piColors,
};

// /** @type {import('tailwindcss').Config} */
// export default {
// 	content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
// 	theme: {
// 		extend: {
// 			colors: { accent, gray },
// 		},
// 	},
// 	plugins: [starlightPlugin()],
// };

export default {
	content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
	theme: {
		extend: {
			colors: {
				...colorPalletes.theme01,
				...colorPalletes.pi,
			},
		},
	},
	plugins: [starlightTailwindPlugin()],
};
