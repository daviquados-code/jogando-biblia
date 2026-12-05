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