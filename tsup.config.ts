import { defineConfig } from 'tsup';
export default defineConfig({entry:['apps/api/src/server.ts'],format:['esm'],outDir:'apps/api/dist',noExternal:['@casetrack/contracts'],clean:true});
