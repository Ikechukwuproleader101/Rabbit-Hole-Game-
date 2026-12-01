// PLACEHOLDER: not in building blocks (leaderboard & feed screens have no design frames)

import type React from 'react';
import { useEffect, useState } from 'react';
import type {
  FeedResponse,
  LeaderboardResponse,
  LeaderboardScope,
} from '../../shared/api';
import { config } from '../../shared/config';
import type { GameApi } from '../api/GameApi';

type Tab = LeaderboardScope | 'feed';

type LeaderboardScreenProps = {
  api: GameApi;
  onBack: () => void;
  extraSections?: React.ReactNode | undefined;
  className?: string | undefined;
};

export const LeaderboardScreen = ({
  api,
  onBack,
  extraSections,
  className = '',
}: LeaderboardScreenProps) => {
  const [tab, setTab] = useState<Tab>('today');
  const [lbData, setLbData] = useState<LeaderboardResponse | null>(null);
  const [feedData, setFeedData] = useState<FeedResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        if (tab === 'feed') {
          const feed = await api.getFeed();
          if (!cancelled) {
            setFeedData(feed);
            setError(null);
          }
        } else {
          const lb = await api.getLeaderboard(tab);
          if (!cancelled) {
            setLbData(lb);
            setError(null);
          }
        }
      } catch {
        if (!cancelled) {
          setError('Something went wrong. Tap to retry.');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [api, tab]);

  const ownOutsideTop =
    lbData?.own !== null &&
    lbData?.own !== undefined &&
    !lbData.top.some((row) => row.rank === lbData.own?.rank);

  return (
    <div
      className={`anim-fade-slide w-full flex-1 flex flex-col items-center p-4 bg-[var(--bg)] ${className}`}
    >
      <div className="w-full max-w-[390px] bg-[var(--surface-white)] border-2 border-[var(--tunnel)] p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h1 className="m-0 text-[22px] font-bold text-[var(--text-brand)]">
            Leaderboard
          </h1>
          <button
            type="button"
            onClick={onBack}
            className="min-w-[64px] min-h-[44px] px-3 py-1 bg-[var(--button-bg)] text-[var(--surface-white)] text-sm font-bold border-0 cursor-pointer"
          >
            Back
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setTab('today')}
            className={`min-h-[44px] text-xs font-bold border border-[var(--tunnel)] cursor-pointer ${
              tab === 'today'
                ? 'bg-[var(--button-bg)] text-[var(--surface-white)]'
                : 'bg-[var(--panel)] text-[var(--text-dark)]'
            }`}
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setTab('all')}
            className={`min-h-[44px] text-xs font-bold border border-[var(--tunnel)] cursor-pointer ${
              tab === 'all'
                ? 'bg-[var(--button-bg)] text-[var(--surface-white)]'
                : 'bg-[var(--panel)] text-[var(--text-dark)]'
            }`}
          >
            All time
          </button>
          {config.FEED_ENABLED && (
            <button
              type="button"
              onClick={() => setTab('feed')}
              className={`min-h-[44px] text-xs font-bold border border-[var(--tunnel)] cursor-pointer ${
                tab === 'feed'
                  ? 'bg-[var(--button-bg)] text-[var(--surface-white)]'
                  : 'bg-[var(--panel)] text-[var(--text-dark)]'
              }`}
            >
              Feed
            </button>
          )}
        </div>

        {error && (
          <button
            type="button"
            onClick={() => setTab((t) => t)}
            className="w-full min-h-[44px] p-2 bg-[var(--panel)] text-xs font-bold text-[var(--text-brand)] border border-[var(--tunnel)] cursor-pointer"
          >
            {error}
          </button>
        )}

        {tab !== 'feed' && !lbData && !error && (
          <p className="m-0 py-4 text-center text-xs text-[var(--text-dark)]">
            Loading leaderboard...
          </p>
        )}

        {tab !== 'feed' && lbData && (
          <div className="space-y-1.5 text-sm anim-fade-slide">
            {lbData.top.length === 0 ? (
              <p className="m-0 py-4 text-center text-xs text-[var(--text-dark)]">
                No scores recorded yet. Finish a run to claim the top spot!
              </p>
            ) : (
              lbData.top.map((entry) => {
                const isOwn =
                  lbData.own !== null && entry.rank === lbData.own.rank;
                return (
                  <div
                    key={`${entry.rank}:${entry.username}`}
                    className={`flex items-center justify-between px-2.5 py-1.5 border ${
                      isOwn
                        ? 'bg-[var(--panel)] border-[var(--button-bg)] font-bold'
                        : 'border-[var(--panel)]'
                    }`}
                  >
                    <span className="truncate">
                      #{entry.rank} u/{entry.username}
                    </span>
                    <span className="shrink-0 text-[var(--text-brand)] font-bold">
                      L{entry.levelReached} · {entry.score}
                    </span>
                  </div>
                );
              })
            )}

            {ownOutsideTop && lbData.own && (
              <div className="mt-2 pt-2 border-t-2 border-[var(--tunnel)] flex items-center justify-between px-2.5 py-1.5 bg-[var(--panel)] font-bold">
                <span className="truncate">
                  #{lbData.own.rank} u/{lbData.own.username}
                </span>
                <span className="shrink-0 text-[var(--text-brand)]">
                  L{lbData.own.levelReached} · {lbData.own.score}
                </span>
              </div>
            )}
          </div>
        )}

        {tab === 'feed' && feedData && config.FEED_ENABLED && (
          <div className="space-y-1.5 text-sm">
            {feedData.items.length === 0 ? (
              <p className="m-0 py-4 text-center text-xs text-[var(--text-dark)]">
                No recent runs yet.
              </p>
            ) : (
              feedData.items.map((item, idx) => (
                <div
                  key={`${item.username}:${item.at}:${idx}`}
                  className="px-2.5 py-1.5 border border-[var(--panel)] text-[var(--text-dark)]"
                >
                  <span className="font-bold text-[var(--text-brand)]">
                    u/{item.username}
                  </span>{' '}
                  reached Level {item.level}
                </div>
              ))
            )}
          </div>
        )}
        {extraSections}
      </div>
    </div>
  );
};
