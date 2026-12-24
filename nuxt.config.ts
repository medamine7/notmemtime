// https://nuxt.com/docs/api/configuration/nuxt-config

import { resolve } from 'node:path'

export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxt/ui'],

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  ui: {
    colorMode: false
  },
  runtimeConfig: {
    apiBaseUrl: '',
    apiKey: '',

    asanaClientId: '',
    asanaClientSecret: ''
  },

  routeRules: {
    '/': { redirect: '/work-management' }
  },

  devServer: {
    https: {
      key: resolve('./cert/localhost-key.pem'),
      cert: resolve('./cert/localhost.pem')
    }
  },

  compatibilityDate: '2026-06-30',

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  }
})
