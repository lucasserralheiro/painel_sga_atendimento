<template>
  <div class="layout1">
    <div class="main-container">
      <!-- Conteúdo Principal -->
      <div class="content-area">
        <!-- Featured Header -->
        <Featured1 
          :message="lastMessage" 
          v-if="lastMessage" 
          @blink="playAudio"
          class="main-header"
        />

        <div class="content-wrapper">
          <!-- Lado da imagem -->
          <div v-if="hasImage" class="image-side">
            <img :src="imageUrl" alt="Imagem Principal">
            <h1 v-if="currentText" class="image-title">{{ currentText }}</h1>
          </div>
          
          <!-- Lado do texto -->
          <div class="text-side">
            <div v-if="currentDescription" class="description">
              {{ currentDescription }}
            </div>
          </div>
        </div>

        <!-- Footer -->
        <footer class="main-footer">
          <img :src="logoUrl" class="footer-logo">
          <div class="marquee-container">
            <div v-if="currentFooter" class="marquee-content">
              <span>{{ currentFooter }}</span>
            </div>
          </div>
        </footer>
      </div>

      <!-- Barra lateral -->
      <aside class="side-panel">
        <!-- História -->
        <div class="history-section">
          <h2 class="history-title">Últimas chamadas</h2>
          <div class="history-content">
            <History1 :messages="messages" />
          </div>
        </div>

        <!-- Relógio -->
        <div class="clock-section">
          <Clock1 
            :locale="'pt-BR'"
            :dateFormat="'DD [de] MMMM [de] YYYY'"
          />
        </div>
      </aside>
    </div>
  </div>
</template>

<script>
import Clock1 from '@/components/Clock1'
import History1 from '@/components/History1'
import Featured1 from '@/components/Featured1'
import audio from '@/services/audio'
import { Client } from '@/services/api'

export default {
  name: 'Layout1',

  components: {
    Clock1,
    History1,
    Featured1
  },

  data () {
    return {
      imageUrl: null
    }
  },

  props: {
    painelConfig: {
      type: Object,
      default: () => ({})
    }
  },

  computed: {
    messages () {
      return this.$store.getters.history || []
    },

    lastMessage () {
      return this.$store.getters.message
    },

    config () {
      return this.$store.state.config
    },

    logoUrl () {
      return this.config.themeOptions.logo || '/static/images/logo.png'
    },

    hasCurrentConfig () {
      return this.painelConfig && this.painelConfig.currentConfig
    },

    currentText () {
      return this.hasCurrentConfig ? this.painelConfig.currentConfig.texto : null
    },

    currentDescription () {
      return this.hasCurrentConfig ? this.painelConfig.currentConfig.descricao : null
    },

    currentFooter () {
      return this.hasCurrentConfig ? this.painelConfig.currentConfig.footer : null
    },

    hasImage () {
      return this.hasCurrentConfig && this.painelConfig.currentConfig.image
    },

    getSenha () {
      return this.lastMessage && this.lastMessage.senha ? this.lastMessage.senha : 'AS0019'
    },

    getMesa () {
      return this.lastMessage && this.lastMessage.local ? this.lastMessage.local : '1'
    },

    getPrioridade () {
      return this.lastMessage && this.lastMessage.prioridade ? this.lastMessage.prioridade : 'Normal'
    }
  },

  watch: {
    'painelConfig.currentConfig.id': {
      immediate: true,
      async handler (newId) {
        if (newId && this.hasImage) {
          await this.loadImage(newId)
        }
      }
    }
  },

  methods: {
    playAudio () {
      audio.playAlert(this.config.alert)
    },

    async loadImage (id) {
      try {
        if (this.imageUrl) {
          URL.revokeObjectURL(this.imageUrl)
        }

        const api = new Client(this.$store.state.config.server)
        const imageBlob = await api.getPainelImage(
          this.$store.state.auth.accessToken,
          id
        )
        this.imageUrl = URL.createObjectURL(imageBlob)
      } catch (error) {
        console.error('Erro ao carregar imagem:', error)
      }
    }
  },

  beforeDestroy () {
    if (this.imageUrl) {
      URL.revokeObjectURL(this.imageUrl)
    }
  }
}
</script>

<style lang="scss">
.layout1 {
  height: 100vh;
  background: white;
  overflow: hidden;

  .main-container {
    display: flex;
    height: 100%;

    .content-area {
      flex: 1;
      display: flex;
      flex-direction: column;

      .main-header {
        flex-shrink: 0;
      }

      .content-wrapper {
        flex: 1;
        display: flex;
        flex-direction: row;
        overflow: hidden;

        .image-side {
          width: 50%;
          position: relative;
          
          img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }

          .image-title {
            position: absolute;
            bottom: 2rem;
            left: 2rem;
            color: white;
            font-size: 2.5rem;
            font-weight: bold;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
            z-index: 2;
          }
        }

        .text-side {
          width: 50%;
          padding: 2rem;
          display: flex;
          align-items: center;

          .description {
            font-size: 1.5rem;
            line-height: 1.6;
          }
        }
      }

      .main-footer {
        height: 60px; // Altura fixa
        min-height: 60px; // Previne encolhimento
        max-height: 60px; // Previne expansão
        flex: 0 0 60px; // Flex basis fixo, não cresce nem encolhe
        background: white;
        padding: 0 2rem; // Removido padding vertical para manter altura exata
        display: flex;
        align-items: center;
        border-top: 1px solid #eee;
        overflow: hidden; // Esconde conteúdo que ultrapassar

        .footer-logo {
          height: 40px;
          margin-right: 1rem;
          flex-shrink: 0;
        }

        .marquee-container {
          flex: 1;
          height: 100%;
          overflow: hidden;
          position: relative;

          .marquee-content {
            position: absolute;
            white-space: nowrap;
            display: inline-block;
            padding-left: 100%;
            animation: marquee 40s linear infinite;
            top: 50%;
            transform: translateY(-50%);

            &:hover {
              animation-play-state: paused;
            }

            span {
              font-size: 1.2rem;
              display: inline-block;
            }
          }
        }
      }
    }

    .side-panel {
      width: 350px;
      display: flex;
      flex-direction: column;

      .history-section {
        flex: 1;
        background: #2F344A;
        display: flex;
        flex-direction: column;

        .history-title {
          padding: 1rem;
          font-size: 1.5rem;
          font-weight: bold;
          text-align: center;
          color: white;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }

        .history-content {
          flex: 1;
          overflow-y: auto;
          min-height: 0;
        }
      }

      .clock-section {
        background: #151621;
        
        ::v-deep .clock1 {
          background: #151621;
          padding: 1rem;
        }
      }
    }
  }
}

@keyframes marquee {
  0% {
    transform: translate(0, -50%);
  }
  100% {
    transform: translate(-100%, -50%);
  }
}
</style>
