import { defineConfig } from '@hey-api/openapi-ts'

export default defineConfig({
  input: 'http://localhost:4000/api/openapi.json',
  output: 'src/api',
  plugins: [
    {
      name: '@hey-api/client-fetch',
      baseUrl: false,
      strictBaseUrl: false,
      throwOnError: true,
    }]
})
