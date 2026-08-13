const mineflayer = require('mineflayer')

const SERVER = {
  host: 'Lifesteal_14.aternos.me',
  port: 43346,
  version: '1.21.11'
}

let bot
let reconnecting = false
let movementTimer = null
let jumpTimer = null

function createBot() {
  console.log(`🔌 Connecting to ${SERVER.host}:${SERVER.port}`)

  bot = mineflayer.createBot({
    host: SERVER.host,
    port: SERVER.port,
    username: 'RailwayBot',
    version: SERVER.version,
    auth: 'offline'
  })

  bot.once('spawn', () => {
    console.log('✅ Bot joined the server!')

    reconnecting = false

    startMovement()
    startJumping()
  })

  bot.on('death', () => {
    console.log('💀 Bot died!')

    stopMovement()

    setTimeout(() => {
      if (bot && bot.player) {
        console.log('🔄 Respawning...')
        bot.respawn()
      }
    }, 3000)
  })

  bot.on('kicked', (reason) => {
    console.log('❌ Bot kicked:', reason)
  })

  bot.on('error', (error) => {
    console.log('⚠️ Error:', error.message)
  })

  bot.on('end', () => {
    console.log('🔌 Connection ended')

    stopMovement()
    reconnect()
  })
}

function startMovement() {
  stopMovement()

  moveForward()
}

function moveForward() {
  if (!bot || !bot.entity) return

  bot.clearControlStates()
  bot.setControlState('forward', true)

  console.log('➡️ Moving forward')

  movementTimer = setTimeout(() => {
    if (!bot || !bot.entity) return

    bot.clearControlStates()
    bot.setControlState('back', true)

    console.log('⬅️ Moving backward')

    movementTimer = setTimeout(() => {
      if (!bot || !bot.entity) return

      bot.clearControlStates()

      moveForward()
    }, 5000)

  }, 5000)
}

function startJumping() {
  if (jumpTimer) clearInterval(jumpTimer)

  jumpTimer = setInterval(() => {
    if (!bot || !bot.entity) return

    bot.setControlState('jump', true)

    setTimeout(() => {
      if (bot) {
        bot.setControlState('jump', false)
      }
    }, 300)
  }, 4000)
}

function stopMovement() {
  if (!bot) return

  bot.clearControlStates()

  if (movementTimer) {
    clearTimeout(movementTimer)
    movementTimer = null
  }

  if (jumpTimer) {
    clearInterval(jumpTimer)
    jumpTimer = null
  }
}

function reconnect() {
  if (reconnecting) return

  reconnecting = true

  console.log('🔄 Reconnecting in 10 seconds...')

  setTimeout(() => {
    console.log('🔌 Connecting again...')
    createBot()
  }, 10000)
}

createBot()