import { defineConfig } from 'vite';
import { publishedUrl } from './scripts/metadata.mjs';

// GitHub project pages are served below a repository-specific path.
export default defineConfig({ base: publishedUrl(process.env)?.pathname ?? '/' });
