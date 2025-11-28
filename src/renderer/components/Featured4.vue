```vue
<template>
  <div class="featured4" :style="{ backgroundColor: isPriority ? '#CC2930' : '#2C31B3' }">
    <div class="status-wrapper">
      <div class="status-box">
        {{ isPriority ? 'Prioridade' : 'Normal' }}
      </div>
    </div>
    
    <div class="content-section">
      <h1 class="senha">{{ getMessage('title') }}</h1>
      <h2 class="local">{{ getMessage('subtitle') }}</h2>
    </div>
  </div>
</template>

<script>
import Queue from 'promise-queue'

const queue = new Queue(1, 10)

function toggleVisibility (el) {
  if (el.style.visibility === 'hidden') {
    el.style.visibility = 'visible'
  } else {
    el.style.visibility = 'hidden'
  }
}

function blinkElement (el, count, resolve) {
  toggleVisibility(el)
  if (count > 0) {
    setTimeout(() => blinkElement(el, count - 1, resolve), 200)
  } else {
    setTimeout(() => resolve(), 1000)
  }
}

export default {
  name: 'Featured4',

  props: {
    message: {
      required: true
    }
  },

  computed: {
    isPriority () {
      const peso = this.message.$data ? this.message.$data.peso : 0
      return peso > 0
    }

  },

  methods: {
    blink () {
      this.$emit('blink')
      return new Promise(resolve => {
        blinkElement(this.$el, 5, resolve)
      })
    },

    getMessage (type) {
      if (type === 'title') {
        return this.message.title || this.message.senha || '---'
      }
      if (type === 'subtitle') {
        return this.message.subtitle ? `${this.message.subtitle}` : '---'
      }
      return this.message[type] || '---'
    }
  },

  watch: {
    message () {
      queue.add(this.blink)
    }
  }
}
</script>

<style lang="scss" scoped>
.featured4 {
  height: calc(100vh - 80px); // Altura total menos footer
  display: flex;
  flex-direction: column;
  color: white;
  
  .status-wrapper {
    padding: 2rem;
    display: flex;
    justify-content: center;
    margin-bottom: 2rem;
    
    .status-box {
      border: 2px solid white;
      padding: 0.8rem 3rem;
      border-radius: 4px;
      font-size: 2rem;
      font-weight: 500;
      background-color: rgba(255, 255, 255, 0.1);
    }
  }
  
  .content-section {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 5rem;
    padding-bottom: 5rem;
    flex: 1;
    
    .senha {
      font-size: 9rem;
      font-weight: bold;
      line-height: 1;
      margin: 0;
    }
    
    .local {
      font-size: 4rem;
      font-weight: normal;
      margin: 0;
    }
  }
}
</style>
