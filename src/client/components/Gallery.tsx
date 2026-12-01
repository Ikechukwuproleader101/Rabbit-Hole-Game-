import { useMemo, useState } from 'react';
import { generateMap } from '../../shared/game/mapGen';
import { ConnectorStyle } from '../../shared/game/types';
import { assets } from '../assets';
import { MapView } from '../map/MapView';
import { GameScreen, GameScreenVariant } from './GameScreen';
import { Hole, HoleState } from './Hole';
import { InfoBar } from './InfoBar';
import { MissedHolePopup } from './MissedHolePopup';
import { NavBar } from './NavBar';
import { Rabbit } from './Rabbit';
import { Splash } from './Splash';

const HOLE_STATES: readonly HoleState[] = [
  'empty',
  'carrot',
  'rabbit',
  'caught',
  'wrong',
  'escaped',
];

const CONNECTORS: readonly { label: string; src: string }[] = [
  { label: 'Connector Style 1', src: assets.connectorStyle1 },
  { label: 'Connector Style 2', src: assets.connectorStyle2 },
  { label: 'Connector Style 3', src: assets.connectorStyle3 },
  { label: 'Connector Style 4', src: assets.connectorStyle4 },
  { label: 'Connector Style 5', src: assets.connectorStyle5 },
];

const SCREEN_COMPARISONS: readonly {
  title: string;
  variant: GameScreenVariant;
  frameSrc: string;
  frameName: string;
}[] = [
  {
    title: 'Variant: idle',
    variant: 'idle',
    frameSrc: assets.frameMap,
    frameName: 'Screen2.png',
  },
  {
    title: 'Variant: noTwist',
    variant: 'noTwist',
    frameSrc: assets.frameNoTwist,
    frameName: 'Screen3.png',
  },
  {
    title: 'Variant: twist',
    variant: 'twist',
    frameSrc: assets.frameTwist,
    frameName: 'Screen4.png',
  },
  {
    title: 'Variant: missed',
    variant: 'missed',
    frameSrc: assets.frameMissed,
    frameName: 'Screen5.png',
  },
];

const ALL_STYLES: readonly ConnectorStyle[] = [1, 2, 3, 4, 5];

