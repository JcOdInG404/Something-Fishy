import Phaser from 'phaser';

class TitleScene extends Phaser.Scene {
  constructor() {
    super('TitleScene');
  }

  preload() {
    this.load.image('play_button', 'assets/play_button.png');
    this.load.audio('catch', 'assets/click.mp3');
  }

  create() {
    this.add.sky('dusk');
    this.add.text(400, 100, 'Something Fishy', { fontSize: '42px', fontFamily: '"Geo", sans-serif' }).setOrigin(0.5);

    const playButton = this.add.image(400, 300, 'play_button')
      .setOrigin(0.5)
      .setScale(0.54)
      .setInteractive({ useHandCursor: true });

    playButton.on('pointerover', () => {
      playButton.setScale(0.59);
    });

    playButton.on('pointerout', () => {
      playButton.setScale(0.54);
    });

    playButton.on('pointerdown', () => {
      this.sound.play('catch');
      this.scene.start('LoadingScene');
    });
  }
}

class LoadingScene extends Phaser.Scene {
  constructor() {
    super('LoadingScene');
  }

  create() {
    this.tips = [
      'Better Fish > Better Chef.',
      'Fishing is fun, but remember to take gameplay breaks.',
      'Watch out for sharkys!',
      "Don't forget to pay your chefs!",
      "Worms are bait. DON'T EAT THEM!!!"
    ];
    this.tip = this.tips[Math.floor(Math.random() * this.tips.length)];

    this.add.sky('dusk');
    this.add.text(400, 300, 'Loading...', { fontSize: '32px', fontFamily: '"Geo", sans-serif' }).setOrigin(0.5);
    this.add.text(400, 380, 'Tip: ' + this.tip, { fontSize: '24px', fontFamily: '"Geo", sans-serif', align: 'center', wordWrap: { width: 500 } }).setOrigin(0.5);

    this.time.delayedCall(3000, () => {
      this.scene.start('GameScene');
    });
  }
}

class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  preload() {
    this.load.image('salmon', 'assets/salmon.png');
    this.load.image('tuna', 'assets/tuna.png');
    this.load.image('trout', 'assets/trout.png');
    this.load.image('catfish', 'assets/catfish.png');
    this.load.audio('catch', 'assets/click.mp3');
    this.load.audio('fishing_vibes', 'assets/fishing_vibes.mp3')
    this.load.image('bg', 'assets/bg.png');
    this.load.image('ub', 'assets/ub.png');
  }

  create() {
    const fm = this.sound.add('fishing_vibes', { loop: true });
    fm.play();

    const sky = this.add.sky('night') // beautifal sky twin
    sky.addStars(10);
    const bg = this.add.image(400, 400, 'bg').setScale(1);
    bg.setAlpha(.6);

    this.registry.set('CaughtFish', []);
    this.fishGroup = this.physics.add.group();

    // two torial
    const didTutorial = localStorage.getItem('DidTutorial') === 'true';
    this.registry.set('DidTutorial', didTutorial);
    this.tutorialIndex = 0;
    this.tutorialText = [
      'Welcome to Something Fishy',
      'Catch fish by clicking on them during the night!',
      'After that take them to your restaurant and sell them to customers',
      'Hire chefs and waiters to make your restaurant better!',
      'Have fun!'
    ];

    if (!this.registry.get('DidTutorial')) {
      const display = this.add.text(
        400,
        200,
        this.tutorialText[this.tutorialIndex] + ' (Click for Next)',
        {
          fontSize: '32px',
          fontFamily: '"Geo", sans-serif',
          align: 'center',
          wordWrap: { width: 650 }
        }
      ).setOrigin(0.5);

      const advanceTutorial = () => {
        this.tutorialIndex++;
        if (this.tutorialIndex < this.tutorialText.length) {
          display.setText(this.tutorialText[this.tutorialIndex] + ' (Click for Next)');
        } else {
          display.destroy();
          this.registry.set('DidTutorial', true);
          localStorage.setItem('DidTutorial', 'true');
          this.input.off('pointerdown', advanceTutorial);
        }
      };

      this.input.on('pointerdown', advanceTutorial);
    }
    // aight so tutorial es fin de ici

    this.fishTimer = this.time.addEvent({
      delay: 2500,
      callback: () => {
        const fishTypes = ['salmon', 'tuna', 'trout', 'catfish'];
        const fishAmount = Phaser.Math.Between(1, 2);
        const minSpacing = 90;

        for (let i = 0; i < fishAmount; i++) {
          const randomFish = fishTypes[Math.floor(Math.random() * fishTypes.length)];
          const direction = Math.random() < 0.5 ? -1 : 1;
          const spawnX = direction < 0 ? 800 : 0;

          let spawnY = 0;
          let validPosition = false;

          for (let attempt = 0; attempt < 15; attempt++) {
            spawnY = Phaser.Math.Between(60, 740);
            const isOverlapping = this.fishGroup.getChildren().some(existingFish => {
              const dist = Phaser.Math.Distance.Between(spawnX, spawnY, existingFish.x, existingFish.y);
              return dist < minSpacing;
            });

            if (!isOverlapping) {
              validPosition = true;
              break;
            }
          }

          if (validPosition) {
            this.spawnFish(spawnX, spawnY, randomFish, direction);
          }
        }
      },
      loop: true
    });
  }

  //swim with them fishys
  spawnFish(x, y, type, direction) {
    const randomVel = Phaser.Math.Between(50, 100);
    const fish = this.fishGroup.create(x, y, type);
    fish.setScale(0.3);
    fish.body.setAllowGravity(false);
    fish.setVelocityX(randomVel * direction);
    if (direction < 0) fish.flipX = true;

    fish.setInteractive({ useHandCursor: true });

    fish.on('pointerdown', () => {
      if (!this.registry.get('DidTutorial')) return;
      const caughtFish = this.registry.get('CaughtFish');
      caughtFish.push(type);
      this.registry.set('CaughtFish', caughtFish);
      console.log('Caught:', type, '| Total inventory:', caughtFish);
      this.sound.play('catch');
      this.showUpdate(`Caught a ${type}!`);
      fish.destroy();
    });

    return fish;
  }

showUpdate(message) {
  const ub = this.add.sprite(160, 80, 'ub');
  ub.setScale(0.4);

  const text = this.add.text(ub.x, ub.y, message, {
    fontSize: '30px',
    fill: '#000000',
    fontFamily: '"Geo", sans-serif',
    align: 'center',
    wordWrap: { width: ub.displayWidth - 20 }
  }).setOrigin(0.5);

  this.time.delayedCall(1100, () => {
    ub.destroy();
    text.destroy();
  });
}


  update() {
    this.fishGroup.getChildren().forEach(fish => {
      if (fish.x < -100 || fish.x > 900) {
        fish.destroy();
      }
    });
  }
}

const config = {
  type: Phaser.WEBGL,
  width: 800,
  height: 800,
  backgroundColor: '#000',
  // scene: [TitleScene, LoadingScene, GameScene],
  scene: [GameScene, LoadingScene, TitleScene],
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: 300 } }
  }
};

new Phaser.Game(config);
