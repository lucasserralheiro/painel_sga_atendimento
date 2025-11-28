<template>
    <div class="featured1" :style="{ backgroundColor: isPriority ? '#CC2930' : '#2C31B3' }">
        <div class="top-section">
            <div class="label-group">
                <div class="label">Senha</div>
                <div class="value">{{ getMessage('title') }}</div>
            </div>
            <div class="label-group">
                <div class="label">Local</div>
                <div class="value">{{ getMessage('subtitle') }}</div>
            </div>
        </div>
        <div class="status-wrapper">
            <div class="status-box">
                {{ isPriority ? 'Prioridade' : 'Normal' }}
            </div>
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
      name: 'Featured1',
      props: {
        message: {
          required: true
        },
        fontColor: {
          type: String,
          default: '#FFFFFF'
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
          return new Promise((resolve) => {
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
    .featured1 {
        color: white;
        padding: 1rem 2rem;
        display: flex;
        justify-content: space-between;
        align-items: center;
    
        .top-section {
            display: flex;
            align-items: flex-start;
            gap: 8rem;
    
            .label-group {
                display: flex;
                flex-direction: column;
                align-items: flex-start;
    
                .label {
                    font-size: 1.5rem;
                    color: white;
                    opacity: 0.9;
                    margin-bottom: 0.5rem;
                }
    
                .value {
                    font-size: 3.5rem;
                    font-weight: 700;
                    line-height: 1;
                }
            }
        }
    
        .status-wrapper {
            margin-left: auto;
    
            .status-box {
                border: 2px solid white;
                padding: 0.5rem 2rem;
                border-radius: 4px;
                font-size: 1.5rem;
                font-weight: 500;
                background-color: rgba(255, 255, 255, 0.1);
            }
        }
    }
    </style>