class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene')
  }

  init() {
    this.vidas = this.registry.get('vidas')
    this.larguraFase = LEVEL_DATA.larguraFase
    this.totalMoedasFase = LEVEL_DATA.totalMoedasFase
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
      this.movementKeys = this.input.keyboard.addKeys({
        left: Phaser.Input.Keyboard.KeyCodes.A,
        right: Phaser.Input.Keyboard.KeyCodes.D,
        jump: Phaser.Input.Keyboard.KeyCodes.W
      })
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
    LEVEL_DATA.plataformas.forEach(({ x, y, largura, altura }) => {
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
    LEVEL_DATA.posicoesMoedas.forEach(([x, y]) => {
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
    LEVEL_DATA.guardas.forEach(({ x, plataformaY, inicio, fim }) => {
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
      (!IS_MOBILE && this.movementKeys.left.isDown)
    ) {
      this.player.setVelocityX(-velocidade)
      this.player.setFlipX(true)
      moving = true
    }

    if (
      this.mobileControls.right.size > 0 ||
      (!IS_MOBILE && this.movementKeys.right.isDown)
    ) {
      this.player.setVelocityX(velocidade)
      this.player.setFlipX(false)
      moving = true
    }

    if (
      (this.mobileControls.jump.size > 0 ||
        (!IS_MOBILE &&
          (Phaser.Input.Keyboard.JustDown(this.jumpKey) ||
            Phaser.Input.Keyboard.JustDown(this.movementKeys.jump)))) &&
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
