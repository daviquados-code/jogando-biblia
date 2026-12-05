// ==========================================
// A JORNADA DE JESUS
// AULA 8: ORGANIZAÇÃO EM CENAS E CLASSES
// ==========================================

const FRAMES = {
  IDLE: [0, 1, 2, 3, 4],
  WALK: [0, 1, 2, 3, 4, 5],
  RUN: [0, 1, 2, 3, 4, 5],
  SWORD: [0, 1, 2, 3],
  HURT: [0, 1, 2, 3],
  DEATH: [0, 1, 2, 3],

  ITEMS: {
    ROCK: 1,
    BREAD: 3,
    FISH: 4,
    COIN: 7,
    SCROLL: 8
  },

  HUD: {
    HEART: 0, SHIELD: 1, STAR: 2, BRANCH: 3, STAR2: 4, 
    HOURGLASS: 5, CROWN: 6, LIGHTNING: 7
  },

  WORLD: {
    TENT: 8, FIRE: 9, WELL: 10, TREE: 11, 
    MAP: 12, PORTAL: 13, TABLETS: 14, RAINBOW: 15
  }
}

const IS_MOBILE = (() => {
  const userAgent = navigator.userAgent || ''
  const hasCoarseTouch = navigator.maxTouchPoints > 0 &&
    window.matchMedia &&
    window.matchMedia('(pointer: coarse)').matches

  return /Android|iPhone|iPad|iPod|Mobile/i.test(userAgent) || hasCoarseTouch
})()

function configurarTeclado(scene) {
  if (scene.input.keyboard) {
    scene.input.keyboard.enabled = !IS_MOBILE
  }
}

class HubScene extends Phaser.Scene {
  constructor() {
    super('HubScene')
  }

  preload() {
    this.load.spritesheet('idle-sheet', 'assets/IDLE.PNG', {
      frameWidth: 50,
      frameHeight: 77
    })
    this.load.spritesheet('walk-sheet', 'assets/WALK.PNG', {
      frameWidth: 47.16,
      frameHeight: 76
    })
    this.load.spritesheet('run-sheet', 'assets/RUN.PNG', {
      frameWidth: 48.33,
      frameHeight: 68
    })
    this.load.spritesheet('items-sheet', 'assets/ITEMS.PNG', {
      frameWidth: 43.25,
      frameHeight: 46.33
    })
  }

  create() {
    configurarTeclado(this)
    this.cameras.main.setBackgroundColor('#17352e')
    this.registry.set('moedas', this.registry.get('moedas') || 0)
    this.registry.set('vidas', this.registry.has('vidas') ? this.registry.get('vidas') : 3)
    this.registry.set('habilidades', this.registry.get('habilidades') || {
      escudo: false,
      velocidade: false
    })

    this.add.rectangle(400, 300, 800, 600, 0x315d47)
    this.add.rectangle(400, 535, 800, 130, 0xc6a46b)
    this.add.rectangle(400, 475, 800, 20, 0x73a84a)
    this.add.rectangle(400, 465, 800, 6, 0xa7cf66)

    this.add.text(400, 38, 'ACAMPAMENTO', {
      fontSize: '34px',
      color: '#ffe08a',
      fontStyle: 'bold'
    }).setOrigin(0.5)

    this.balanceText = this.add.text(400, 82, '', {
      fontSize: '19px',
      color: '#ffffff',
      backgroundColor: '#17352e',
      padding: { x: 14, y: 7 }
    }).setOrigin(0.5)

    this.criarAnimacoesHub()
    this.criarCenaHub()
    this.criarLojaHub()
    this.criarControlesHub()
    this.criarPlayerHub()
    this.atualizarPainel()

    if (!IS_MOBILE) {
      this.cursors = this.input.keyboard.createCursorKeys()
      this.interactKey = this.input.keyboard.addKey(
        Phaser.Input.Keyboard.KeyCodes.E
      )
      this.input.keyboard.on('keydown-ESC', () => this.fecharLoja())
    }
  }

  criarAnimacoesHub() {
    if (!this.anims.exists('idle')) {
      this.anims.create({
        key: 'idle',
        frames: FRAMES.IDLE.map(frame => ({ key: 'idle-sheet', frame })),
        frameRate: 5,
        repeat: -1
      })
    }
    if (!this.anims.exists('walk')) {
      this.anims.create({
        key: 'walk',
        frames: FRAMES.WALK.map(frame => ({ key: 'walk-sheet', frame })),
        frameRate: 8,
        repeat: -1
      })
    }
  }

