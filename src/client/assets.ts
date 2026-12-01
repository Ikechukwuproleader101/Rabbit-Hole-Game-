// Single source of truth for all building block & frame asset paths.
// Source folder in repo root: "building block" (served from public/building-block/).
export const assets = {
  // Core building blocks
  logo: '/building-block/Banner.png',
  rabbitVisible: '/building-block/Visible%20Rabbit.png',
  rabbitInvisible: '/building-block/Invisible%20rabbit.png',
  infoBar1: '/building-block/Info%20bar%201.png',
  infoBar2: null, // No standalone PNG file; present in Tabloid - 1.png and Screen5.png
  navBar: '/building-block/Nav%20Bar.png',

  // Tunnel connector styles (1 to 5)
  connectorStyle1: '/building-block/Connector01.png',
  connectorStyle2: '/building-block/Connector02.png',
  connectorStyle3: '/building-block/Connector03.png',
  connectorStyle4: '/building-block/Connector04.png',
  connectorStyle5: '/building-block/Connector05.png',

  // Full-screen design frames (visual reference & comparison only)
  frameSplash: '/building-block/Screen1.png',
  frameMap: '/building-block/Screen2.png',
  frameNoTwist: '/building-block/Screen3.png',
  frameTwist: '/building-block/Screen4.png',
  frameMissed: '/building-block/Screen5.png',

  // Additional exported fragments in building block folder
  tabloid: '/building-block/Tabloid%20-%201.png',
  news: '/building-block/News.png',
  leaderboard: '/building-block/leaderboard.png',
  comments: '/building-block/Comments.png',

  // Sound effects (copied from Sounds/ into public/sounds/)
  soundHoleTap: '/sounds/u_2fbuaev0zn-select-sound-121244.mp3',
  soundWin: '/sounds/Success%202a.wav',
  soundLose: '/sounds/Lose%20sound.mp3',
  musicBg: '/sounds/mfcc-funny-comedy-sneaky-music-620907.mp3',
} as const;

let imagesPreloaded = false;

export const preloadSpriteImages = (): void => {
  if (imagesPreloaded || typeof Image === 'undefined') return;
  imagesPreloaded = true;
  for (const src of [assets.rabbitVisible, assets.rabbitInvisible, assets.logo]) {
    try {
      const img = new Image();
      img.src = src;
    } catch {
      // Ignore image preload errors in restricted environments
    }
  }
};
