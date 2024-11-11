<template>
    <div class="layout3">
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
            <!-- Área de texto centralizada -->
            <div class="text-content">
              <h1 v-if="currentText" class="title">
                {{ currentText }}
              </h1>
              <p v-if="currentDescription" class="description">
                {{ currentDescription }}
              </p>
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
  
  export default {
    name: 'Layout3',
  
    components: {
      Clock1,
      History1,
      Featured1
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
      }
    },
  
    methods: {
      playAudio () {
        audio.playAlert(this.config.alert)
      }
    }
  }
  </script>
  
  <style lang="scss">
  .layout3 {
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
        min-height: 0;
  
        .main-header {
          flex-shrink: 0;
        }
  
        .content-wrapper {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem;
          overflow: hidden;
          min-height: 0;
  
          .text-content {
            max-width: 1200px;
            width: 100%;
            text-align: center;
  
            .title {
              font-size: 3rem;
              font-weight: bold;
              margin-bottom: 2rem;
              color: #333;
            }
  
            .description {
              font-size: 1.5rem;
              line-height: 1.6;
              color: #666;
              white-space: pre-line;
            }
          }
        }
  
        .main-footer {
          height: 60px;
          min-height: 60px;
          max-height: 60px;
          flex: 0 0 60px;
          background: white;
          padding: 0 2rem;
          display: flex;
          align-items: center;
          border-top: 1px solid #eee;
          overflow: hidden;
          position: relative;
  
          .footer-logo {
            height: 40px;
            width: auto;
            margin-right: 1rem;
            flex-shrink: 0;
          }
  
          .marquee-container {
            flex: 1;
            position: relative;
            overflow: hidden;
            height: 100%;
            min-width: 0;
  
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
        flex-shrink: 0;
  
        .history-section {
          flex: 1;
          background: #2F344A;
          display: flex;
          flex-direction: column;
          min-height: 0;
  
          .history-title {
            padding: 1rem;
            font-size: 1.5rem;
            font-weight: bold;
            text-align: center;
            color: white;
            border-bottom: 1px solid rgba(255,255,255,0.1);
            flex-shrink: 0;
          }
  
          .history-content {
            flex: 1;
            overflow-y: auto;
            min-height: 0;
          }
        }
  
        .clock-section {
          background: #151621;
          flex-shrink: 0;
          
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