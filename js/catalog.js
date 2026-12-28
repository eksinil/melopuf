/* ============================================================================
   MeloPuf — Item Catalog, Curated Packs, Custom Lineup & Face Styles
   24+ handcrafted canvas-rendered fruits & treats with distinctive visuals
   ============================================================================ */
(function (global) {
  'use strict';

  // Tighter Suika-calibrated radii for a 400 x 456 usable jar:
  // Mid-to-large tiers fill space briskly; Tier 11 diameter (244) = 61% of jar width!
  const TIER_RADII = [16, 22.5, 30, 37, 46, 57, 67, 79, 91, 106, 122];

  // Realistic 3D volumetric fruit weights (~r^3 progression):
  // Big fruits effortlessly push small fruits; tiny fruits barely budge heavy ones!
  const TIER_WEIGHTS = [1, 2.8, 7, 15, 32, 70, 130, 230, 390, 680, 1150];

  // Classic triangular progression scoring (plus chain combo bonuses in app.js)
  const TIER_SCORES = [2, 6, 12, 20, 32, 46, 64, 88, 116, 152, 200];

  // 24 distinct illustrated items usable in packs or custom mix
  const ITEMS = {
    // --- BAHÇE MEYVELERİ ---
    yaban_mersini: {
      id: 'yaban_mersini',
      name: 'Yaban Mersini',
      category: 'bahce',
      primary: '#4E6BE0',
      light: '#88A3FF',
      dark: '#2D439E',
      stroke: '#24347D',
      cheek: '#FF9BB8',
      juice: '#6380F0',
      accent: 'crown_blueberry'
    },
    kiraz: {
      id: 'kiraz',
      name: 'Kiraz',
      category: 'bahce',
      primary: '#E63956',
      light: '#FF7D93',
      dark: '#A81C36',
      stroke: '#7E1328',
      cheek: '#FFB3C1',
      juice: '#FF4B6B',
      accent: 'stem_cherry'
    },
    cilek: {
      id: 'cilek',
      name: 'Çilek',
      category: 'bahce',
      primary: '#FF4C68',
      light: '#FF8DA0',
      dark: '#C92643',
      stroke: '#961931',
      cheek: '#FFC4CF',
      juice: '#FF5C77',
      accent: 'strawberry_seeds'
    },
    incir: {
      id: 'incir',
      name: 'İncir',
      category: 'bahce',
      primary: '#8B4BA8',
      light: '#C184DC',
      dark: '#5C2977',
      stroke: '#441C5A',
      cheek: '#FF9EC7',
      juice: '#A462C2',
      accent: 'fig_top'
    },
    mandalina: {
      id: 'mandalina',
      name: 'Mandalina',
      category: 'bahce',
      primary: '#FF8E24',
      light: '#FFC266',
      dark: '#CC5D08',
      stroke: '#994202',
      cheek: '#FF6B7A',
      juice: '#FFA138',
      accent: 'citrus_leaf'
    },
    kivi: {
      id: 'kivi',
      name: 'Kivi',
      category: 'bahce',
      primary: '#7BC943',
      light: '#B5EE7A',
      dark: '#4F9422',
      stroke: '#6B4E2E',
      cheek: '#FF98A8',
      juice: '#8BD952',
      accent: 'kiwi_ring'
    },
    elma: {
      id: 'elma',
      name: 'Elma',
      category: 'bahce',
      primary: '#E83645',
      light: '#FF7D80',
      dark: '#AD1928',
      stroke: '#7D101B',
      cheek: '#FFC1A6',
      juice: '#F24957',
      accent: 'apple_stem'
    },
    armut: {
      id: 'armut',
      name: 'Armut',
      category: 'bahce',
      primary: '#C4D942',
      light: '#E7F584',
      dark: '#8DA61F',
      stroke: '#637810',
      cheek: '#FF9B9B',
      juice: '#D1E456',
      accent: 'pear_stem'
    },
    seftali: {
      id: 'seftali',
      name: 'Şeftali',
      category: 'bahce',
      primary: '#FF968E',
      light: '#FFD0B0',
      dark: '#E06262',
      stroke: '#B34347',
      cheek: '#FF6B88',
      juice: '#FFA69E',
      accent: 'peach_blush'
    },
    kavun: {
      id: 'kavun',
      name: 'Kavun',
      category: 'bahce',
      primary: '#ADE077',
      light: '#D8F5AD',
      dark: '#79B046',
      stroke: '#53802A',
      cheek: '#FF9AA8',
      juice: '#BCE889',
      accent: 'melon_net'
    },
    karpuz: {
      id: 'karpuz',
      name: 'Karpuz',
      category: 'bahce',
      primary: '#31A85B',
      light: '#6BE090',
      dark: '#1D743D',
      stroke: '#14552B',
      cheek: '#FF869E',
      juice: '#FF5468',
      accent: 'watermelon_stripes'
    },

    // --- TROPİK & EGZOTİK ---
    ahududu: {
      id: 'ahududu',
      name: 'Ahududu',
      category: 'tropik',
      primary: '#E03878',
      light: '#FF82B0',
      dark: '#A31B50',
      stroke: '#781039',
      cheek: '#FFC2D9',
      juice: '#F04E8A',
      accent: 'berry_bumps'
    },
    misket_limonu: {
      id: 'misket_limonu',
      name: 'Lime',
      category: 'tropik',
      primary: '#80D632',
      light: '#C2F77C',
      dark: '#4F9914',
      stroke: '#356E09',
      cheek: '#FF9AA8',
      juice: '#93E645',
      accent: 'citrus_leaf'
    },
    lici: {
      id: 'lici',
      name: 'Liçi',
      category: 'tropik',
      primary: '#F06A8A',
      light: '#FFA8BD',
      dark: '#BA3A5B',
      stroke: '#8A233E',
      cheek: '#FFE0A3',
      juice: '#FF82A0',
      accent: 'lychee_dots'
    },
    carkifelek: {
      id: 'carkifelek',
      name: 'Çarkıfelek',
      category: 'tropik',
      primary: '#9C3B82',
      light: '#D476BA',
      dark: '#691E56',
      stroke: '#4B123D',
      cheek: '#FFC46B',
      juice: '#B54E9A',
      accent: 'passion_spots'
    },
    yildiz_meyvesi: {
      id: 'yildiz_meyvesi',
      name: 'Yıldız Meyvesi',
      category: 'tropik',
      primary: '#F5C831',
      light: '#FFF08F',
      dark: '#C99610',
      stroke: '#946B05',
      cheek: '#FF8B8B',
      juice: '#FFD84F',
      accent: 'star_ribs'
    },
    mango: {
      id: 'mango',
      name: 'Mango',
      category: 'tropik',
      primary: '#FF8A2B',
      light: '#FFE066',
      dark: '#DE4B26',
      stroke: '#A33015',
      cheek: '#FF6B7B',
      juice: '#FFA43B',
      accent: 'mango_blush'
    },
    ejder: {
      id: 'ejder',
      name: 'Ejder Meyvesi',
      category: 'tropik',
      primary: '#EB3B88',
      light: '#FF85BA',
      dark: '#B01C5E',
      stroke: '#7F1143',
      cheek: '#FFD17A',
      juice: '#F7549B',
      accent: 'dragon_scales'
    },
    nar: {
      id: 'nar',
      name: 'Nar',
      category: 'tropik',
      primary: '#CC2B44',
      light: '#F56E80',
      dark: '#8F1429',
      stroke: '#660C1C',
      cheek: '#FFB5A8',
      juice: '#E03852',
      accent: 'pomegranate_crown'
    },
    ananas: {
      id: 'ananas',
      name: 'Ananas',
      category: 'tropik',
      primary: '#F4B82A',
      light: '#FFE27A',
      dark: '#C48110',
      stroke: '#8F5906',
      cheek: '#FF8378',
      juice: '#FFCA42',
      accent: 'pineapple_diamond'
    },
    hindistan_cevizi: {
      id: 'hindistan_cevizi',
      name: 'Hindistan Cevizi',
      category: 'tropik',
      primary: '#915C3F',
      light: '#C48B68',
      dark: '#5E3622',
      stroke: '#422415',
      cheek: '#FF989E',
      juice: '#F7EFE6',
      accent: 'coconut_flower'
    },
    altin_karpuz: {
      id: 'altin_karpuz',
      name: 'Altın Karpuz',
      category: 'tropik',
      primary: '#F2C12E',
      light: '#FFF199',
      dark: '#C48D10',
      stroke: '#8A5F04',
      cheek: '#FF7E8A',
      juice: '#FFD64F',
      accent: 'golden_melon_stripes'
    },

    // --- TATLI PASTANE ---
    bonbon: {
      id: 'bonbon',
      name: 'Bonbon',
      category: 'pastane',
      primary: '#57C4F5',
      light: '#B3EAFF',
      dark: '#288EC4',
      stroke: '#1B6894',
      cheek: '#FF9EBA',
      juice: '#72D3FF',
      accent: 'candy_swirl'
    },
    makaron: {
      id: 'makaron',
      name: 'Makaron',
      category: 'pastane',
      primary: '#FF9AB5',
      light: '#FFD4E0',
      dark: '#D96484',
      stroke: '#A6415D',
      cheek: '#FF6B8A',
      juice: '#FFADC4',
      accent: 'macaron_band'
    },
    kurabiye: {
      id: 'kurabiye',
      name: 'Kurabiye',
      category: 'pastane',
      primary: '#D99B56',
      light: '#F2C98E',
      dark: '#A66B2C',
      stroke: '#754718',
      cheek: '#FF9494',
      juice: '#E3AC6B',
      accent: 'cookie_chips'
    },
    donut: {
      id: 'donut',
      name: 'Donut',
      category: 'pastane',
      primary: '#F0B66E',
      light: '#FFE0B0',
      dark: '#C78438',
      stroke: '#8F5A1F',
      cheek: '#FF6F91',
      juice: '#FF85AC',
      accent: 'donut_icing'
    },
    cupcake: {
      id: 'cupcake',
      name: 'Cupcake',
      category: 'pastane',
      primary: '#C08BF5',
      light: '#E3C4FF',
      dark: '#8C54C7',
      stroke: '#643596',
      cheek: '#FF9BB8',
      juice: '#CFA2FF',
      accent: 'cupcake_cherry'
    },
    pankek: {
      id: 'pankek',
      name: 'Pankek',
      category: 'pastane',
      primary: '#E5A247',
      light: '#FFD185',
      dark: '#B5721C',
      stroke: '#804D0D',
      cheek: '#FF8A8A',
      juice: '#F2B45C',
      accent: 'pancake_butter'
    },
    waffle: {
      id: 'waffle',
      name: 'Waffle',
      category: 'pastane',
      primary: '#DDA042',
      light: '#F7CD7C',
      dark: '#AB6E1A',
      stroke: '#7A4C0C',
      cheek: '#FF8C94',
      juice: '#EBAD4F',
      accent: 'waffle_grid'
    },
    moci: {
      id: 'moci',
      name: 'Matcha Moçi',
      category: 'pastane',
      primary: '#8BE0A4',
      light: '#C9FAD7',
      dark: '#55B071',
      stroke: '#36804D',
      cheek: '#FF99AD',
      juice: '#A0EBBA',
      accent: 'mochi_leaf'
    },
    dondurma: {
      id: 'dondurma',
      name: 'Dondurma',
      category: 'pastane',
      primary: '#FF94C2',
      light: '#FFD1E6',
      dark: '#D45B91',
      stroke: '#9E3967',
      cheek: '#FF6482',
      juice: '#FFA8CE',
      accent: 'icecream_sprinkles'
    },
    cheesecake: {
      id: 'cheesecake',
      name: 'Meyveli Tart',
      category: 'pastane',
      primary: '#FFE08A',
      light: '#FFF5CC',
      dark: '#D6A83A',
      stroke: '#9C751D',
      cheek: '#FF8D99',
      juice: '#FFEA9E',
      accent: 'tart_rim'
    },
    pasta: {
      id: 'pasta',
      name: 'Kutlama Pastası',
      category: 'pastane',
      primary: '#FFF0D6',
      light: '#FFFFFF',
      dark: '#E5C69A',
      stroke: '#B38552',
      cheek: '#FF8FA8',
      juice: '#FF7EA5',
      accent: 'cake_candle'
    }
  };

  // Curated 11-tier Packs
  const PACKS = {
    bahce: {
      id: 'bahce',
      name: 'Bahçe Meyveleri',
      subtitle: 'Klasik taze meyve zinciri',
      emoji: '🍉',
      themeClass: 'theme-bahce',
      palette: {
        jarFill: 'rgba(255, 252, 245, 0.76)',
        jarRim: '#D99352',
        jarRimDark: '#B36C2F',
        jarGlow: 'rgba(255, 255, 255, 0.65)',
        guideColor: 'rgba(189, 114, 52, 0.36)',
        cloudBody: '#FFFDF8',
        cloudStroke: '#D8A476',
        cloudCheek: '#FF9EA8'
      },
      items: [
        'yaban_mersini', 'kiraz', 'cilek', 'incir', 'mandalina',
        'kivi', 'elma', 'armut', 'seftali', 'kavun', 'karpuz'
      ]
    },
    tropik: {
      id: 'tropik',
      name: 'Tropik Ada',
      subtitle: 'Egzotik & parlak lezzetler',
      emoji: '🍍',
      themeClass: 'theme-tropik',
      palette: {
        jarFill: 'rgba(246, 255, 252, 0.78)',
        jarRim: '#38A89D',
        jarRimDark: '#237B72',
        jarGlow: 'rgba(255, 255, 255, 0.72)',
        guideColor: 'rgba(35, 138, 128, 0.34)',
        cloudBody: '#F8FFFD',
        cloudStroke: '#66BEB5',
        cloudCheek: '#FF969E'
      },
      items: [
        'ahududu', 'misket_limonu', 'lici', 'carkifelek', 'yildiz_meyvesi',
        'mango', 'ejder', 'nar', 'ananas', 'hindistan_cevizi', 'altin_karpuz'
      ]
    },
    pastane: {
      id: 'pastane',
      name: 'Tatlı Pastane',
      subtitle: 'Kurabiye, donut ve pasta şöleni',
      emoji: '🎂',
      themeClass: 'theme-pastane',
      palette: {
        jarFill: 'rgba(255, 249, 252, 0.80)',
        jarRim: '#E07FA0',
        jarRimDark: '#B85376',
        jarGlow: 'rgba(255, 255, 255, 0.74)',
        guideColor: 'rgba(200, 92, 132, 0.34)',
        cloudBody: '#FFF8FB',
        cloudStroke: '#E39BB4',
        cloudCheek: '#FF7FA0'
      },
      items: [
        'bonbon', 'makaron', 'kurabiye', 'donut', 'cupcake',
        'pankek', 'waffle', 'moci', 'dondurma', 'cheesecake', 'pasta'
      ]
    }
  };

  // Selectable Face Styles
  const FACE_STYLES = {
    sirin: {
      id: 'sirin',
      name: 'Şirin',
      desc: 'Işıltılı gözler ve pembe yanaklar',
      emoji: '🥰'
    },
    komik: {
      id: 'komik',
      name: 'Şaşkın',
      desc: 'Kocaman komik gözler ve çılgın ifadeler',
      emoji: '🤪'
    },
    havali: {
      id: 'havali',
      name: 'Havalı',
      desc: 'Göz kırpan, gözlüklü, özgüvenli',
      emoji: '😎'
    },
    sade: {
      id: 'sade',
      name: 'Sade',
      desc: 'Klasik Suika esintili minimal suratlar',
      emoji: '🙂'
    }
  };

  const ALL_ITEM_IDS = Object.keys(ITEMS);

  function getItemById(id) {
    return ITEMS[id] || ITEMS.karpuz;
  }

  function resolveLineup(packId, customLineup) {
    if (packId === 'ozel' && Array.isArray(customLineup) && customLineup.length === 11) {
      return customLineup.map((id, idx) => {
        const base = ITEMS[id] || ITEMS[PACKS.bahce.items[idx]];
        return Object.assign({}, base, {
          tier: idx,
          radius: TIER_RADII[idx],
          score: TIER_SCORES[idx]
        });
      });
    }
    const pack = PACKS[packId] || PACKS.bahce;
    return pack.items.map((id, idx) => {
      const base = ITEMS[id];
      return Object.assign({}, base, {
        tier: idx,
        radius: TIER_RADII[idx],
        score: TIER_SCORES[idx]
      });
    });
  }

  function getPaletteForPack(packId) {
    if (PACKS[packId]) return PACKS[packId].palette;
    return PACKS.bahce.palette;
  }

  function getThemeClassForPack(packId) {
    if (PACKS[packId]) return PACKS[packId].themeClass;
    return 'theme-bahce';
  }

  global.MeloCatalog = {
    TIER_RADII: TIER_RADII,
    TIER_WEIGHTS: TIER_WEIGHTS,
    TIER_SCORES: TIER_SCORES,
    ITEMS: ITEMS,
    ALL_ITEM_IDS: ALL_ITEM_IDS,
    PACKS: PACKS,
    FACE_STYLES: FACE_STYLES,
    getItemById: getItemById,
    resolveLineup: resolveLineup,
    getPaletteForPack: getPaletteForPack,
    getThemeClassForPack: getThemeClassForPack
  };
})(window);
