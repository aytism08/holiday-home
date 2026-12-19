const COOLDOWN = 150_000;
const VK_SCRIPT = 'https://cdn.jsdelivr.net/npm/@vkontakte/vk-bridge@2.15.10/dist/index.umd.js';

function attempt(action, timeout = 3500) {
  let timer;
  return Promise.race([
    Promise.resolve().then(action).catch(() => undefined),
    new Promise(resolve => { timer = setTimeout(resolve, timeout); })
  ]).finally(() => clearTimeout(timer));
}

function script(src) {
  return new Promise(resolve => {
    const tag = document.createElement('script');
    const finish = () => { clearTimeout(timer); tag.remove(); resolve(); };
    tag.src = src;
    tag.async = true;
    tag.onload = tag.onerror = finish;
    const timer = setTimeout(finish, 3500);
    document.head.append(tag);
  });
}

export function createPlatform({ namespace = '3kgames', leaderboard = '', yandexSdk } = {}) {
  const memory = new Map();
  const writes = new Map();
  const query = new URLSearchParams(globalThis.location?.search);
  let vk, ya, player, boot, adInFlight, active = false;
  let environment = 'local';
  const storageKey = key => namespace + '__' + key;

  function read(key) {
    const name = storageKey(key);
    if (memory.has(name)) return memory.get(name);
    try { return JSON.parse(globalThis.localStorage?.getItem(name) ?? 'null'); }
    catch { return null; }
  }

  function write(key, value) {
    const name = storageKey(key);
    memory.set(name, value);
    try { globalThis.localStorage?.setItem(name, JSON.stringify(value)); }
    catch { /* In-memory persistence is available for this session. */ }
  }

  const returning = Boolean(read('launch'));
  let sessionStarted = 0;
  let lastInterstitial = 0;

  function init() {
    return boot ??= (async () => {
      sessionStarted = Date.now();
      write('launch', sessionStarted);
      if (query.has('vk_app_id') || query.has('ok_app_id')) {
        environment = 'vk';
        if (!globalThis.vkBridge) await script(VK_SCRIPT);
        const bridge = globalThis.vkBridge?.default ?? globalThis.vkBridge;
        const result = await attempt(() => bridge?.send('VKWebAppInit'));
        if (result?.result !== false && result) {
          vk = bridge;
        }
        return environment;
      }
      const host = globalThis.location?.hostname ?? '';
      const githubPages = /\.github\.io$/i.test(host);
      const embedded = typeof window !== 'undefined' && window.parent !== window;
      if (!globalThis.YaGames && host && (yandexSdk || embedded || !githubPages)) {
        const url = yandexSdk || '/sdk.js';
        await script(url);
      }
      if (globalThis.YaGames || yandexSdk) environment = 'yandex';
      ya = await attempt(() => globalThis.YaGames?.init());
      if (ya) {
        environment = 'yandex';
        player = await attempt(() => ya.getPlayer?.());
      }
      return environment;
    })();
  }

  async function saveData(key, value) {
    const stamp = Math.max(Date.now(), (read(key)?.stamp ?? 0) + 1);
    const record = { stamp, value };
    write(key, record);
    const next = (writes.get(key) ?? Promise.resolve()).then(async () => {
      await init();
      const name = storageKey(key);
      if (vk) await attempt(() => vk.send('VKWebAppStorageSet', { key: name, value: JSON.stringify(record) }));
      if (player) await attempt(() => player.setData({ [name]: record }, true));
    });
    writes.set(key, next);
    await next;
    if (writes.get(key) === next) writes.delete(key);
  }

  async function loadData(key) {
    await init();
    const name = storageKey(key);
    const remote = await attempt(async () => {
      if (vk) {
        const result = await vk.send('VKWebAppStorageGet', { keys: [name] });
        return JSON.parse(result?.keys?.find(entry => entry.key === name)?.value || 'null');
      }
      if (player) return (await player.getData([name]))?.[name];
    });
    const local = read(key);
    if (remote && Number.isFinite(remote.stamp) && (!local || remote.stamp > local.stamp)) {
      write(key, remote);
      return remote.value;
    }
    return local?.value ?? null;
  }

  function playAd(rewarded) {
    if (adInFlight) return Promise.resolve(false);
    adInFlight = (async () => {
      await init();
      if (vk) {
        const result = await attempt(() => vk.send('VKWebAppShowNativeAds', {
          ad_format: rewarded ? 'reward' : 'interstitial'
        }), 180_000);
        return result?.result === true;
      }
      if (ya) {
        let earned = false;
        const method = rewarded ? 'showRewardedVideo' : 'showFullscreenAdv';
        return (await attempt(() => new Promise(resolve => {
          if (!ya.adv?.[method]) { resolve(false); return; }
          ya.adv[method]({ callbacks: {
            onRewarded: () => { earned = true; },
            onClose: shown => resolve(rewarded ? earned : shown === true),
            onOffline: () => resolve(false),
            onError: () => resolve(false)
          } });
        }), 180_000)) ?? false;
      }
      if (environment !== 'local') return false;
      await new Promise(resolve => setTimeout(resolve, 500));
      return true;
    })().finally(() => { adInFlight = null; });
    return adInFlight;
  }

  async function showInterstitial() {
    await init();
    const now = Date.now();
    const previous = Math.max(lastInterstitial, Number(read('interstitial')) || 0);
    if (!returning || adInFlight || now - Math.max(sessionStarted, previous) < COOLDOWN) return false;
    lastInterstitial = now;
    write('interstitial', now);
    return playAd(false);
  }

  async function submitScore(score) {
    if (!Number.isSafeInteger(score) || score < 0) return;
    write('score', Math.max(read('score') || 0, score));
    await init();
    if (leaderboard && ya?.leaderboards) await attempt(async () => {
      if (!ya.isAvailableMethod || await ya.isAvailableMethod('leaderboards.setScore')) {
        await ya.leaderboards.setScore(leaderboard, read('score'));
      }
    });
  }

  async function getLeaderboard() {
    await init();
    if (leaderboard && ya?.leaderboards) {
      const result = await attempt(() => ya.leaderboards.getEntries(leaderboard, { quantityTop: 10 }));
      if (result?.entries?.length) return result.entries.map(entry => ({
        rank: entry.rank, name: entry.player?.publicName || '', score: entry.score
      }));
    }
    const score = read('score');
    return score ? [{ rank: 1, name: '', score, local: true }] : [];
  }

  function getLang() {
    const value = ya?.environment?.i18n?.lang || query.get('vk_language') ||
      query.get('language') || globalThis.navigator?.language || 'en';
    return value.toLowerCase().split(/[-_]/)[0];
  }

  function gameplayStart() {
    if (active) return;
    active = true;
    try { ya?.features?.GameplayAPI?.start(); } catch { /* Optional SDK feature. */ }
  }

  function gameplayStop() {
    if (!active) return;
    active = false;
    try { ya?.features?.GameplayAPI?.stop(); } catch { /* Optional SDK feature. */ }
  }

  function ready() {
    try { ya?.features?.LoadingAPI?.ready(); } catch { /* Optional SDK feature. */ }
  }

  return { init, showInterstitial, showRewarded: () => playAd(true), saveData, loadData,
    submitScore, getLeaderboard, getLang, gameplayStart, gameplayStop, ready };
}