  criarCenaHub() {
    this.add.rectangle(235, 430, 190, 20, 0x6e4028)
    this.add.rectangle(235, 420, 190, 8, 0x9d693f)
    this.add.rectangle(235, 385, 150, 70, 0x9b6b32)
      .setStrokeStyle(4, 0xffe08a)
    this.add.triangle(235, 325, 145, 30, 235, -55, 325, 30, 0xb68143)
      .setStrokeStyle(4, 0xffe08a)
    this.add.text(235, 390, 'VENDA', {
      fontSize: '22px',
      color: '#ffe08a',
      fontStyle: 'bold'
    }).setOrigin(0.5)

    this.add.rectangle(720, 375, 110, 150, 0x2b1e45)
      .setStrokeStyle(5, 0xffe08a)
    this.add.ellipse(720, 375, 70, 110, 0x39c6c2)
    this.add.text(720, 455, 'FASE 1', {
      fontSize: '20px',
      color: '#ffe08a',
      fontStyle: 'bold'
    }).setOrigin(0.5)

    ;[90, 620].forEach(x => {
      this.add.rectangle(x, 420, 18, 90, 0x6e4028)
      this.add.circle(x, 360, 42, 0x2d7046)
    })

    this.promptText = this.add.text(400, 520, '', {
      fontSize: '18px',
      color: '#ffe08a',
      backgroundColor: '#17352e',
      padding: { x: 12, y: 8 },
      fontStyle: 'bold'
    }).setOrigin(0.5).setDepth(30)
  }

  criarPlayerHub() {
    this.player = this.physics.add.sprite(430, 430, 'idle-sheet', 0)
    this.player.setScale(1.35)
    this.player.body.setSize(22, 55)
    this.player.setCollideWorldBounds(true)
    this.player.play('idle')
    this.physics.world.setBounds(0, 0, 800, 600)
    this.physics.world.setBoundsCollision(true, true, true, true)
    this.physics.world.gravity.y = 900

    this.solo = this.physics.add.staticGroup()
    const solo = this.add.rectangle(400, 485, 800, 20, 0x73a84a)
    this.solo.add(solo)
    this.physics.add.collider(this.player, this.solo)
  }

  criarControlesHub() {
    this.mobileControls = { left: new Set(), right: new Set(), interact: new Set() }
    if (!IS_MOBILE) return

    this.criarBotaoHub(65, 520, 76, 'TRÁS', 'left')
    this.criarBotaoHub(155, 520, 76, 'FRENTE', 'right')
    this.criarBotaoHub(735, 520, 92, 'USAR', 'interact')
  }

  criarBotaoHub(x, y, tamanho, texto, acao) {
    const raio = tamanho / 2
    const botao = this.add.container(x, y, [
      this.add.circle(0, 0, raio, 0x17352e, 0.78)
        .setStrokeStyle(3, 0xffe08a, 0.9),
      this.add.text(0, 0, texto, {
        fontSize: '16px',
        color: '#ffffff',
        fontStyle: 'bold'
      }).setOrigin(0.5)
    ])
    botao.setSize(tamanho, tamanho)
      .setOrigin(0.5)
      .setInteractive(
        new Phaser.Geom.Circle(0, 0, raio),
        Phaser.Geom.Circle.Contains
      )
      .setScrollFactor(0)
      .setDepth(40)

    botao.on('pointerdown', pointer => {
      if (acao === 'interact') {
        this.interagirHub()
      } else {
        this.mobileControls[acao].add(pointer.id)
      }
    })
    const soltar = pointer => {
      if (acao !== 'interact') this.mobileControls[acao].delete(pointer.id)
    }
    botao.on('pointerup', soltar)
    botao.on('pointerupoutside', soltar)
    botao.on('pointerout', soltar)
  }

  criarLojaHub() {
    this.lojaAberta = false
    this.lojaItens = []
    this.loja = this.add.container(400, 300).setDepth(50).setVisible(false)

    const fundo = this.add.rectangle(0, 0, 600, 400, 0x17352e, 0.98)
      .setStrokeStyle(4, 0xffe08a)
    const titulo = this.add.text(0, -155, 'VENDA DO ACAMPAMENTO', {
      fontSize: '26px',
      color: '#ffe08a',
      fontStyle: 'bold'
    }).setOrigin(0.5)
    this.loja.add([fundo, titulo])

    this.statusText = this.add.text(0, 145, '', {
      fontSize: '16px',
      color: '#d8eee4'
    }).setOrigin(0.5)
    this.loja.add(this.statusText)

    this.criarCardLoja(-190, 'VIDA EXTRA', 'Mais um coração\nmáximo: 5', '20 MOEDAS', 'vida')
    this.criarCardLoja(0, 'ESCUDO', 'Proteção por\n5 segundos', '50 MOEDAS', 'escudo')
    this.criarCardLoja(190, 'VELOCIDADE', 'Aumenta sua\nvelocidade', '40 MOEDAS', 'velocidade')

    const fechar = this.add.text(270, -170, 'X', {
      fontSize: '22px',
      color: '#ffffff',
      backgroundColor: '#8e3028',
      padding: { x: 10, y: 5 },
      fontStyle: 'bold'
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })
    fechar.on('pointerdown', () => this.fecharLoja())
    this.loja.add(fechar)
  }