export const Gallery = () => {
  const [dateKey, setDateKey] = useState<string>('2026-11-25');
  const [showOverlay, setShowOverlay] = useState<boolean>(true);

  const threeSeedMaps = useMemo(
    () => [
      {
        dateKey,
        setIndex: 0,
        map: generateMap(dateKey, 0),
      },
      {
        dateKey,
        setIndex: 1,
        map: generateMap(dateKey, 1),
      },
      {
        dateKey: '2026-12-01',
        setIndex: 0,
        map: generateMap('2026-12-01', 0),
      },
    ],
    [dateKey]
  );

  const baseStyleMap = useMemo(() => generateMap(dateKey, 0), [dateKey]);

  return (
    <div className="w-full max-w-5xl mx-auto p-4 space-y-10 bg-[var(--bg)] text-[var(--text-dark)]">
      <header className="border-b-2 border-[var(--tunnel)] pb-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">
          Phase 2 &amp; Phase 3 Dev Gallery — Components, Tunnels &amp; 390px Frames
        </h1>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5 text-xs font-bold">
            <span>Date Key:</span>
            <input
              type="text"
              value={dateKey}
              onChange={(e) => setDateKey(e.target.value)}
              className="bg-[var(--surface-white)] border border-[var(--tunnel)] px-2 py-1 text-xs font-mono w-28"
            />
          </label>
          <button
            type="button"
            onClick={() => setShowOverlay((v) => !v)}
            className="px-3 py-1.5 min-h-[44px] bg-[var(--button-bg)] text-[var(--surface-white)] text-xs font-bold cursor-pointer"
          >
            Logic Overlay: {showOverlay ? 'ON' : 'OFF'}
          </button>
        </div>
      </header>

      {/* Phase 3: Three maps from three seeds */}
      <section className="space-y-3">
        <h2 className="text-base font-bold">
          Phase 3A. Generated Maps (3 Seeds)
        </h2>
        <div className="flex flex-wrap gap-6">
          {threeSeedMaps.map((entry) => (
            <div
              key={`${entry.dateKey}:${entry.setIndex}`}
              className="w-[390px] max-w-full border-2 border-[var(--tunnel)] p-2 space-y-2"
            >
              <div className="text-xs font-mono font-bold">
                dateKey: {entry.dateKey} | setIndex: {entry.setIndex} | style:{' '}
                {entry.map.connectorStyle}
              </div>
              <MapView
                map={entry.map}
                showLogicOverlay={showOverlay}
                seedKey={`${entry.dateKey}:set:${entry.setIndex}`}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Phase 3: One map shown in all five connector styles */}
      <section className="space-y-3">
        <h2 className="text-base font-bold">
          Phase 3B. Same Map Rendered in All 5 Connector Styles
        </h2>
        <div className="flex flex-wrap gap-6">
          {ALL_STYLES.map((style) => (
            <div
              key={style}
              className="w-[390px] max-w-full border-2 border-[var(--tunnel)] p-2 space-y-2"
            >
              <div className="text-xs font-mono font-bold">
                Connector Style {style}
                {style === 5 ? ' (Stopped -> #b96844 bar fallback)' : ''}
              </div>
              <MapView
                map={{ ...baseStyleMap, connectorStyle: style }}
                showLogicOverlay={showOverlay}
                seedKey={`${dateKey}:style:${style}`}
              />
            </div>
          ))}
        </div>
      </section>

      {/* 1. Rabbits */}
      <section className="space-y-2">
        <h2 className="text-base font-bold">1. Rabbit States</h2>
        <div className="flex flex-wrap gap-6">
          <div className="flex flex-col items-center gap-1">
            <div className="w-24 h-24 border border-[var(--tunnel)] p-2">
              <Rabbit visible={true} />
            </div>
            <span className="text-xs font-medium">visible: true</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <div className="w-24 h-24 border border-[var(--tunnel)] p-2">
              <Rabbit visible={false} />
            </div>
            <span className="text-xs font-medium">visible: false</span>
          </div>
        </div>
      </section>

      {/* 2. Hole states */}
      <section className="space-y-2">
        <h2 className="text-base font-bold">2. Hole States</h2>
        <div className="flex flex-wrap gap-6">
          {HOLE_STATES.map((state) => (
            <div key={state} className="flex flex-col items-center gap-1">
              <div className="w-20 h-20 border border-[var(--tunnel)]">
                <Hole state={state} />
              </div>
              <span className="text-xs font-medium">{state}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. NavBar, InfoBar, MissedHolePopup */}
      <section className="space-y-4">
        <h2 className="text-base font-bold">
          3. NavBar, InfoBar &amp; MissedHolePopup
        </h2>
        <div className="w-[390px] max-w-full border border-[var(--tunnel)] space-y-4 p-2">
          <NavBar
            carrotsPlaced={2}
            carrotsTotal={3}
            level={6}
            score={17}
          />
          <InfoBar text="No Twist Yet" />
          <InfoBar text="the rabbit on the left has just moved 2 spaces downwards. Sneaky!" />
          <div className="relative h-56 border border-[var(--tunnel)]">
            <MissedHolePopup />
          </div>
        </div>
      </section>

      {/* 4. Raw Connector Styles */}
      <section className="space-y-2">
        <h2 className="text-base font-bold">4. Raw Connector Artwork (1 to 5)</h2>
        <div className="flex flex-wrap gap-4">
          {CONNECTORS.map((c) => (
            <div
              key={c.label}
              className="w-32 p-2 border border-[var(--tunnel)] flex flex-col items-center gap-2"
            >
              <img
                src={c.src}
                alt={c.label}
                className="w-24 h-24 object-contain"
              />
              <span className="text-xs font-medium">{c.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Side-by-side 390px comparisons */}
      <section className="space-y-6">
        <h2 className="text-base font-bold">
          5. Built Screens vs Design Frames (390px wide)
        </h2>

        {/* Splash comparison */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold">Splash vs Screen1.png</h3>
          <div className="flex flex-wrap gap-4 items-start">
            <div className="w-[390px] max-w-full h-[680px] border-2 border-[var(--tunnel)] overflow-hidden flex">
              <Splash />
            </div>
            <img
              src={assets.frameSplash}
              alt="Screen1.png"
              className="w-[390px] max-w-full h-auto border-2 border-neutral-800"
            />
          </div>
        </div>

        {/* Four GameScreen variants */}
        {SCREEN_COMPARISONS.map((item) => (
          <div key={item.variant} className="space-y-2">
            <h3 className="text-sm font-bold">
              {item.title} vs {item.frameName}
            </h3>
            <div className="flex flex-wrap gap-4 items-start">
              <div className="w-[390px] max-w-full min-h-[680px] border-2 border-[var(--tunnel)] bg-[var(--bg)]">
                <GameScreen
                  variant={item.variant}
                  showLogicOverlay={showOverlay}
                />
              </div>
              <img
                src={item.frameSrc}
                alt={item.frameName}
                className="w-[390px] max-w-full h-auto border-2 border-neutral-800"
              />
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};
