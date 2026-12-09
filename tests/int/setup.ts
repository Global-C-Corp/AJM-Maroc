import { existsSync } from 'node:fs'

// Variables locales (.env) pour Payload : DATABASE_URL, PAYLOAD_SECRET, TRANSLATION_PROVIDER…
if (existsSync('.env')) process.loadEnvFile('.env')
