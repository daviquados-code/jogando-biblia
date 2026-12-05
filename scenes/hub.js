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
      this.movementKeys = this.input.keyboard.addKeys({
        left: Phaser.Input.Keyboard.KeyCodes.A,
        right: Phaser.Input.Keyboard.KeyCodes.D
      })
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

    const posicoes = [-190, 0, 190]
    STORE_ITEMS.forEach((item, index) => {
      this.criarCardLoja(
        posicoes[index],
        item.titulo,
        item.descricao,
        item.precoTexto,
        item.tipo
      )
    })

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
    const item = STORE_ITEMS.find(opcao => opcao.tipo === tipo)
    const compras = {
      vida: { preco: item.preco, disponivel: vidas < 5 },
      escudo: { preco: item.preco, disponivel: !habilidades.escudo },
      velocidade: { preco: item.preco, disponivel: !habilidades.velocidade }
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
      (!IS_MOBILE && this.movementKeys.left.isDown)
    ) {
      this.player.setVelocityX(-180)
      this.player.setFlipX(true)
      moving = true
    }

    if (
      this.mobileControls.right.size > 0 ||
      (!IS_MOBILE && this.movementKeys.right.isDown)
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