  criarCardLoja(x, titulo, descricao, preco, tipo) {
    const card = this.add.rectangle(x, -10, 170, 230, 0x285548)
      .setStrokeStyle(2, 0x9bc7a8)
      .setInteractive({ useHandCursor: true })
    card.on('pointerdown', () => this.comprar(tipo))
    card.on('pointerover', () => card.setFillStyle(0x356b58))
    card.on('pointerout', () => card.setFillStyle(0x285548))

    const tituloText = this.add.text(x, -88, titulo, {
      fontSize: '16px',
      color: '#ffe08a',
      align: 'center',
      wordWrap: { width: 150 }
    }).setOrigin(0.5)
    const descricaoText = this.add.text(x, -20, descricao, {
      fontSize: '15px',
      color: '#ffffff',
      align: 'center',
      lineSpacing: 5
    }).setOrigin(0.5)
    const precoText = this.add.text(x, 72, preco, {
      fontSize: '15px',
      color: '#ffe08a',
      fontStyle: 'bold'
    }).setOrigin(0.5)

    this.loja.add([card, tituloText, descricaoText, precoText])
    this.lojaItens.push({ tipo, card })
  }

  abrirLoja() {
    this.lojaAberta = true
    this.loja.setVisible(true)
    this.statusText.setText('Escolha um item.')
  }

  fecharLoja() {
    this.lojaAberta = false
    this.loja.setVisible(false)
  }

  comprar(tipo) {
    const moedas = this.registry.get('moedas')
    const vidas = this.registry.get('vidas')
    const habilidades = this.registry.get('habilidades')
    const compras = {
      vida: { preco: 20, disponivel: vidas < 5 },
      escudo: { preco: 50, disponivel: !habilidades.escudo },
      velocidade: { preco: 40, disponivel: !habilidades.velocidade }
    }
    const compra = compras[tipo]

    if (!compra.disponivel) {
      this.statusText.setText(tipo === 'vida' ? 'Você já tem o máximo de vidas.' : 'Habilidade já comprada.')
      return
    }

    if (moedas < compra.preco) {
      this.statusText.setText('Moedas insuficientes para essa compra.')
      return
    }

    this.registry.set('moedas', moedas - compra.preco)
    if (tipo === 'vida') {
      this.registry.set('vidas', vidas + 1)
    } else {
      habilidades[tipo] = true
      this.registry.set('habilidades', habilidades)
    }

    this.statusText.setText('Compra realizada!')
    this.atualizarPainel()
  }

  atualizarPainel() {
    this.balanceText.setText(
      `${this.registry.get('moedas')} moedas  |  ${this.registry.get('vidas')} vidas`
    )
  }

  entrarNaFase() {
    if (this.registry.get('vidas') <= 0) {
      this.statusText.setText('Compre uma vida para entrar na fase.')
      return
    }

    this.scene.start('GameScene')
  }

  interagirHub() {
    if (this.lojaAberta) return

    if (Math.abs(this.player.x - 235) < 100) {
      this.abrirLoja()
      return
    }

    if (Math.abs(this.player.x - 720) < 95) {
      this.entrarNaFase()
    }
  }

  update() {
    if (!this.player || !this.player.active) return

    this.player.setVelocityX(
      this.lojaAberta ? 0 : this.player.body.velocity.x
    )
    if (this.player.x < 30) this.player.setX(30)
    if (this.player.x > 770) this.player.setX(770)
    if (this.player.y > 520) this.player.setPosition(430, 430)

    if (!IS_MOBILE &&
      this.interactKey &&
      Phaser.Input.Keyboard.JustDown(this.interactKey)
    ) {
      this.interagirHub()
    }

    if (this.lojaAberta) {
      this.player.setVelocityX(0)
      this.player.play('idle', true)
      this.promptText.setText('')
      return
    }

    let moving = false
    this.player.setVelocityX(0)

    if (
      this.mobileControls.left.size > 0 ||
      (!IS_MOBILE && this.cursors.left.isDown)
    ) {
      this.player.setVelocityX(-180)
      this.player.setFlipX(true)
      moving = true
    }

    if (
      this.mobileControls.right.size > 0 ||
      (!IS_MOBILE && this.cursors.right.isDown)
    ) {
      this.player.setVelocityX(180)
      this.player.setFlipX(false)
      moving = true
    }

    if (moving) {
      this.player.play('walk', true)
    } else {
      this.player.play('idle', true)
    }

    if (Math.abs(this.player.x - 235) < 100) {
      this.promptText.setText(
        IS_MOBILE ? 'TOQUE EM USAR PARA ABRIR A VENDA' : 'E - ABRIR A VENDA'
      )
    } else if (Math.abs(this.player.x - 720) < 95) {
      this.promptText.setText(
        IS_MOBILE ? 'TOQUE EM USAR PARA ENTRAR' : 'E - ENTRAR NA FASE 1'
      )
    } else {
      this.promptText.setText('')
    }
  }
}

