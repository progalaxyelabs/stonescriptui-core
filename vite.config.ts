import { defineConfig } from 'vite';
import { resolve } from 'path';
import dts from 'vite-plugin-dts';

export default defineConfig({
    build: {
        lib: {
            entry: resolve(__dirname, 'src/index.ts'),
            name: 'StoneScriptUI',
            fileName: 'index',
            formats: ['es'],
        },
        rollupOptions: {
            external: ['handlebars'],
            output: {
                globals: {
                    handlebars: 'Handlebars',
                },
            },
        },
    },
    plugins: [
        dts({
            include: ['src/**/*'],
            exclude: ['**/*.test.ts'],
        }),
    ],
});
