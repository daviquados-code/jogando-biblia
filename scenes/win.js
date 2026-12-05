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
