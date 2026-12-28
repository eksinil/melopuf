/* ============================================================================
   MeloPuf — Main Game Controller, Modes, Customization, i18n & Input Loop
   ============================================================================ */
(function (global) {
  'use strict';

  const I18n = global.MeloI18n;
  const C = global.MeloCatalog;
  const P = global.MeloPhysics;
  const R = global.MeloRenderer;
  const Audio = global.MeloAudio;

  const STORAGE_KEY = 'melopuf_save_v1';
  const DROP_COOLDOWN = 0.50;
  const COMBO_WINDOW = 1.25;
  const MAX_SWAPS = 2;
  const MAX_SHAKES = 2;
  const START_SHAKES = 1;
  const SWAP_RECHARGE_STEP = 1000;
  const SHAKE_RECHARGE_STEP = 1600;

  // ---------- Persistence ----------
  function loadSave() {
    const defaults = {
      lang: 'tr',
      packId: 'bahce',
      faceStyle: 'sirin',
      customLineup: C.PACKS.bahce.items.slice(),
      mode: 'taktik', // 'taktik' | 'saf'
      bestTaktik: 0,
      bestSaf: 0,
      muted: false,
      seenHint: false
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return Object.assign(defaults, parsed);
    } catch (e) {
      return defaults;
    }
  }

  function writeSave(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  // ---------- DOM Elements ----------
  const dom = {
    canvas: document.getElementById('gameCanvas'),
    nextCanvas: document.getElementById('nextCanvas'),
    scoreLabel: document.getElementById('scoreLabel'),
    scoreValue: document.getElementById('scoreValue'),
    bestPill: document.getElementById('bestPill'),
    bestLabel: document.getElementById('bestLabel'),
    bestValue: document.getElementById('bestValue'),
    modeStrip: document.getElementById('modeStrip'),
    modeStripLeft: document.getElementById('modeStripLeft'),
    modeStripRight: document.getElementById('modeStripRight'),
    toastBanner: document.getElementById('toastBanner'),
    touchHint: document.getElementById('touchHint'),
    evoStrip: document.getElementById('evoStrip'),

    btnMenu: document.getElementById('btnMenu'),
    menuModal: document.getElementById('menuModal'),
    menuCustomizeStatus: document.getElementById('menuCustomizeStatus'),
    menuModeStatus: document.getElementById('menuModeStatus'),
    menuLangStatus: document.getElementById('menuLangStatus'),
    menuSoundStatus: document.getElementById('menuSoundStatus'),
    soundSwitchPill: document.getElementById('soundSwitchPill'),
    btnMenuRestart: document.getElementById('btnMenuRestart'),

    btnCustomize: document.getElementById('btnCustomize'),
    btnMode: document.getElementById('btnMode'),
    btnLang: document.getElementById('btnLang'),
    langMiniTag: document.getElementById('langMiniTag'),
    btnSound: document.getElementById('btnSound'),
    soundIcon: document.getElementById('soundIcon'),
    btnRestart: document.getElementById('btnRestart'),
    btnSwap: document.getElementById('btnSwap'),
    btnShake: document.getElementById('btnShake'),
    swapCount: document.getElementById('swapCount'),
    shakeCount: document.getElementById('shakeCount'),
    pureBadge: document.getElementById('pureBadge'),

    // Customize modal
    customizeModal: document.getElementById('customizeModal'),
    packGrid: document.getElementById('packGrid'),
    faceGrid: document.getElementById('faceGrid'),
    slotStrip: document.getElementById('slotStrip'),
    editingSlotLabel: document.getElementById('editingSlotLabel'),
    poolFilters: document.getElementById('poolFilters'),
    itemPoolGrid: document.getElementById('itemPoolGrid'),
    btnRandomizeMix: document.getElementById('btnRandomizeMix'),
    btnResetMix: document.getElementById('btnResetMix'),

    // Mode modal
    modeModal: document.getElementById('modeModal'),
    p1NameInput: document.getElementById('p1NameInput'),
    p2NameInput: document.getElementById('p2NameInput'),
    btnStartDuel: document.getElementById('btnStartDuel'),

    // Language modal
    languageModal: document.getElementById('languageModal'),
    langGrid: document.getElementById('langGrid'),

    // Game Over modal
    gameOverModal: document.getElementById('gameOverModal'),
    overBadge: document.getElementById('overBadge'),
    overTitle: document.getElementById('overTitle'),
    overSubtitle: document.getElementById('overSubtitle'),
    overScoreLabel: document.getElementById('overScoreLabel'),
    overScoreNum: document.getElementById('overScoreNum'),
    newBestChip: document.getElementById('newBestChip'),
    duelSummary: document.getElementById('duelSummary'),
    duelCol1: document.getElementById('duelCol1'),
    duelCol2: document.getElementById('duelCol2'),
    duelP1Name: document.getElementById('duelP1Name'),
    duelP1Score: document.getElementById('duelP1Score'),
    duelP2Name: document.getElementById('duelP2Name'),
    duelP2Score: document.getElementById('duelP2Score'),
    highestFruitCanvas: document.getElementById('highestFruitCanvas'),
    statHighestName: document.getElementById('statHighestName'),
    statBestCombo: document.getElementById('statBestCombo'),
    statMerges: document.getElementById('statMerges'),
    btnOverPrimary: document.getElementById('btnOverPrimary'),
    btnOverSecondary: document.getElementById('btnOverSecondary')
  };

  // ---------- Game State ----------
  const save = loadSave();
  I18n.setLang(save.lang);
  Audio.setMuted(save.muted);

  const state = {
    lineup: C.resolveLineup(save.packId, save.customLineup),
    palette: C.getPaletteForPack(save.packId),
    faceStyle: save.faceStyle,
    mode: save.mode, // 'taktik' | 'saf'
    duel: {
      active: false,
      p1Name: I18n.t('p1Default'),
      p2Name: I18n.t('p2Default'),
      turn: 1, // 1 or 2
      p1Score: 0,
      p2Score: 0,
      overtookNotified: false
    },

    score: 0,
    combo: 0,
    comboTimer: 0,
    bestCombo: 1,
    totalMerges: 0,
    highestTier: 0,
    unlockedTiers: new Set([0, 1, 2, 3, 4]),
    newBestReached: false,

    // Power-ups (Taktik & Duel modes)
    swapsLeft: MAX_SWAPS,
    shakesLeft: START_SHAKES,
    nextSwapMilestone: SWAP_RECHARGE_STEP,
    nextShakeMilestone: SHAKE_RECHARGE_STEP,

    // Dropper
    aimX: P.WORLD_W * 0.5,
    currentTier: 0,
    nextTier: 1,
    dropCooldown: 0,
    readyAnim: 1,
    lastDropTiers: [],

    // UI Customization state
    editingSlot: 0,
    poolCategory: 'all',

    // Pointer interaction
    pointerActive: false,
    pointerId: null,
    keys: { left: false, right: false }
  };

  // Track default player input names so switching languages updates untouched defaults cleanly
  function isDefaultPlayerName(val, key) {
    const trimmed = (val || '').trim();
    if (!trimmed) return true;
    return Object.keys(I18n.UI).some((code) => I18n.UI[code][key] === trimmed);
  }

  // ---------- Localization Applicator ----------
  function applyLanguage(langCode, announce) {
    const meta = I18n.setLang(langCode);
    save.lang = meta.code;
    writeSave(save);

    dom.langMiniTag.textContent = meta.tag;

    // Update all static data-i18n text elements
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      el.textContent = I18n.t(key);
    });

    // Update all static tooltips / aria-labels
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      const txt = I18n.t(key);
      el.setAttribute('title', txt);
      if (el.hasAttribute('aria-label')) {
        el.setAttribute('aria-label', txt);
      }
    });

    // Update duel input placeholders & untouched default names
    dom.p1NameInput.placeholder = I18n.t('p1Placeholder');
    dom.p2NameInput.placeholder = I18n.t('p2Placeholder');
    if (isDefaultPlayerName(dom.p1NameInput.value, 'p1Default')) {
      dom.p1NameInput.value = I18n.t('p1Default');
    }
    if (isDefaultPlayerName(dom.p2NameInput.value, 'p2Default')) {
      dom.p2NameInput.value = I18n.t('p2Default');
    }
    if (!state.duel.active) {
      state.duel.p1Name = dom.p1NameInput.value;
      state.duel.p2Name = dom.p2NameInput.value;
    }

    updateHUD();
    renderEvoStrip();

    if (!dom.customizeModal.classList.contains('hidden')) {
      renderCustomizeModal();
    }
    if (!dom.languageModal.classList.contains('hidden')) {
      renderLanguageModal();
    }

    if (announce) {
      showToast(I18n.t('toastLangChanged', { lang: meta.nativeName }));
    }
  }

  // ---------- Toast System ----------
  let toastTimeout = null;
  function showToast(text) {
    dom.toastBanner.textContent = text;
    dom.toastBanner.classList.add('visible');
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      dom.toastBanner.classList.remove('visible');
    }, 2200);
  }

  // ---------- Physics & Renderer Setup ----------
  const renderer = new R.GameRenderer(dom.canvas);

  const world = new P.PhysicsWorld({
    onBump: (strength) => {
      Audio.playBump(strength);
    },
    onWarningTick: () => {
      Audio.playWarningTick();
    },
    onMerge: (ev) => {
      handleMergeEvent(ev);
    },
    onGameOver: () => {
      handleGameOver();
    }
  });

  // ---------- Weighted Fair Drop RNG (Tiers 0..4 only, harder Suika balance) ----------
  function rollDropTier() {
    // Heavier Tier 3 & 4 drops appear more frequently (especially as score climbs), creating real spatial traps!
    const midBoost = Math.min(6, Math.floor(state.score / 500));
    const weights = [21, 21, 22, 20 + midBoost * 0.5, 16 + midBoost * 0.8];
    const recent = state.lastDropTiers;
    if (recent.length >= 2 && recent[recent.length - 1] === recent[recent.length - 2]) {
      weights[recent[recent.length - 1]] *= 0.35;
    }
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    let chosen = 0;
    for (let i = 0; i < weights.length; i++) {
      r -= weights[i];
      if (r <= 0) {
        chosen = i;
        break;
      }
    }
    recent.push(chosen);
    if (recent.length > 4) recent.shift();
    return chosen;
  }

  function clampAimX(x, tier) {
    const r = C.TIER_RADII[tier];
    return Math.max(P.JAR_LEFT + r + 2, Math.min(P.JAR_RIGHT - r - 2, x));
  }

  // ---------- Merge & Scoring Handler ----------
  function handleMergeEvent(ev) {
    state.totalMerges++;

    // Combo chain logic
    if (state.comboTimer > 0) {
      state.combo++;
    } else {
      state.combo = 1;
    }
    state.comboTimer = COMBO_WINDOW;
    if (state.combo > state.bestCombo) {
      state.bestCombo = state.combo;
    }

    const comboMult = state.combo <= 1 ? 1 : 1 + Math.min(state.combo - 1, 6) * 0.25;
    const basePoints = ev.supernova ? 500 : C.TIER_SCORES[ev.tier];
    const earned = Math.round(basePoints * comboMult);

    state.score += earned;

    // Power-up recharge milestones in Taktik / Duel
    if (state.mode !== 'saf') {
      while (state.score >= state.nextSwapMilestone) {
        state.nextSwapMilestone += SWAP_RECHARGE_STEP;
        if (state.swapsLeft < MAX_SWAPS) {
          state.swapsLeft++;
          showToast(I18n.t('toastSwapEarned'));
        }
      }
      while (state.score >= state.nextShakeMilestone) {
        state.nextShakeMilestone += SHAKE_RECHARGE_STEP;
        if (state.shakesLeft < MAX_SHAKES) {
          state.shakesLeft++;
          showToast(I18n.t('toastShakeEarned'));
        }
      }
    }

    const item = state.lineup[ev.tier];
    const localizedName = I18n.itemName(item.id);
    renderer.spawnMergeFX(
      ev.x,
      ev.y,
      ev.supernova ? 110 : item.radius,
      item.juice || item.primary,
      earned,
      state.combo,
      ev.supernova
    );

    if (ev.supernova) {
      Audio.playCelebration();
      showToast(I18n.t('toastSupernova', { n: I18n.formatNumber(earned) }));
    } else {
      Audio.playMerge(ev.tier, state.combo);

      if (ev.tier > state.highestTier) {
        state.highestTier = ev.tier;
        if (!state.unlockedTiers.has(ev.tier)) {
          state.unlockedTiers.add(ev.tier);
          renderEvoStrip();
          if (ev.tier >= 5) {
            if (ev.tier >= 8) Audio.playCelebration();
            showToast(I18n.t('toastDiscovery', { item: localizedName }));
          }
        }
      }
    }

    // Check best score / duel overtake
    if (!state.duel.active) {
      const bestKey = state.mode === 'saf' ? 'bestSaf' : 'bestTaktik';
      if (state.score > save[bestKey]) {
        const hadPrev = save[bestKey] > 0;
        save[bestKey] = state.score;
        writeSave(save);
        if (hadPrev && !state.newBestReached) {
          state.newBestReached = true;
          showToast(I18n.t('toastNewBest'));
        }
      }
    } else if (state.duel.turn === 2 && !state.duel.overtookNotified && state.score > state.duel.p1Score) {
      state.duel.overtookNotified = true;
      Audio.playCelebration();
      showToast(I18n.t('toastDuelOvertake', { name: state.duel.p2Name }));
    }

    updateHUD();
  }

  // ---------- Game Over & Duel Flow ----------
  function handleGameOver() {
    Audio.playGameOver();

    const highestItem = state.lineup[state.highestTier] || state.lineup[0];
    dom.statHighestName.textContent = I18n.itemName(highestItem.id);
    dom.statBestCombo.textContent = state.bestCombo + 'x';
    dom.statMerges.textContent = I18n.formatNumber(state.totalMerges);

    if (state.duel.active) {
      if (state.duel.turn === 1) {
        state.duel.p1Score = state.score;
        dom.overBadge.textContent = '🤝';
        dom.overTitle.textContent = I18n.t('duelP1DoneTitle', { name: state.duel.p1Name });
        dom.overSubtitle.textContent = I18n.t('duelP1DoneSub', { name: state.duel.p2Name });
        dom.overScoreLabel.textContent = I18n.t('duelPlayerScoreLabel', { name: state.duel.p1Name.toUpperCase() });
        dom.overScoreNum.textContent = I18n.formatNumber(state.score);
        dom.newBestChip.classList.add('hidden');

        dom.duelSummary.classList.remove('hidden');
        dom.duelCol1.classList.remove('winner');
        dom.duelCol2.classList.remove('winner');
        dom.duelP1Name.textContent = state.duel.p1Name;
        dom.duelP1Score.textContent = I18n.formatNumber(state.duel.p1Score);
        dom.duelP2Name.textContent = state.duel.p2Name;
        dom.duelP2Score.textContent = I18n.t('duelUpNext');

        dom.btnOverPrimary.textContent = I18n.t('duelStartP2', { name: state.duel.p2Name });
        dom.btnOverSecondary.textContent = I18n.t('duelEnd');
      } else {
        state.duel.p2Score = state.score;
        const p1 = state.duel.p1Score;
        const p2 = state.duel.p2Score;
        dom.duelSummary.classList.remove('hidden');
        dom.duelP1Name.textContent = state.duel.p1Name;
        dom.duelP1Score.textContent = I18n.formatNumber(p1);
        dom.duelP2Name.textContent = state.duel.p2Name;
        dom.duelP2Score.textContent = I18n.formatNumber(p2);

        dom.duelCol1.classList.toggle('winner', p1 > p2);
        dom.duelCol2.classList.toggle('winner', p2 > p1);

        dom.newBestChip.classList.add('hidden');
        dom.overScoreLabel.textContent = I18n.t('duelDiffLabel');
        dom.overScoreNum.textContent = I18n.t('duelPointsUnit', { n: I18n.formatNumber(Math.abs(p1 - p2)) });

        if (p2 > p1) {
          dom.overBadge.textContent = '🏆';
          dom.overTitle.textContent = I18n.t('duelWinTitle', { name: state.duel.p2Name });
          dom.overSubtitle.textContent = I18n.t('duelWinP2Sub');
          Audio.playCelebration();
        } else if (p1 > p2) {
          dom.overBadge.textContent = '🏆';
          dom.overTitle.textContent = I18n.t('duelWinTitle', { name: state.duel.p1Name });
          dom.overSubtitle.textContent = I18n.t('duelWinP1Sub');
          Audio.playCelebration();
        } else {
          dom.overBadge.textContent = '⚖️';
          dom.overTitle.textContent = I18n.t('duelDrawTitle');
          dom.overSubtitle.textContent = I18n.t('duelDrawSub');
        }

        dom.btnOverPrimary.textContent = I18n.t('duelRematch');
        dom.btnOverSecondary.textContent = I18n.t('backToSolo');
      }
    } else {
      dom.duelSummary.classList.add('hidden');
      dom.overBadge.textContent = state.highestTier >= 9 ? '👑' : '🍉';
      dom.overTitle.textContent = state.highestTier >= 10 ? I18n.t('overTitleEpic') : I18n.t('overTitleFull');
      dom.overSubtitle.textContent = state.highestTier >= 8
        ? I18n.t('overSubGreat')
        : I18n.t('overSubNormal');
      dom.overScoreLabel.textContent = state.mode === 'saf'
        ? I18n.t('overScorePure')
        : I18n.t('overScoreTotal');
      dom.overScoreNum.textContent = I18n.formatNumber(state.score);
      dom.newBestChip.classList.toggle('hidden', !state.newBestReached);
      dom.btnOverPrimary.textContent = I18n.t('playAgain');
      dom.btnOverSecondary.textContent = I18n.t('changeFruitsFaces');
    }

    openModal('gameOverModal');
    R.renderItemToCanvas(dom.highestFruitCanvas, highestItem, state.faceStyle);
  }

  // ---------- Start / Restart Run ----------
  function startNewRun() {
    world.reset();
    renderer.clearFX();

    state.score = 0;
    state.combo = 0;
    state.comboTimer = 0;
    state.bestCombo = 1;
    state.totalMerges = 0;
    state.highestTier = 0;
    state.unlockedTiers = new Set([0, 1, 2, 3, 4]);
    state.newBestReached = false;
    state.lastDropTiers = [];

    state.swapsLeft = MAX_SWAPS;
    state.shakesLeft = START_SHAKES;
    state.nextSwapMilestone = SWAP_RECHARGE_STEP;
    state.nextShakeMilestone = SHAKE_RECHARGE_STEP;

    state.currentTier = rollDropTier();
    state.nextTier = rollDropTier();
    state.aimX = clampAimX(P.WORLD_W * 0.5, state.currentTier);
    state.dropCooldown = 0;
    state.readyAnim = 1;

    closeAllModals();
    updateHUD();
    renderNextPreview();
    renderEvoStrip();
  }

  // ---------- Drop Action ----------
  function performDrop() {
    if (world.gameOver || state.dropCooldown > 0) return;
    if (isAnyModalOpen()) return;

    Audio.init();
    if (!save.seenHint) {
      save.seenHint = true;
      writeSave(save);
      dom.touchHint.classList.add('fade-out');
    }

    const tier = state.currentTier;
    if (tier > state.highestTier) {
      state.highestTier = tier;
    }
    const r = C.TIER_RADII[tier];
    const dropX = clampAimX(state.aimX, tier);
    const dropY = Math.max(P.DROP_Y, 34 + r * 0.88);
    world.spawnFruit(tier, dropX, dropY, {
      vy: 42,
      omega: (Math.random() - 0.5) * 0.55
    });

    Audio.playDrop();
    renderer.triggerCloudHappy();

    state.currentTier = state.nextTier;
    state.nextTier = rollDropTier();
    state.aimX = clampAimX(state.aimX, state.currentTier);
    state.dropCooldown = DROP_COOLDOWN;
    state.readyAnim = 0;

    renderNextPreview();
  }

  // ---------- Power-ups ----------
  function useSwap() {
    if (world.gameOver || state.mode === 'saf' || state.swapsLeft <= 0 || state.dropCooldown > 0) return;
    Audio.init();
    const tmp = state.currentTier;
    state.currentTier = state.nextTier;
    state.nextTier = tmp;
    state.aimX = clampAimX(state.aimX, state.currentTier);
    state.swapsLeft--;
    state.readyAnim = 0.55;
    Audio.playSwap();
    renderNextPreview();
    updateHUD();
  }

  function useShake() {
    if (world.gameOver || state.mode === 'saf' || state.shakesLeft <= 0 || world.bodies.length === 0) return;
    Audio.init();
    state.shakesLeft--;
    world.applyJarShake();
    Audio.playShake();
    updateHUD();
  }

  // ---------- Visual Theme & HUD Updates ----------
  function applyVisualPack() {
    state.lineup = C.resolveLineup(save.packId, save.customLineup);
    state.palette = C.getPaletteForPack(save.packId);
    state.faceStyle = save.faceStyle;

    document.body.classList.remove('theme-bahce', 'theme-tropik', 'theme-pastane');
    document.body.classList.add(C.getThemeClassForPack(save.packId));

    renderNextPreview();
    renderEvoStrip();
  }

  function updateHUD() {
    dom.scoreValue.textContent = I18n.formatNumber(state.score);

    if (state.duel.active) {
      const currentName = state.duel.turn === 1 ? state.duel.p1Name : state.duel.p2Name;
      dom.scoreLabel.textContent = currentName.toUpperCase();
      dom.bestLabel.textContent = state.duel.turn === 1 ? I18n.t('turn') : I18n.t('target');
      dom.bestValue.textContent = state.duel.turn === 1
        ? '1 / 2'
        : I18n.formatNumber(state.duel.p1Score);

      dom.modeStrip.classList.remove('hidden');
      dom.modeStripLeft.textContent = I18n.t('duelTurnBar', { name: currentName });
      if (state.duel.turn === 1) {
        dom.modeStripRight.textContent = I18n.t('duelP1Setting');
        dom.modeStripRight.classList.remove('beaten');
      } else {
        const diff = state.duel.p1Score - state.score;
        if (diff >= 0) {
          dom.modeStripRight.textContent = I18n.t('duelNeedMore', { n: I18n.formatNumber(diff + 1) });
          dom.modeStripRight.classList.remove('beaten');
        } else {
          dom.modeStripRight.textContent = I18n.t('duelLeading', { n: I18n.formatNumber(Math.abs(diff)) });
          dom.modeStripRight.classList.add('beaten');
        }
      }
    } else {
      dom.scoreLabel.textContent = I18n.t('score');
      dom.bestLabel.textContent = state.mode === 'saf' ? I18n.t('pureBest') : I18n.t('best');
      const bestVal = state.mode === 'saf' ? save.bestSaf : save.bestTaktik;
      dom.bestValue.textContent = I18n.formatNumber(bestVal);
      dom.modeStrip.classList.add('hidden');
    }

    const isSaf = state.mode === 'saf';
    dom.btnSwap.classList.toggle('hidden', isSaf);
    dom.btnShake.classList.toggle('hidden', isSaf);
    dom.pureBadge.classList.toggle('hidden', !isSaf);

    dom.swapCount.textContent = String(state.swapsLeft);
    dom.shakeCount.textContent = String(state.shakesLeft);
    dom.btnSwap.disabled = state.swapsLeft <= 0;
    dom.btnShake.disabled = state.shakesLeft <= 0;

    dom.soundIcon.textContent = save.muted ? '🔇' : '🔊';
    updateMenuStatus();
  }

  function updateMenuStatus() {
    const packKey = 'pack_' + (save.packId || 'bahce') + '_name';
    const faceKey = 'face_' + (save.faceStyle || 'sirin');
    dom.menuCustomizeStatus.textContent = I18n.t(packKey) + ' • ' + I18n.t(faceKey);

    if (state.duel.active) {
      dom.menuModeStatus.textContent = I18n.t('modeDuelTitle');
    } else if (state.mode === 'saf') {
      dom.menuModeStatus.textContent = I18n.t('modeSafTitle');
    } else {
      dom.menuModeStatus.textContent = I18n.t('modeTaktikTitle');
    }

    const langMeta = I18n.getLangMeta(I18n.getLang());
    dom.menuLangStatus.textContent = langMeta.nativeName;
    dom.langMiniTag.textContent = langMeta.tag;

    const soundLabel = save.muted ? I18n.t('soundOff') : I18n.t('soundOn');
    dom.menuSoundStatus.textContent = soundLabel;
    dom.soundSwitchPill.textContent = soundLabel;
    dom.soundSwitchPill.classList.toggle('on', !save.muted);
  }

  function renderNextPreview() {
    const item = state.lineup[state.nextTier];
    R.renderItemToCanvas(dom.nextCanvas, item, state.faceStyle);
  }

  function renderEvoStrip() {
    dom.evoStrip.innerHTML = '';
    state.lineup.forEach((item, idx) => {
      const itemTitle = I18n.itemName(item.id);
      const node = document.createElement('div');
      node.className = 'evo-node' +
        (state.unlockedTiers.has(idx) ? ' unlocked' : '') +
        (idx === state.highestTier && idx >= 5 ? ' latest' : '');
      node.title = I18n.t('toastEvoDetail', {
        tier: idx + 1,
        item: itemTitle,
        score: item.score
      });

      const cv = document.createElement('canvas');
      cv.width = 28;
      cv.height = 28;
      node.appendChild(cv);

      node.addEventListener('click', () => {
        showToast(I18n.t('toastEvoDetail', {
          tier: idx + 1,
          item: itemTitle,
          score: item.score
        }));
      });

      dom.evoStrip.appendChild(node);
      R.renderItemToCanvas(cv, item, state.faceStyle);
    });
  }

  // ---------- Modal Helpers ----------
  function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
  }

  function closeAllModals() {
    dom.menuModal.classList.add('hidden');
    dom.customizeModal.classList.add('hidden');
    dom.modeModal.classList.add('hidden');
    dom.languageModal.classList.add('hidden');
    dom.gameOverModal.classList.add('hidden');
  }

  function isAnyModalOpen() {
    return (
      !dom.menuModal.classList.contains('hidden') ||
      !dom.customizeModal.classList.contains('hidden') ||
      !dom.modeModal.classList.contains('hidden') ||
      !dom.languageModal.classList.contains('hidden') ||
      !dom.gameOverModal.classList.contains('hidden')
    );
  }

  // ---------- Language Modal Renderer ----------
  function renderLanguageModal() {
    dom.langGrid.innerHTML = '';
    const activeCode = I18n.getLang();

    I18n.LANGUAGES.forEach((lang) => {
      const btn = document.createElement('button');
      btn.className = 'lang-card' + (lang.code === activeCode ? ' active' : '');
      btn.innerHTML =
        '<span class="lang-code-badge">' + lang.tag + '</span>' +
        '<span class="lang-native">' + lang.nativeName + '</span>';

      btn.addEventListener('click', () => {
        applyLanguage(lang.code, true);
        Audio.playSwap();
      });

      dom.langGrid.appendChild(btn);
    });
  }

  // ---------- Customization Modal Renderer ----------
  function renderCustomizeModal() {
    // 1. Pack cards
    dom.packGrid.innerHTML = '';
    const packEntries = [
      { id: 'bahce',   emoji: '🍉', name: I18n.t('pack_bahce_name'),   sub: I18n.t('pack_bahce_sub') },
      { id: 'tropik',  emoji: '🍍', name: I18n.t('pack_tropik_name'),  sub: I18n.t('pack_tropik_sub') },
      { id: 'pastane', emoji: '🎂', name: I18n.t('pack_pastane_name'), sub: I18n.t('pack_pastane_sub') },
      { id: 'ozel',    emoji: '✨', name: I18n.t('pack_ozel_name'),    sub: I18n.t('pack_ozel_sub') }
    ];
    packEntries.forEach((pk) => {
      const btn = document.createElement('button');
      btn.className = 'pack-card' + (save.packId === pk.id ? ' active' : '');
      btn.innerHTML =
        '<span class="pack-emoji">' + pk.emoji + '</span>' +
        '<div class="pack-meta"><strong>' + pk.name + '</strong><span>' + pk.sub + '</span></div>';
      btn.addEventListener('click', () => {
        save.packId = pk.id;
        if (pk.id !== 'ozel' && C.PACKS[pk.id]) {
          save.customLineup = C.PACKS[pk.id].items.slice();
        }
        writeSave(save);
        applyVisualPack();
        renderCustomizeModal();
      });
      dom.packGrid.appendChild(btn);
    });

    // 2. Face style cards with live illustrated preview
    dom.faceGrid.innerHTML = '';
    const sampleItem = state.lineup[7] || state.lineup[0];
    Object.keys(C.FACE_STYLES).forEach((fid) => {
      const btn = document.createElement('button');
      btn.className = 'face-card' + (save.faceStyle === fid ? ' active' : '');

      const cv = document.createElement('canvas');
      cv.width = 42;
      cv.height = 42;
      const lbl = document.createElement('strong');
      lbl.textContent = I18n.t('face_' + fid);

      btn.appendChild(cv);
      btn.appendChild(lbl);
      btn.addEventListener('click', () => {
        save.faceStyle = fid;
        writeSave(save);
        applyVisualPack();
        renderCustomizeModal();
      });
      dom.faceGrid.appendChild(btn);
      R.renderItemToCanvas(cv, sampleItem, fid);
    });

    // 3. 11-Slot Custom Lineup Strip
    dom.slotStrip.innerHTML = '';
    state.lineup.forEach((item, idx) => {
      const itemLabel = I18n.itemName(item.id);
      const btn = document.createElement('button');
      btn.className = 'slot-btn' + (state.editingSlot === idx ? ' selected' : '');

      const num = document.createElement('span');
      num.className = 'slot-num';
      num.textContent = String(idx + 1);

      const cv = document.createElement('canvas');
      cv.width = 36;
      cv.height = 36;

      const nm = document.createElement('span');
      nm.className = 'slot-name';
      nm.textContent = itemLabel;

      btn.appendChild(num);
      btn.appendChild(cv);
      btn.appendChild(nm);

      btn.addEventListener('click', () => {
        state.editingSlot = idx;
        renderCustomizeModal();
      });

      dom.slotStrip.appendChild(btn);
      R.renderItemToCanvas(cv, item, save.faceStyle);
    });

    const curSlotItem = state.lineup[state.editingSlot];
    dom.editingSlotLabel.innerHTML = I18n.t('selectedSlot', {
      num: state.editingSlot + 1,
      name: I18n.itemName(curSlotItem.id)
    });

    // 4. Filterable 33-Item Pool Grid
    dom.itemPoolGrid.innerHTML = '';
    const activeIds = state.lineup.map((x) => x.id);

    C.ALL_ITEM_IDS.forEach((itemId) => {
      const item = C.getItemById(itemId);
      if (state.poolCategory !== 'all' && item.category !== state.poolCategory) return;

      const usedAt = activeIds.indexOf(itemId);
      const btn = document.createElement('button');
      btn.className = 'pool-item-btn' + (usedAt >= 0 ? ' in-use' : '');

      if (usedAt >= 0) {
        const tag = document.createElement('span');
        tag.className = 'pool-tier-tag';
        tag.textContent = '#' + (usedAt + 1);
        btn.appendChild(tag);
      }

      const cv = document.createElement('canvas');
      cv.width = 38;
      cv.height = 38;
      const lbl = document.createElement('span');
      lbl.textContent = I18n.itemName(itemId);

      btn.appendChild(cv);
      btn.appendChild(lbl);

      btn.addEventListener('click', () => {
        const nextArr = state.lineup.map((x) => x.id);
        const existingIdx = nextArr.indexOf(itemId);
        if (existingIdx >= 0 && existingIdx !== state.editingSlot) {
          const prev = nextArr[state.editingSlot];
          nextArr[state.editingSlot] = itemId;
          nextArr[existingIdx] = prev;
        } else {
          nextArr[state.editingSlot] = itemId;
        }
        save.packId = 'ozel';
        save.customLineup = nextArr;
        writeSave(save);
        applyVisualPack();
        state.editingSlot = (state.editingSlot + 1) % 11;
        renderCustomizeModal();
      });

      dom.itemPoolGrid.appendChild(btn);
      R.renderItemToCanvas(cv, item, save.faceStyle);
    });
  }

  // ---------- Mode Modal Renderer ----------
  function renderModeModal() {
    dom.modeModal.querySelectorAll('.mode-card[data-mode]').forEach((card) => {
      const m = card.getAttribute('data-mode');
      card.classList.toggle('active', !state.duel.active && state.mode === m);
    });
  }

  // ---------- Input Handling (Smooth Mobile Touch + Mouse + Keyboard) ----------
  function clientXToWorldX(clientX) {
    const rect = dom.canvas.getBoundingClientRect();
    const ratio = (clientX - rect.left) / rect.width;
    return ratio * P.WORLD_W;
  }

  dom.canvas.addEventListener('pointerdown', (e) => {
    if (isAnyModalOpen() || world.gameOver) return;
    Audio.init();
    state.pointerActive = true;
    state.pointerId = e.pointerId;
    if (dom.canvas.setPointerCapture) {
      try { dom.canvas.setPointerCapture(e.pointerId); } catch (err) {}
    }
    state.aimX = clampAimX(clientXToWorldX(e.clientX), state.currentTier);
  });

  dom.canvas.addEventListener('pointermove', (e) => {
    if (isAnyModalOpen() || world.gameOver) return;
    if (state.pointerActive && e.pointerId === state.pointerId) {
      state.aimX = clampAimX(clientXToWorldX(e.clientX), state.currentTier);
    } else if (e.pointerType === 'mouse') {
      state.aimX = clampAimX(clientXToWorldX(e.clientX), state.currentTier);
    }
  });

  dom.canvas.addEventListener('pointerup', (e) => {
    if (!state.pointerActive || e.pointerId !== state.pointerId) return;
    state.pointerActive = false;
    state.pointerId = null;
    state.aimX = clampAimX(clientXToWorldX(e.clientX), state.currentTier);
    performDrop();
  });

  dom.canvas.addEventListener('pointercancel', () => {
    state.pointerActive = false;
    state.pointerId = null;
  });

  window.addEventListener('keydown', (e) => {
    if (isAnyModalOpen()) {
      if (e.key === 'Escape') closeAllModals();
      return;
    }
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      state.keys.left = true;
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      state.keys.right = true;
    } else if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 'Enter') {
      e.preventDefault();
      performDrop();
    } else if (e.key === 's' || e.key === 'S') {
      useSwap();
    } else if (e.key === 'x' || e.key === 'X') {
      useShake();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') state.keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') state.keys.right = false;
  });

  // ---------- UI Button Bindings ----------
  function openCustomize() {
    closeModal('menuModal');
    openModal('customizeModal');
    renderCustomizeModal();
  }

  dom.btnMenu.addEventListener('click', () => {
    updateMenuStatus();
    openModal('menuModal');
  });

  dom.btnCustomize.addEventListener('click', openCustomize);

  dom.btnMode.addEventListener('click', () => {
    closeModal('menuModal');
    renderModeModal();
    openModal('modeModal');
  });

  dom.btnLang.addEventListener('click', () => {
    closeModal('menuModal');
    openModal('languageModal');
    renderLanguageModal();
  });

  dom.btnSound.addEventListener('click', () => {
    save.muted = !save.muted;
    Audio.setMuted(save.muted);
    writeSave(save);
    updateHUD();
    if (!save.muted) Audio.playSwap();
  });

  function triggerRestart() {
    if (state.duel.active) {
      state.duel.turn = 1;
      state.duel.p1Score = 0;
      state.duel.p2Score = 0;
      state.duel.overtookNotified = false;
    }
    startNewRun();
  }

  dom.btnRestart.addEventListener('click', triggerRestart);
  dom.btnMenuRestart.addEventListener('click', triggerRestart);

  dom.btnSwap.addEventListener('click', useSwap);
  dom.btnShake.addEventListener('click', useShake);

  // Close modal buttons & backdrop click
  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeModal(btn.getAttribute('data-close'));
    });
  });

  [dom.menuModal, dom.customizeModal, dom.modeModal, dom.languageModal].forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.classList.add('hidden');
    });
  });

  // Pool category filter pills
  dom.poolFilters.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-pill');
    if (!btn) return;
    state.poolCategory = btn.getAttribute('data-cat');
    dom.poolFilters.querySelectorAll('.filter-pill').forEach((p) => {
      p.classList.toggle('active', p === btn);
    });
    renderCustomizeModal();
  });

  // Randomize & Reset custom lineup
  dom.btnRandomizeMix.addEventListener('click', () => {
    const shuffled = C.ALL_ITEM_IDS.slice().sort(() => Math.random() - 0.5);
    save.packId = 'ozel';
    save.customLineup = shuffled.slice(0, 11);
    writeSave(save);
    applyVisualPack();
    renderCustomizeModal();
    Audio.playSwap();
  });

  dom.btnResetMix.addEventListener('click', () => {
    save.packId = 'bahce';
    save.customLineup = C.PACKS.bahce.items.slice();
    writeSave(save);
    applyVisualPack();
    renderCustomizeModal();
  });

  // Solo mode switches
  dom.modeModal.querySelectorAll('.mode-card[data-mode]').forEach((card) => {
    card.addEventListener('click', () => {
      const m = card.getAttribute('data-mode');
      state.duel.active = false;
      state.mode = m;
      save.mode = m;
      writeSave(save);
      startNewRun();
      showToast(m === 'saf' ? I18n.t('toastPureActive') : I18n.t('toastTaktikActive'));
    });
  });

  // Start 2P Duel
  dom.btnStartDuel.addEventListener('click', () => {
    const p1 = (dom.p1NameInput.value || '').trim() || I18n.t('p1Default');
    const p2 = (dom.p2NameInput.value || '').trim() || I18n.t('p2Default');
    state.duel.active = true;
    state.duel.p1Name = p1;
    state.duel.p2Name = p2;
    state.duel.turn = 1;
    state.duel.p1Score = 0;
    state.duel.p2Score = 0;
    state.duel.overtookNotified = false;
    state.mode = 'taktik';
    startNewRun();
    showToast(I18n.t('toastDuelStart', { name: p1 }));
  });

  // Game Over Modal buttons
  dom.btnOverPrimary.addEventListener('click', () => {
    if (state.duel.active) {
      if (state.duel.turn === 1) {
        state.duel.turn = 2;
        state.duel.overtookNotified = false;
        startNewRun();
        showToast(I18n.t('toastDuelTurn2', { name: state.duel.p2Name }));
      } else {
        const prevP1 = state.duel.p1Name;
        state.duel.p1Name = state.duel.p2Name;
        state.duel.p2Name = prevP1;
        state.duel.turn = 1;
        state.duel.p1Score = 0;
        state.duel.p2Score = 0;
        state.duel.overtookNotified = false;
        startNewRun();
        showToast(I18n.t('toastRematch', { name: state.duel.p1Name }));
      }
    } else {
      startNewRun();
    }
  });

  dom.btnOverSecondary.addEventListener('click', () => {
    if (state.duel.active) {
      state.duel.active = false;
      state.mode = save.mode;
      startNewRun();
    } else {
      closeModal('gameOverModal');
      openCustomize();
    }
  });

  // ---------- Fixed-Timestep Main Loop ----------
  const FIXED_DT = 1 / 60;
  let lastTime = performance.now();
  let accumulator = 0;

  function tick(now) {
    const rawDt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;

    if (!world.gameOver && !isAnyModalOpen()) {
      const moveSpeed = 290;
      if (state.keys.left) {
        state.aimX = clampAimX(state.aimX - moveSpeed * rawDt, state.currentTier);
      }
      if (state.keys.right) {
        state.aimX = clampAimX(state.aimX + moveSpeed * rawDt, state.currentTier);
      }
    }

    if (state.dropCooldown > 0) {
      state.dropCooldown = Math.max(0, state.dropCooldown - rawDt);
    } else if (state.readyAnim < 1) {
      state.readyAnim = Math.min(1, state.readyAnim + rawDt * 7.5);
    }

    if (state.comboTimer > 0) {
      state.comboTimer = Math.max(0, state.comboTimer - rawDt);
      if (state.comboTimer === 0) state.combo = 0;
    }

    accumulator += rawDt;
    while (accumulator >= FIXED_DT) {
      world.step(FIXED_DT);
      accumulator -= FIXED_DT;
    }

    renderer.updateFX(rawDt);
    renderer.render({
      world: world,
      lineup: state.lineup,
      faceStyle: state.faceStyle,
      palette: state.palette,
      aimX: state.aimX,
      currentTier: state.currentTier,
      dropCooldown: state.dropCooldown,
      readyAnim: state.readyAnim
    });

    requestAnimationFrame(tick);
  }

  window.addEventListener('resize', () => {
    renderer.resize();
  });

  // ---------- Boot ----------
  if (save.seenHint) {
    dom.touchHint.classList.add('fade-out');
  }
  applyVisualPack();
  applyLanguage(save.lang, false);
  startNewRun();
  renderer.resize();
  requestAnimationFrame(tick);

  // Register offline Service Worker cleanly when hosted over HTTP/HTTPS (PWA on iPhone & Android)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})(window);
