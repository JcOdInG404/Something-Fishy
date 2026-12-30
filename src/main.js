import Phaser from 'phaser'

class TitleScene extends Phaser.Scene {
  constructor() {
    super('TitleScene')
  }

  preload() {
    
  }

  create() {
    
  }
}

const config = {
  type: Phaser.AUTO,
  parent: 'app',
  width: 800,
  height: 800,
  backgroundColor: '#818181',
  scene: [TitleScene]
}

new Phaser.Game(config)
