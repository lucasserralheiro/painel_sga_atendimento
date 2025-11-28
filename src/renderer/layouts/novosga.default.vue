<template>
  <div class="novosga-default layout-content" :style="{ 'background-color': color('pageBgColor'), 'color': color('pageFontColor') }">
    <div class="columns is-gapless">
      <!-- Coluna Principal -->
      <div class="column is-multiline featured-column">
        <header class="column">
          <!-- Mensagem em Destaque -->
          <featured 
            :message="lastMessage" 
            v-if="lastMessage" 
            @blink="playAudio" 
            :fontColor="color('featuredFontColor', 'pageFontColor')"
            :layoutType="config.selectedLayout">
          </featured>

          <!-- Conteúdo do Layout 1 -->
          <div v-if="isLayout('layout1') && painelConfig.texto" class="layout-content-media">
            <div class="image-container" v-if="painelConfig.image">
              <img :src="getPainelImage()" alt="Layout Image">
            </div>
            <div class="content-container">
              <h2>{{ painelConfig.texto }}</h2>
              <p>{{ painelConfig.descricao }}</p>
            </div>
          </div>

          <!-- Conteúdo do Layout 2 -->
          <div v-if="isLayout('layout2') && painelConfig.videoUrl" class="layout-content-media">
            <div class="video-container">
              <video :src="painelConfig.videoUrl" autoplay loop muted></video>
            </div>
          </div>

          <!-- Conteúdo do Layout 3 -->
          <div v-if="isLayout('layout3') && painelConfig.texto" class="layout-content-text">
            <h2>{{ painelConfig.texto }}</h2>
            <p>{{ painelConfig.descricao }}</p>
          </div>
        </header>

        <!-- Rodapé -->
        <footer class="column" :style="{ 'background-color': color('footerBgColor'), 'color': color('footerFontColor') }">
          <img :src="logoUrl" class="is-pulled-left">
          <h1 class="is-pulled-left" v-if="footerText" :style="{ 'color': color('footerFontColor') }">
            {{ footerText }}
          </h1>
        </footer>
      </div>

      <!-- Coluna do Histórico -->
      <div class="column is-one-quarter history-column" :style="{ 'background-color': color('sidebarBgColor'), 'color': color('sidebarFontColor') }">
        <header>
          <h2 class="title" :style="{ 'color': color('sidebarFontColor') }">
            {{ 'history.title'|trans }}
          </h2>
          <history
            v-if="lastMessage"
            :messages="messages"
            :fontColorNormal="config.historyFontColorNormal || config.sidebarFontColorNormal"
            :fontColorPriority="config.historyFontColorPriority || config.sidebarFontColorPriority">
          </history>
        </header>
        <footer :style="{ 'background-color': color('clockBgColor'), 'color': color('clockFontColor') }">
          <clock :locale="config.locale" :dateFormat="'date_format'|trans" :fontColor="color('clockFontColor')"></clock>
        </footer>
      </div>
    </div>
  </div>
</template>

<script>
import Clock from '@/components/Clock.vue'
import Featured from '@/components/Featured.vue'
import History from '@/components/History.vue'
import audio from '@/services/audio'

export default {
  name: 'Default',
  components: {
    Clock,
    Featured,
    History
  },
  computed: {
    messages () {
      return this.$store.getters.history
    },
    lastMessage () {
      return this.$store.getters.message
    },
    config () {
      return this.$store.state.config
    },
    logoUrl () {
      return this.config.themeOptions.logo || 'static/images/logo.png'
    },
    painelConfig () {
      return this.$store.state.settings.painelConfig || {}
    },
    footerText () {
      if (this.isLayout('layout1')) {
        return this.painelConfig.footer
      }
      return this.config.themeOptions.footerText
    }
  },
  methods: {
    playAudio () {
      audio.playAlert(this.config.alert)
    },
    color (prefix, fallback) {
      const peso = this.lastMessage.$data ? this.lastMessage.$data.peso : 0
      const suffix = peso > 0 ? 'Priority' : 'Normal'
      return this.config[prefix + suffix] || this.config[fallback + suffix]
    },
    isLayout (layoutType) {
      return this.config.selectedLayout === layoutType
    },
    getPainelImage () {
      return `/novosga.settings/painel/image/${this.painelConfig.id}`
    }
  }
}
</script>

<style lang="sass">
.novosga-default
  .layout-content
    position: fixed
    width: 100%
    height: 100%
    .columns
      height: 100%

  .clock
    .time
      span
        font-size: 4vw
      span.hours
        font-weight: bold
      span.seconds
        font-style: italic
    .date
      text-align: center
      span
        font-size: 2vw
        font-weight: bold

  .featured-column
    >header
      height: 80vh
      
      .layout-content-media
        height: calc(100% - 30vh)
        margin-top: 2vh
        display: flex
        flex-direction: column
        
        .image-container
          flex: 1
          img
            width: 100%
            height: 100%
            object-fit: cover
            
        .video-container
          flex: 1
          video
            width: 100%
            height: 100%
            object-fit: cover
            
        .content-container
          padding: 2vh
          h2
            font-size: 4vh
            margin-bottom: 2vh
          p
            font-size: 3vh
            
      .layout-content-text
        height: calc(100% - 30vh)
        margin-top: 2vh
        padding: 4vh
        text-align: center
        h2
          font-size: 6vh
          margin-bottom: 3vh
        p
          font-size: 3vh
          
    >footer
      height: 20vh
      padding: 5vh
      img
        height: 10vh
      h1
        font-size: 5vh
        padding: 2vh 0 0 5vh

  .history-column
    height: 100vh
    >header
      height: 80vh
      padding: 1rem 0
    >footer
      height: 20vh
      padding: 1rem 0
      text-align: center
      background: rgba(0,0,0,.1)
    *
      color: #2c3e50
    .title
      text-align: center
      font-weight: bold
    .message
      background-color: transparent
      border-left: 8px solid rgba(0,0,0,.3)
      padding-left: 2rem
      margin-bottom: 1rem
    .empty
      p
        font-style: italic
        text-align: center
    .history
      .message
        span
          text-align: left
          display: block
        .title
          font-size: 8vh
          font-weight: bold
        .subtitle
          font-size: 4vh
          font-style: italic
</style>