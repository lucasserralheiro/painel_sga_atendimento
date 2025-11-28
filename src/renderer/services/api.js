import axios from 'axios'
import axiosRetry from 'axios-retry'

class Client {
  constructor (server, moduleName, retries) {
    let host = server + ''

    if (!host.endsWith('/')) {
      host += '/'
    }

    if (moduleName) {
      host += moduleName + '/'
    }

    if (retries) {
      this.retries = retries
    }

    this.endpoint = host + 'api'
    this.baseUrl = host
  }

  // Método auxiliar para requests não-API
  requestSettings (url, config) {
    config.withCredentials = true

    // Garantir que o Content-Type esteja definido
    config.headers = {
      ...config.headers,
      'Content-Type': 'application/json'
    }

    axiosRetry(axios, {
      retries: this.retries || 5,
      retryDelay: axiosRetry.exponentialDelay
    })

    return new Promise((resolve, reject) => {
      axios
        .request(`${this.baseUrl}${url}`, config)
        .then(response => {
          resolve(response.data)
        }, error => {
          let message = error.message
          if (error.response) {
            message = error.response.statusText
            if (error.response.data && error.response.data.error_description) {
              message += ': ' + error.response.data.error_description
            }
          }
          reject(message)
        })
    })
  }

  request (url, config) {
    config.withCredentials = true

    // Set auto-retry for network failed requests
    axiosRetry(axios, {
      retries: this.retries || 5,
      retryDelay: axiosRetry.exponentialDelay
    })

    return new Promise((resolve, reject) => {
      axios
        .request(`${this.endpoint}/${url}`, config)
        .then(response => {
          resolve(response.data)
        }, error => {
          let message = error.message
          if (error.response) {
            message = error.response.statusText
            if (error.response.data && error.response.data.error_description) {
              message += ': ' + error.response.data.error_description
            }
          }
          reject(message)
        })
    })
  }

  info (token) {
    const config = {
      headers: {
        Authorization: 'Bearer ' + token
      }
    }
    return this.request('', config)
  }

  unities (token) {
    const config = {
      headers: {
        Authorization: 'Bearer ' + token
      }
    }
    return this.request(`unidades`, config)
  }

  services (token, unityId) {
    const config = {
      headers: {
        Authorization: 'Bearer ' + token
      }
    }
    return this.request(`unidades/${unityId}/servicos`, config)
  }

  messages (token, unity, services) {
    const id = typeof (unity) === 'object' ? unity.id : unity
    const config = {
      headers: {
        Authorization: 'Bearer ' + token
      },
      params: {
        servicos: services.join(',')
      }
    }
    return this.request(`unidades/${id}/painel`, config)
  }

  getPainelImage (token, id) {
    const config = {
      headers: {
        Authorization: 'Bearer ' + token
      },
      responseType: 'blob',
      method: 'get'
    }
    return this.requestSettings(`novosga.settings/painel/image/${id}`, config)
  }

  getPainelUnidade (token, unityId) {
    const config = {
      headers: {
        Authorization: 'Bearer ' + token
      }
    }
    return this.requestSettings('novosga.settings/painel/layouts', {
      ...config,
      params: {
        unidadeId: unityId
      }
    })
  }

  getPainelLayouts (token, unidadeId) {
    const config = {
      headers: {
        Authorization: 'Bearer ' + token
      },
      params: {
        unidadeId: unidadeId
      }
    }
    return this.requestSettings('novosga.settings/painel/layouts', config)
  }

  updatePainelLayout (token, layoutData) {
    const config = {
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json'
      },
      method: 'post',
      data: {
        selectedLayout: layoutData.selectedLayout,
        unidadeId: layoutData.unidadeId
      }
    }
    return this.requestSettings('novosga.settings/update_layout', config)
  }

  updatePainel (token, painelData) {
    const config = {
      headers: {
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json'
      },
      method: 'post',
      data: {
        selectedLayout: painelData.selectedLayout
      }
    }
    return this.requestSettings('novosga.settings/update_painel', config)
  }
}

export { Client }
