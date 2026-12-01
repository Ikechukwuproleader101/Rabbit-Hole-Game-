import './index.css';

import { requestExpandedMode } from '@devvit/web/client';
import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { preloadSpriteImages } from './assets';
import { Splash } from './components/Splash';
import { preloadAudio, startTheme } from './sound';

export const InlineSplash = () => {
  useEffect(() => {
    preloadAudio();
    preloadSpriteImages();
  }, []);

  return (
    <div className="flex relative flex-col justify-center items-center min-h-screen bg-[var(--bg)] select-none">
      <Splash
        onStart={(e) => {
          startTheme();
          if (
            e.nativeEvent instanceof PointerEvent ||
            e.nativeEvent instanceof MouseEvent
          ) {
            requestExpandedMode(e.nativeEvent, 'game');
          }
        }}
      />
    </div>
  );
};

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <InlineSplash />
    </StrictMode>
  );
}
