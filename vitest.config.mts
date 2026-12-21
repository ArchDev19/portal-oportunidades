import { defineConfig } from 'vitest/config'

export default defineConfig({ resolve: { alias: { '@': `${import.meta.dirname}/src` } }, test: { include: ['test/*.test.ts'], env: { TZ: 'America/Bogota', BASE: ':memory:' } } })
