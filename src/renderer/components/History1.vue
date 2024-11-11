<template>
    <div class="history1">
        <div v-if="messages.length === 0" class="empty">
            <p>{{ 'history.empty' | trans }}</p>
        </div>
        <div v-else class="message-list">
            <div v-for="message in messages" :key="message.id" class="message-item">
                <div class="item-content">
                    <div class="senha" :style="{ color: fontColor(message) }">
                        {{ formatSenha(message) }}
                    </div>
                    <div class="local">
                        <div class="local-text">{{ formatLocal(message) }}</div>
                        <div class="priority">{{ message.prioridade || 'Normal' }}</div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
  name: 'History1',
  props: {
    messages: {
      type: Array,
      required: true
    },
    fontColorNormal: {
      type: String,
      default: '#2C31B3'
    },
    fontColorPriority: {
      type: String,
      default: '#CC2930'
    }
  },
  methods: {
    fontColor (message) {
      const peso = message.$data ? message.$data.peso : 0
      return peso > 0 ? this.fontColorPriority : this.fontColorNormal
    },
    formatSenha (message) {
      if (!message || !message.title || !message.title) {
        return '---'
      }
      return `${message.title}`
    },
    formatLocal (message) {
      if (!message || !message.subtitle || !message.subtitle) {
        return '---'
      }
      return `${message.subtitle} ${String(message.description).padStart(2, '0')}`
    }
  }
}
</script>

<style lang="scss" scoped>
.history1 {
    height: 100%;
    display: flex;
    flex-direction: column;

    .empty {
        text-align: center;
        padding: 1rem;
        font-style: italic;
        color: white;
    }

    .message-list {
        flex: 1;
        padding: 1rem;
        overflow-y: auto;

        .message-item {
            background: white;
            border-radius: 10px;
            padding: 0.5rem;
            margin-bottom: 0.5rem;

            .item-content {
                display: flex;
                flex-direction: column;

                .senha {
                    font-size: 1.5rem;
                    font-weight: bold;
                    margin-bottom: -0.7rem;
                }

                .local {
                    .local-text {
                        font-weight: bold;
                        font-size: 1.2rem;
                        color: #666;
                    }

                    .priority {
                        font-size: 1rem;
                        color: #666;
                    }
                }
            }
        }
    }
}
</style>