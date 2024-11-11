import { Client } from '@/services/api'

const state = {
  unities: [],
  services: [],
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
      image: '/layouts/layout1.png',
      requiresImage: true,
      requiresVideo: false,
      fields: ['texto', 'descricao', 'imagem', 'footer']
    },
    {
      id: 2,
      name: 'Layout 2',
      image: '/layouts/layout2.png',
      requiresImage: false,
      requiresVideo: true,
      fields: ['video_url']
    },
    {
      id: 3,
      name: 'Layout 3',
      image: '/layouts/layout3.png',
      requiresImage: false,
      requiresVideo: false,
      fields: ['texto', 'descricao']
    },
    {
      id: 4,
      name: 'Layout 4',
      image: '/layouts/layout4.png',
      requiresImage: false,
      requiresVideo: false,
      fields: []
    }
  ],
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
  }
}

const actions = {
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

  fetchLayoutData ({ state, commit, rootState }, unityId) {
    if (!unityId) {
      return Promise.resolve()
    }

    return new Promise((resolve, reject) => {
      const api = new Client(rootState.config.server)
      api
        .getLayoutData(rootState.auth.accessToken, unityId)
        .then(data => {
          commit('updateLayouts', data)
          resolve()
        }, error => {
          reject(error)
        })
    })
  },

  saveLayout ({ state, commit, rootState }, { unityId, layoutId }) {
    return new Promise((resolve, reject) => {
      const api = new Client(rootState.config.server)
      api
        .saveLayout(rootState.auth.accessToken, unityId, layoutId)
        .then(() => {
          resolve()
        }, error => {
          reject(error)
        })
    })
  }
}

export default {
  state,
  getters,
  actions,
  mutations
}
