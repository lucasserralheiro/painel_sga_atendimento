import { Client } from '@/services/api'

const state = {
  unities: [],
  services: [],
  painelConfig: null,
  availableThemes: [
    {
      id: 'novosga.default',
      name: 'Default',
      options: [
        {
          name: 'logo',
          label: 'Logo',
          type: 'url',
          required: false,
          placeholder: 'https://'
        },
        {
          name: 'footerText',
          label: 'Footer text',
          type: 'text',
          required: false,
          placeholder: ''
        }
      ]
    }
  ],
  layouts: [],
  availableLayouts: [
    {
      id: 1,
      name: 'Layout 1',
      image: 'static/images/layout1.png',
      requiresImage: true,
      requiresVideo: false,
      fields: ['texto', 'descricao', 'imagem', 'footer']
    },
    {
      id: 2,
      name: 'Layout 2',
      image: 'static/images//layout2.png',
      requiresImage: false,
      requiresVideo: true,
      fields: ['video_url']
    },
    {
      id: 3,
      name: 'Layout 3',
      image: 'static/images//layout3.png',
      requiresImage: false,
      requiresVideo: false,
      fields: ['texto', 'descricao']
    },
    {
      id: 4,
      name: 'Layout 4',
      image: 'static/images//layout4.png',
      requiresImage: false,
      requiresVideo: false,
      fields: []
    }
  ]
}

const getters = {
  getTheme: (state) => (id) => {
    const theme = state.availableThemes.find(t => t.id === id)
    return theme
  },
  getLayout: (state) => (id) => {
    return state.availableLayouts.find(l => l.id === id)
  }
}

const mutations = {
  updateUnities (state, unities) {
    state.unities = unities
  },

  updateServices (state, services) {
    state.services = services
  },

  updateLayouts (state, layouts) {
    state.layouts = layouts
  },

  updatePainelConfig (state, config) {
    state.painelConfig = config
  }
}

const actions = {

  getPainelImage (token, id) {
    const config = {
      headers: {
        Authorization: 'Bearer ' + token
      },
      responseType: 'blob'
    }
    return this.requestSettings(`novosga.settings/painel/image/${id}`, config)
  },

  fetchUnities ({ state, commit, rootState }) {
    return new Promise((resolve, reject) => {
      const api = new Client(rootState.config.server)
      api
        .unities(rootState.auth.accessToken)
        .then(data => {
          commit('updateUnities', data)
          resolve()
        }, error => {
          reject(error)
        })
    })
  },

  fetchServices ({ state, commit, rootState }, unityId) {
    commit('updateServices', [])

    if (!unityId) {
      return Promise.resolve()
    }

    return new Promise((resolve, reject) => {
      const api = new Client(rootState.config.server)
      api
        .services(rootState.auth.accessToken, unityId)
        .then(data => {
          commit('updateServices', data)
          resolve()
        }, error => {
          reject(error)
        })
    })
  },

  fetchPainelUnidade ({ commit, rootState }) {
    if (!rootState.config.unity) {
      return Promise.reject(new Error('Unidade não selecionada'))
    }

    const unityId = rootState.config.unity

    return new Promise((resolve, reject) => {
      const api = new Client(rootState.config.server)
      api
        .getPainelUnidade(rootState.auth.accessToken, unityId)
        .then(response => {
          if (response.success) {
            commit('updatePainelConfig', response.data)
            resolve(response.data)
          } else {
            reject(response.message || 'Erro ao carregar configuração do painel')
          }
        })
        .catch(error => {
          reject(error.message || 'Erro ao carregar configuração do painel')
        })
    })
  },

  updatePainel ({ commit, rootState }, painelData) {
    return new Promise((resolve, reject) => {
      const api = new Client(rootState.config.server)
      api
        .updatePainel(rootState.auth.accessToken, painelData)
        .then(response => {
          if (response.success) {
            commit('updatePainelConfig', response.data)
            resolve(response.data)
          } else {
            reject(response.message || 'Erro ao atualizar painel')
          }
        })
        .catch(error => {
          reject(error.message || 'Erro ao atualizar painel')
        })
    })
  },
  fetchLayouts ({ commit, rootState }) {
    if (!rootState.config.unity) {
      return Promise.reject(new Error('Unidade não selecionada'))
    }

    return new Promise((resolve, reject) => {
      const api = new Client(rootState.config.server)
      api
        .getPainelLayouts(rootState.auth.accessToken, rootState.config.unity)
        .then(response => {
          if (response.success) {
            commit('updatePainelConfig', response.data)
            resolve(response.data)
          } else {
            reject(new Error(response.message || 'Erro ao carregar layouts'))
          }
        })
        .catch(error => reject(new Error(error.message || 'Erro ao carregar layouts')))
    })
  },

  updatePainelLayout ({ commit, rootState }, layoutData) {
    return new Promise((resolve, reject) => {
      const api = new Client(rootState.config.server)
      api
        .updatePainelLayout(rootState.auth.accessToken, layoutData)
        .then(response => {
          if (response.success) {
            commit('updatePainelConfig', response.data)
            resolve(response.data)
          } else {
            reject(response.message || 'Erro ao atualizar layout')
          }
        })
        .catch(reject)
    })
  },

  updatePainelConfig ({ commit, rootState }, config) {
    return new Promise((resolve, reject) => {
      const api = new Client(rootState.config.server)
      api
        .updatePainel(rootState.auth.accessToken, config)
        .then(response => {
          if (response.success) {
            commit('updatePainelConfig', response.data)
            resolve(response.data)
          } else {
            reject(response.message || 'Erro ao atualizar painel')
          }
        })
        .catch(reject)
    })
  }
}

export default {
  state,
  getters,
  actions,
  mutations
}