class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene')
  }

  init() {
    this.vidas = this.registry.get('vidas')
    this.larguraFase = 2800
    this.totalMoedasFase = 39
    this.moedasColetadas = 0
    this.saidaAberta = false
  }

  preload() {
    this.load.image('background', 'assets/background.png')
    this.load.spritesheet('idle-sheet', 'assets/IDLE.PNG', {
      frameWidth: 50,
      frameHeight: 77
    })
    this.load.spritesheet('walk-sheet', 'assets/WALK.PNG', {
      frameWidth: 47.16,
      frameHeight: 76
    })
    this.load.spritesheet('run-sheet', 'assets/RUN.PNG', {
      frameWidth: 48.33,
      frameHeight: 68
    })
    this.load.spritesheet('sword-sheet', 'assets/SWORD.PNG', {
      frameWidth: 64.5,
      frameHeight: 62
    })
    this.load.spritesheet('hurt-sheet', 'assets/HURT.PNG', {
      frameWidth: 54.25,
      frameHeight: 59
    })
    this.load.spritesheet('death-sheet', 'assets/DEATH.PNG', {
      frameWidth: 72.75,
      frameHeight: 49
    })

    this.load.spritesheet('items-sheet', 'assets/ITEMS.PNG', {
      frameWidth: 43.25,
      frameHeight: 46.33
    })
    this.load.spritesheet('hud-world-sheet', 'assets/HUD-WORLD.PNG', {
      frameWidth: 44.5,
      frameHeight: 40
    })
  }

  create() {
    configurarTeclado(this)
    this.add.tileSprite(
      this.larguraFase / 2,
      300,
      this.larguraFase,
      600,
      'background'
    )

    this.criarAnimacoes()
    this.criarTexturaRomano()
    this.criarTexturasSaida()

    this.player = this.physics.add.sprite(80, 450, 'idle-sheet', 0)

    this.player.setScale(1.5)
    this.player.setCollideWorldBounds(true)
    this.physics.world.setBounds(0, 0, this.larguraFase, 600)
    this.physics.world.gravity.y = 900
    this.cameras.main.setBounds(0, 0, this.larguraFase, 600)
    this.cameras.main.startFollow(this.player, true, 0.08, 0)

    this.player.body.setSize(16, 20)
    this.player.body.setOffset(17, 53)

    this.player.play('idle')

    this.habilidades = this.registry.get('habilidades')
    this.mobileControls = {
      left: new Set(),
      right: new Set(),
      run: new Set(),
      jump: new Set()
    }

    if (IS_MOBILE) {
      this.criarControlesMoveis()
    } else {
      this.cursors = this.input.keyboard.createCursorKeys()
      this.shift = this.input.keyboard.addKey(
        Phaser.Input.Keyboard.KeyCodes.SHIFT
      )
      this.jumpKey = this.input.keyboard.addKey(
        Phaser.Input.Keyboard.KeyCodes.SPACE
      )
      this.shieldKey = this.input.keyboard.addKey(
        Phaser.Input.Keyboard.KeyCodes.E
      )
    }

    this.itens = this.physics.add.group()
    this.inimigos = this.physics.add.group()
    this.plataformas = this.physics.add.staticGroup()

    this.criarHUD()
    this.criarPlataformas()
    this.criarItens()
    this.criarInimigos()
    this.criarSaida()

    this.physics.add.overlap(this.player, this.itens, this.coletar, null, this)
    this.physics.add.overlap(this.player, this.saida, this.chegarNaSaida, null, this)
    this.physics.add.collider(this.player, this.plataformas)
    this.physics.add.collider(this.inimigos, this.plataformas)

    this.physics.add.collider(
      this.player,
      this.inimigos,
      this.colidirComInimigo,
      null,
      this
    )
  }

  criarTexturaRomano() {
    if (this.textures.exists('roman-guard')) return

    const graphics = this.make.graphics({ x: 0, y: 0, add: false })
    graphics.fillStyle(0x6d2924)
    graphics.fillRoundedRect(10, 21, 21, 22, 4)
    graphics.fillStyle(0xd5a45e)
    graphics.fillRect(12, 21, 17, 4)
    graphics.fillStyle(0xe4b77a)
    graphics.fillCircle(20, 15, 9)
    graphics.fillStyle(0xc69a45)
    graphics.fillEllipse(20, 12, 22, 11)
    graphics.fillStyle(0xe2bf67)
    graphics.fillRect(11, 12, 18, 4)
    graphics.fillStyle(0x8e3028)
    graphics.fillPoints([
      { x: 13, y: 9 },
      { x: 17, y: 1 },
      { x: 20, y: 10 },
      { x: 24, y: 1 },
      { x: 28, y: 10 }
    ], true)
    graphics.fillStyle(0x77431f)
    graphics.fillEllipse(32, 29, 11, 15)
    graphics.lineStyle(2, 0xe2bf67)
    graphics.strokeEllipse(32, 29, 11, 15)
    graphics.lineBetween(32, 22, 32, 36)
    graphics.fillStyle(0x765033)
    graphics.fillRect(13, 40, 6, 8)
    graphics.fillRect(23, 40, 6, 8)
    graphics.fillStyle(0xe2bf67)
    graphics.fillRect(10, 46, 11, 2)
    graphics.fillRect(21, 46, 11, 2)
    graphics.generateTexture('roman-guard', 42, 50)
    graphics.destroy()
  }

  criarTexturasSaida() {
    if (this.textures.exists('saida-bloqueada')) return

    const bloqueada = this.make.graphics({ x: 0, y: 0, add: false })
    bloqueada.fillStyle(0x543a2d)
    bloqueada.fillRoundedRect(5, 5, 60, 75, 20)
    bloqueada.lineStyle(5, 0xd5a45e)
    bloqueada.strokeRoundedRect(5, 5, 60, 75, 20)
    bloqueada.fillStyle(0x281f2e)
    bloqueada.fillRoundedRect(14, 17, 42, 63, 16)
    bloqueada.lineStyle(4, 0x8e3028)
    bloqueada.lineBetween(17, 27, 53, 67)
    bloqueada.lineBetween(53, 27, 17, 67)
    bloqueada.generateTexture('saida-bloqueada', 70, 85)
    bloqueada.destroy()

    const aberta = this.make.graphics({ x: 0, y: 0, add: false })
    aberta.fillStyle(0x543a2d)
    aberta.fillRoundedRect(5, 5, 60, 75, 20)
    aberta.lineStyle(5, 0xffe08a)
    aberta.strokeRoundedRect(5, 5, 60, 75, 20)
    aberta.fillStyle(0x153b4a)
    aberta.fillRoundedRect(14, 17, 42, 63, 16)
    aberta.fillStyle(0x39c6c2, 0.8)
    aberta.fillEllipse(35, 48, 30, 50)
    aberta.fillStyle(0xc3fff0)
    aberta.fillCircle(35, 48, 8)
    aberta.generateTexture('saida-aberta', 70, 85)
    aberta.destroy()
  }

  criarSaida() {
    this.saida = this.physics.add.staticImage(
      this.larguraFase - 55,
      527,
      'saida-bloqueada'
    )
    this.saida.setDepth(2)
    this.saidaAbertaText = this.add.text(
      400,
      125,
      'Saída bloqueada: pegue todas as moedas!',
      { fontSize: '17px', color: '#ffe08a' }
    ).setOrigin(0.5).setScrollFactor(0)
  }

  chegarNaSaida() {
    if (this.moedasColetadas < this.totalMoedasFase) {
      const faltam = this.totalMoedasFase - this.moedasColetadas
      this.saidaAbertaText.setText(`Faltam ${faltam} moedas para abrir a saída.`)
      return
    }

    this.scene.start('WinScene')
  }

  criarPlataformas() {
    const plataformas = [
      { x: 900, y: 585, largura: this.larguraFase, altura: 30 },
      { x: 205, y: 480, largura: 150, altura: 28 },
      { x: 420, y: 405, largura: 135, altura: 28 },
      { x: 645, y: 330, largura: 155, altura: 28 },
      { x: 870, y: 430, largura: 175, altura: 28 },
      { x: 1100, y: 350, largura: 155, altura: 28 },
      { x: 1330, y: 275, largura: 170, altura: 28 },
      { x: 1570, y: 390, largura: 190, altura: 28 },
      { x: 1780, y: 510, largura: 210, altura: 28 },
      { x: 2020, y: 420, largura: 170, altura: 28 },
      { x: 2250, y: 330, largura: 190, altura: 28 },
      { x: 2470, y: 450, largura: 180, altura: 28 },
      { x: 2670, y: 350, largura: 170, altura: 28 }
    ]

    plataformas.forEach(({ x, y, largura, altura }) => {
      const plataforma = this.add.rectangle(
        x,
        y,
        largura,
        altura,
        0x4c3525
      )
      this.plataformas.add(plataforma)

      this.add.rectangle(
        x,
        y - altura / 2 + 4,
        largura,
        8,
        0x6eaa48
      )
      this.add.rectangle(
        x,
        y - altura / 2 + 1.5,
        largura,
        3,
        0x9bd05b
      )
    })
  }

  criarHUD() {
    this.hearts = []

    for (let i = 0; i < this.vidas; i++) {
      const heart = this.add.sprite(
        30 + i * 40,
        30,
        'hud-world-sheet',
        FRAMES.HUD.HEART
      )

      heart.setScale(2)
      heart.setScrollFactor(0)

      this.hearts.push(heart)
    }

    this.add.sprite(30, 80, 'items-sheet', FRAMES.ITEMS.COIN)
      .setScale(2)
      .setScrollFactor(0)

    this.scoreText = this.add.text(60, 68, this.registry.get('moedas').toString(), {
      fontSize: '28px',
      color: '#ffffff'
    }).setScrollFactor(0)

    this.add.text(30, 115, 'MOEDAS', {
      fontSize: '14px',
      color: '#ffffff'
    }).setScrollFactor(0)

    this.phaseText = this.add.text(125, 80, `Moedas: ${this.moedasColetadas}/${this.totalMoedasFase}`, {
      fontSize: '18px',
      color: '#ffffff'
    }).setScrollFactor(0)
  }

  criarControlesMoveis() {
    const criarBotao = (x, y, tamanho, texto, acao) => {
      const raio = tamanho / 2
      const botao = this.add.container(x, y, [
        this.add.circle(0, 0, raio, 0x17352e, 0.72)
          .setStrokeStyle(3, 0xffe08a, 0.9),
        this.add.text(0, 0, texto, {
          fontSize: texto.length > 2 ? '15px' : '28px',
          color: '#ffffff',
          fontStyle: 'bold',
          align: 'center'
        }).setOrigin(0.5)
      ])

      botao.setSize(tamanho, tamanho)
        .setOrigin(0.5)
        .setInteractive(
          new Phaser.Geom.Circle(0, 0, raio),
          Phaser.Geom.Circle.Contains
        )
        .setScrollFactor(0)
        .setDepth(20)

      botao.on('pointerdown', pointer => {
        if (acao === 'shield') {
          this.ativarEscudo()
        } else {
          this.mobileControls[acao].add(pointer.id)
        }
      })

      const soltar = pointer => {
        if (acao !== 'shield') {
          this.mobileControls[acao].delete(pointer.id)
        }
      }
      botao.on('pointerup', soltar)
      botao.on('pointerupoutside', soltar)
      botao.on('pointerout', soltar)
    }

    criarBotao(65, 520, 76, 'TRÁS', 'left')
    criarBotao(155, 520, 76, 'FRENTE', 'right')
    criarBotao(625, 520, 84, 'CORRER', 'run')
    criarBotao(735, 520, 92, 'PULAR', 'jump')

    if (this.habilidades.escudo) {
      criarBotao(735, 415, 76, 'ESCUDO', 'shield')
    }
  }

  criarAnimacoes() {
    const criar = (nome, frames, fps, loop = true, spriteKey = 'sheet') => {
      this.anims.create({
        key: nome,
        frames: frames.map(frame => ({
          key: spriteKey,
          frame
        })),
        frameRate: fps,
        repeat: loop ? -1 : 0
      })
    }

    criar('idle', FRAMES.IDLE, 5, true, 'idle-sheet')
    criar('walk', FRAMES.WALK, 8, true, 'walk-sheet')
    criar('run', FRAMES.RUN, 12, true, 'run-sheet')
    criar('attack', FRAMES.SWORD, 12, false, 'sword-sheet')
    criar('hurt', FRAMES.HURT, 10, false, 'hurt-sheet')
    criar('death', FRAMES.DEATH, 6, false, 'death-sheet')
  }

  criarItens() {
    const posicoesMoedas = [
      [150, 440], [205, 440], [260, 440],
      [370, 365], [420, 365], [470, 365],
      [590, 290], [645, 290], [700, 290],
      [820, 390], [870, 390], [920, 390],
      [1045, 310], [1100, 310], [1155, 310],
      [1275, 235], [1330, 235], [1385, 235],
      [1515, 350], [1570, 350], [1625, 350],
      [520, 545], [1000, 545], [1450, 545],
      [1725, 470], [1780, 470], [1835, 470],
      [1965, 380], [2020, 380], [2075, 380],
      [2195, 290], [2250, 290], [2305, 290],
      [2410, 410], [2470, 410], [2530, 410],
      [2615, 310], [2670, 310], [2725, 310]
    ]

    posicoesMoedas.forEach(([x, y]) => {
      const moeda = this.itens.create(x, y, 'items-sheet', FRAMES.ITEMS.COIN)
      moeda.setScale(1.5)
      moeda.body.setAllowGravity(false)
      moeda.body.setImmovable(true)
      moeda.body.setSize(18, 22)
      moeda.valorPontos = 10
      moeda.powerup = null
      moeda.moedaDaFase = true
    })
  }

  criarInimigos() {
    const guardas = [
      { x: 320, plataformaY: 585, inicio: 250, fim: 420, solo: true },
      { x: 645, plataformaY: 330, inicio: 590, fim: 700 },
      { x: 1100, plataformaY: 350, inicio: 1045, fim: 1155 },
      { x: 1570, plataformaY: 390, inicio: 1510, fim: 1630 },
      { x: 1780, plataformaY: 510, inicio: 1680, fim: 1880 },
      { x: 2020, plataformaY: 420, inicio: 1940, fim: 2100 },
      { x: 2250, plataformaY: 330, inicio: 2155, fim: 2345 },
      { x: 2470, plataformaY: 450, inicio: 2385, fim: 2560 },
      { x: 2670, plataformaY: 350, inicio: 2585, fim: 2755 }
    ]

    guardas.forEach(({ x, plataformaY, inicio, fim }) => {
      const inimigo = this.inimigos.create(
        x,
        plataformaY - 49,
        'roman-guard'
      )
      inimigo.setScale(1.4)
      inimigo.setCollideWorldBounds(true)
      inimigo.body.setSize(24, 40)
      inimigo.body.setOffset(9, 8)
      inimigo.body.setAllowGravity(true)
      inimigo.setVelocityX(70)
      inimigo.setData('inicioPatrulha', inicio)
      inimigo.setData('fimPatrulha', fim)
    })
  }

  coletar(player, item) {
    // Lógica de Power-ups
    if (item.powerup === 'escudo') {
      this.player.invencivel = true
      this.player.setTint(0x00ffff) // Cor azul clara (proteção)
      this.time.delayedCall(5000, () => {
        this.player.invencivel = false
        this.player.clearTint()
      })
    } else if (item.powerup === 'velocidade') {
      this.player.superVelocidade = true
      this.player.setTint(0xffff00) // Cor amarela (raio)
      this.time.delayedCall(5000, () => {
        this.player.superVelocidade = false
        this.player.clearTint()
      })
    }

    const bonus = item.valorPontos || 0
    if (bonus > 0) {
      this.registry.set('moedas', this.registry.get('moedas') + bonus)
    } else if (!item.powerup) {
      this.registry.set('moedas', this.registry.get('moedas') + 10)
    }

    item.destroy()
    this.scoreText.setText(this.registry.get('moedas').toString())
    if (item.moedaDaFase) {
      this.moedasColetadas++
      this.phaseText.setText(`Moedas: ${this.moedasColetadas}/${this.totalMoedasFase}`)
    }

    if (this.moedasColetadas === this.totalMoedasFase && !this.saidaAberta) {
      this.saidaAberta = true
      this.saida.setTexture('saida-aberta')
      this.saida.refreshBody()
      this.saidaAbertaText.setText('Saída aberta! Vá até o fim da fase.')
    }
  }

  colidirComInimigo(player, inimigo) {
    if (
      this.playerVelocidadeYAnterior > 0 &&
      this.playerBottomAnterior <= inimigo.body.top + 12
    ) {
      inimigo.destroy()
      player.setVelocityY(-320)
      this.registry.set('moedas', this.registry.get('moedas') + 10)
      this.scoreText.setText(this.registry.get('moedas').toString())
      return
    }

    this.tomarDano()
  }

  tomarDano() {
    if (this.player.invencivel) return

    this.player.invencivel = true

    this.player.play('hurt')

    this.vidas--
    this.registry.set('vidas', this.vidas)

    if (this.hearts[this.vidas]) {
      this.hearts[this.vidas].destroy()
    }

    this.player.setAlpha(0.5)

    this.player.setVelocity(0, 0)
    this.player.setPosition(80, 450)

    this.time.delayedCall(1000, () => {
      this.player.invencivel = false
      this.player.setAlpha(1)
    })

    if (this.vidas <= 0) {
      this.player.play('death')

      this.time.delayedCall(1500, () => {
        this.scene.start('HubScene')
      })
    }
  }

  update() {
    if (!this.player.active) return
    this.playerBottomAnterior = this.player.body.bottom
    this.playerVelocidadeYAnterior = this.player.body.velocity.y

    if (
      !IS_MOBILE &&
      Phaser.Input.Keyboard.JustDown(this.shieldKey) &&
      this.habilidades.escudo
    ) {
      this.ativarEscudo()
    }

    let velocidade = this.habilidades.velocidade ? 200 : 150

    if (this.player.superVelocidade) {
      velocidade = 400
    } else if (
      this.mobileControls.run.size > 0 ||
      (!IS_MOBILE && this.shift.isDown)
    ) {
      velocidade = this.habilidades.velocidade ? 300 : 250
    }

    this.player.setVelocityX(0)

    let moving = false

    if (
      this.mobileControls.left.size > 0 ||
      (!IS_MOBILE && this.cursors.left.isDown)
    ) {
      this.player.setVelocityX(-velocidade)
      this.player.setFlipX(true)
      moving = true
    }

    if (
      this.mobileControls.right.size > 0 ||
      (!IS_MOBILE && this.cursors.right.isDown)
    ) {
      this.player.setVelocityX(velocidade)
      this.player.setFlipX(false)
      moving = true
    }

    if (
      (this.mobileControls.jump.size > 0 ||
        (!IS_MOBILE &&
          (Phaser.Input.Keyboard.JustDown(this.jumpKey) ||
            Phaser.Input.Keyboard.JustDown(this.cursors.up)))) &&
      this.player.body.onFloor()
    ) {
      this.player.setVelocityY(-450)
    }

    if (!this.player.body.onFloor()) {
      this.player.play('idle', true)
    } else if (moving) {
      if (
        this.mobileControls.run.size > 0 ||
        (!IS_MOBILE && this.shift.isDown)
      ) {
        this.player.play('run', true)
      } else {
        this.player.play('walk', true)
      }
    } else {
      this.player.play('idle', true)
    }

    this.inimigos.children.iterate(inimigo => {
      if (!inimigo || !inimigo.active) return

      const inicio = inimigo.getData('inicioPatrulha')
      const fim = inimigo.getData('fimPatrulha')
      if (inimigo.x <= inicio) inimigo.setVelocityX(70)
      if (inimigo.x >= fim) inimigo.setVelocityX(-70)
      if (inimigo.x < inicio) inimigo.setX(inicio)
      if (inimigo.x > fim) inimigo.setX(fim)
      inimigo.setFlipX(inimigo.body.velocity.x < 0)
    })
  }

  ativarEscudo() {
    if (this.player.invencivel || this.time.now < (this.proximoEscudo || 0)) return

    this.player.invencivel = true
    this.player.setTint(0x00ffff)
    this.proximoEscudo = this.time.now + 10000
    this.time.delayedCall(5000, () => {
      if (!this.player.active) return
      this.player.invencivel = false
      this.player.clearTint()
    })
  }
}

