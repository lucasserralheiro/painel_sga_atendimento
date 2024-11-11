<script>
import auth from '@/store/modules/auth'
import { log } from '@/util/functions'
import audio from '@/services/audio'

let eventSource = null
let running = false
let timeoutId = 0

function isExpired ($store) {
  return auth.getters.isExpired($store.state.auth)
}

function load (ctx, isInit) {
  ctx.config = JSON.parse(JSON.stringify(ctx.$store.state.config))
  // defaults
  ctx.config.layout = ctx.config.layout || null
  ctx.config.locale = ctx.config.locale || 'en'
  ctx.config.retries = ctx.config.retries || 5
  ctx.config.theme = ctx.config.theme || ctx.themes[0].id
  ctx.config.themeOptions = ctx.config.themeOptions || {}
  ctx.config.services = ctx.config.services || []
  ctx.config.alert = ctx.config.alert || audio.alertsAvailable.Default

  if (ctx.$store.getters.isAuthenticated) {
    if (ctx.$store.getters.isExpired) {
      log('token expired, trying to refresh')

      ctx.$store.dispatch('token').then(() => {
        log('token refreshed successfully!')
        doConnect(ctx, ctx.$store)
      }, () => {
        log('error on refresh token')
      })
    } else {
      doConnect(ctx, ctx.$store)
    }
  }
}

function loadPainelData ($root, $store) {
  if (!$root.config || !$root.config.unity) {
    log('No unity selected')
    return
  }

  $store.dispatch('fetchPainelUnidade', $root.config.unity)
    .catch(error => {
      log('Erro ao carregar configuração do painel:', error)
    })
}

function doConnect ($root, $store) {
  $store.dispatch('fetchApiInfo').then(() => {
    disconnect()

    const url = new URL($store.state.apiInfo.mercureUrl)
    url.searchParams.append('topic', `/unidades/${$root.config.unity}/painel`)
    eventSource = new EventSource(url)
    eventSource.onmessage = (e) => {
      fetchMessages($root, $store)
      loadPainelData($root, $store)
    }
  })

  // initial fetch
  fetchMessages($root, $store)
  loadPainelData($root, $store)
}

function disconnect () {
  if (eventSource) {
    eventSource.close()
  }
}

function checkToken ($store) {
  clearTimeout(timeoutId)

  if (!running) {
    log('not running')
    return
  }

  log('checking token. Authenticated: ' + $store.getters.isAuthenticated)

  if ($store.getters.isAuthenticated && isExpired($store)) {
    log('token expired, refreshing')
    $store
      .dispatch('refresh')
      .then(() => {
        log('token refreshed')
      }, e => {
        log(e)
      })
  }

  timeoutId = setTimeout(() => {
    checkToken($store)
  }, 60 * 1000)
}

function fetchMessages ($root, $store) {
  if (!running) {
    running = true
    checkToken($store)
  }

  try {
    if (!$store.getters.isAuthenticated) {
      throw new Error('Please configure client id and client secret.')
    }

    let promise
    if (isExpired($store)) {
      log('token expired')

      promise = new Promise((resolve, reject) => {
        $store
          .dispatch('refresh')
          .then(() => {
            log('token refreshed')
            $store
              .dispatch('fetchMessages')
              .then(resolve, reject)
          }, e => {
            log(e)
            reject(e)
          })
      })
    } else {
      promise = $store.dispatch('fetchMessages')
    }

    promise
      .then(messages => {}, (e) => {
        if (typeof (e) === 'string') {
          throw new Error(e)
        }
        throw new Error('Unknown error. Please see the log console')
      })
      .catch(e => {
        // clear token
        $store.commit('updateToken', {})

        $root.$swal('Oops!', e.message, 'error')
        $root.$router.push('/settings')
      })
  } catch (e) {
    $root.$swal('Oops!', e.message, 'error')
    $root.$router.push('/settings')
  }
}

export default {
  name: 'Layout',

  data () {
    return {
      config: {},
      error: null
    }
  },

  computed: {
    painelConfig () {
      return this.$store.state.settings.painelConfig
    },
    selectedLayout () {
      return this.painelConfig ? this.painelConfig.selectedLayout : null
    },
    currentUnityId () {
      return this.config.unity
    },
    themes () {
      return this.$store.state.settings.availableThemes
    }
  },

  render (h) {
    let view
    try {
      // Primeiro verifica se há um layout selecionado no painelConfig
      if (this.painelConfig && this.painelConfig.currentLayout) {
        // Tenta carregar o layout específico
        try {
          view = require(`@/layouts/layout${this.painelConfig.currentLayout}`).default
        } catch (e) {
          console.warn(`Layout ${this.painelConfig.currentLayout} não encontrado, usando default`)
          view = require('@/layouts/novosga.default').default
        }
      } else {
        // Caso não tenha layout selecionado, usa o tema padrão
        const theme = this.$store.getters.theme
        view = require(`@/layouts/${theme}`).default
      }
    } catch (e) {
      console.warn('Erro ao carregar layout, usando default:', e)
      view = require('@/layouts/novosga.default').default
    }

    return h(view, {
      props: {
        painelConfig: this.painelConfig,
        selectedLayout: this.selectedLayout
      }
    })
  },

  watch: {
    currentUnityId: {
      immediate: true,
      handler (newUnityId) {
        if (newUnityId) {
          log('Unity changed:', newUnityId)
          loadPainelData(this, this.$store)
        }
      }
    },

    '$store.getters.message': {
      handler () {
        if (this.currentUnityId) {
          loadPainelData(this, this.$store)
        }
      }
    },

    // Observar mudanças no state.config
    '$store.state.config': {
      handler (newConfig) {
        this.config = JSON.parse(JSON.stringify(newConfig))
      },
      deep: true
    }
  },

  beforeMount () {
    load(this, true)
    doConnect(this, this.$store)
  },

  beforeDestroy () {
    running = false
    disconnect()
    clearTimeout(timeoutId)
  }
}
</script>