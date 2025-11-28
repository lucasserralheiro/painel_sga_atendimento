<template>
    <div class="clock1">
      <div class="date">
        {{ formattedDate }}
      </div>
      <div class="time">
        {{ hours }}:{{ minutes }}:{{ seconds }}
      </div>
    </div>
  </template>
  
  <script>
  import moment from 'moment'
  
  export default {
    name: 'Clock1',
    data () {
      return {
        date: new Date()
      }
    },
    props: {
      locale: {
        type: String,
        default: 'pt-BR'
      },
      dateFormat: {
        type: String,
        default: 'DD [de] MMMM [de] YYYY'
      }
    },
    computed: {
      hours () {
        return moment(this.date).format('HH')
      },
      minutes () {
        return moment(this.date).format('mm')
      },
      seconds () {
        return moment(this.date).format('ss')
      },
      formattedDate () {
        return moment(this.date).format(this.dateFormat)
      }
    },
    created () {
      moment.locale(this.locale)
      setInterval(() => { this.date = new Date() }, 1000)
    }
  }
  </script>
  
  <style lang="scss" scoped>
  .clock1 {
    color: white;
    text-align: center;
    padding: 1rem;
    background: #151621;
    
    .date {
      font-size: 1.2rem;
      margin-bottom: 0.5rem;
    }
    
    .time {
      font-size: 2rem;
      font-weight: bold;
    }
  }
  </style>
  