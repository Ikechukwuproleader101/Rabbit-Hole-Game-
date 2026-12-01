import type { GameApi } from './GameApi';
import { serverGameApi } from './ServerGameApi';

export const resolveGameApi = async (): Promise<GameApi> => {
  if (
    import.meta.env.DEV &&
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('local') === '1'
  ) {
    const mod = await import('./LocalGameApi');
    return mod.createLocalGameApi();
  }
  return serverGameApi;
};