class WinScene extends Phaser.Scene {
  constructor() {
    super('WinScene')
  }

  create() {
    configurarTeclado(this)
    this.cameras.main.setBackgroundColor('#2d5e2d')

    this.add.text(250, 180, 'PARABÉNS!', {
      fontSize: '48px',
      color: '#00ff00'
    })

    this.add.text(100, 280, 'VOCÊ COMPLETOU A JORNADA!', {
      fontSize: '32px',
      color: '#ffffff'
    })

    this.add.text(
      120,
      420,
      IS_MOBILE
        ? 'TOQUE PARA VOLTAR AO ACAMPAMENTO'
        : 'PRESSIONE ESPAÇO PARA VOLTAR AO ACAMPAMENTO',
      {
        fontSize: '24px',
        color: '#ffff00'
      }
    )

    if (IS_MOBILE) {
      const voltar = this.add.rectangle(400, 500, 300, 64, 0x9b6b32)
        .setStrokeStyle(3, 0xffe08a)
        .setInteractive()
      this.add.text(400, 500, 'VOLTAR', {
        fontSize: '24px',
        color: '#ffffff',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      voltar.on('pointerdown', () => this.scene.start('HubScene'))
    } else {
      this.input.keyboard.once('keydown-SPACE', () =>
        this.scene.start('HubScene')
      )
    }
  }
}

const config = {
  type: Phaser.AUTO,

  width: 800,
  height: 600,

  input: {
    activePointers: IS_MOBILE ? 4 : 1
  },

  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },

  backgroundColor: '#000000',

  pixelArt: true,
  antialias: false,

  physics: {
    default: 'arcade',
    arcade: {
      debug: false
    }
  },

  scene: [HubScene, GameScene, WinScene]
}

new Phaser.Game(config)