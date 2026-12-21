/* ==========================================================================
   ELLIS'S MAIN EVENT (EWF UNIVERSE) - MODULAR ENGINE
   MODULE 1 OF 5: js/1-vault-audio.js
   Global State, Roster Vault, Media Catalogs, & Audio Engine
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. GLOBAL ENGINE STATE FLAGS & RUNTIME REGISTERS
   -------------------------------------------------------------------------- */
var isPromoMode = false;
var storyBypassIds = [];
var isMysteryMatchMode = false;
var isBloodFeudBlowoff = false;
var isSlotSpinning = false;
var isRunInActive = false;
var isMatchInProgressLooping = false;
var isPlayingCountdown = false;
var isMatchPostScreenActive = false;
var activeMatchMode = 'normal';
var currentPlayingWrestler = null;
var lastMatchLoser = null;
var pickedReferee = null;
var pickedParticipants = [];
var quickMatchQueue = [];
var rumbleUnenteredQueue = [];
var rumbleInRingList = [];
var rumbleEliminatedList = [];
var rumbleEntrant1 = null;
var rumbleEntrant2 = null;
var rumbleEntrantCount = 10;
var mitbEntrantCount = 6;
var activeSlotIdx = 0;
var liveMatchElapsedSeconds = 0;
var liveMatchTimerInterval = null;
var rumbleTimerInterval = null;
var rumbleTimerSeconds = 110;
var rumbleEntranceDurationTimeout = null;
var matchCardTimeout = null;
var matchCardDelayTimeout = null;
var activeHistoryTab = 'all';
var wakeLockObj = null;
var currentMatchSummary = {};
var fadeInterval = null;
var fadeTimeout = null;
var rumbleEntrantTimeout = null;
var qmSpinTimeout = null;
var nameplateTimeout = null;
var nameplateDelayTimeout = null;
var runInAutoTimeout = null;
var rouletteInterval = null;
var victoryTimeout = null;
var cashInTimeout = null;
var typeWriterInterval = null;
var unpromptedAmbushTimer = null;
var entranceFadeInterval = null;
var entranceFadeTimeout = null;
var contractSigningCallback = null;
var currentContractChamp = null;
var currentContractChallenger = null;
var activeStoryline = null;
var activeStoryWrestlerA = null;
var activeStoryWrestlerB = null;
var activeStagedFeud = null;
var queuedLevelUps = [];
var activeShowcaseTier = null;
var kotrSize = 4;
var kotrMatches = [];
var kotrCurrentMatchIdx = 0;
var kotrCustomEntrants = [];
var kotrPickingSlotIdx = 0;
var currentVideoId = '';
var currentVideoStartTime = '';
var matchEntrants = [];
var currentEntranceIndex = 0;
var isCommentatorVideoActive = false;

var activeBookedMatch = { 
  showKey: "raw", 
  matchType: "Normal Match", 
  formatKey: "1v1", 
  formatCount: 2, 
  participants: [], 
  referee: null,
  refereeId: null,
  isTitleMatch: false, 
  titleCode: "", 
  titleName: "", 
  titleImg: "",
  mitbCoronationShown: false 
};

const INJURY_GRAPHIC_ASSETS = ['injury.png', 'injury2.png', 'injury3.png'];

/* --------------------------------------------------------------------------
   2. IMAGE & ASSET FALLBACK RESOLVERS
   -------------------------------------------------------------------------- */
function handleImgError(img, wrestlerId) {
  if (!img || !wrestlerId) return;
  const fallbacks = [
    wrestlerId + '.png',
    wrestlerId.replace('default-', '') + '.png',
    wrestlerId.replace('default-', '') + 'icon.png'
  ];
  if (!img.dataset.fallbackIndex) img.dataset.fallbackIndex = '0';
  let idx = parseInt(img.dataset.fallbackIndex, 10);
  idx++;
  if (idx < fallbacks.length) {
    img.dataset.fallbackIndex = idx.toString();
    img.src = fallbacks[idx];
  } else {
    img.src = 'logo_notext.png';
  }
}

function getWrestlerPosePath(wrestler) {
  if (!wrestler) return 'logo_notext.png';
  if (wrestler.poseImage) return wrestler.poseImage;
  const cleanId = (wrestler.id || '').replace('default-', '');
  return `${cleanId}_pose.png`;
}

window.handleImgError = handleImgError;
window.getWrestlerPosePath = getWrestlerPosePath;

/* --------------------------------------------------------------------------
   3. ROSTER VAULT & GRANDPARENT CONTRACT CODES
   -------------------------------------------------------------------------- */
const defaultWrestlers = [
  { 
    id: 'default-tripleh', 
    heelTendency: 'likely', // BATCH 13: likely / neutral / unlikely to turn bad guy
    name: "Triple H", 
    image: "triplehicon.png", 
    poseImage: "tripleh_pose.png", 
    youtubeUrl: "https://www.youtube.com/watch?v=dFzSXbjV054, https://youtu.be/onNEHdWX3qY?si=CYf6hE8yIJd4idA-",
    champUrl: "https://www.youtube.com/watch?v=c0XGCucfExo", // BATCH 24/25: his entrance while he holds 2 or more belts
    runInUrl: "https://www.youtube.com/watch?v=sH8sdNmocxw", // BATCH 24: when he interferes in a match 
    promoUrl: "https://www.youtube.com/watch?v=QtpcMHdOwUE,https://www.youtube.com/watch?v=NzMxsqu78YI,https://www.youtube.com/watch?v=Y0aFlijwmB0&t=189,https://www.youtube.com/watch?v=X2grkF7b9l8,https://www.youtube.com/watch?v=b6PcALI682c,https://www.youtube.com/watch?v=Jo4Ku-6TVec,https://www.youtube.com/watch?v=By5R4qdcQZA,https://www.youtube.com/watch?v=PR4CMmENSPw,https://www.youtube.com/watch?v=1_D7Y6SJKek,https://www.youtube.com/watch?v=DABm-CsF6Fc,https://www.youtube.com/watch?v=uRGQugQpjz8,https://www.youtube.com/watch?v=3bwh529rFgk", 
    isDefault: true,
    unlockLevel: 1,
    requiresCode: true, // BATCH 7 ITEM 14: signed on Christmas Day with a contract code
    code: "THEGAME",
    debutBanner: "🎸 IT'S TIME TO PLAY THE GAME! TRIPLE H HAS ARRIVED! 🎸",
    bannerBg: "linear-gradient(180deg, #2e7d32 0%, #0b2e0f 100%)",
    bannerShadow: "0 0 45px #00c853, 0 0 25px #69f0ae" 
  },
  { 
    id: 'default-therock', 
    heelTendency: 'unlikely', // BATCH 13: likely / neutral / unlikely to turn bad guy
    name: "The Rock", 
    image: "therock.png", 
    poseImage: "therock_pose.png", 
    youtubeUrl: "https://www.youtube.com/watch?v=ZcIYOgcCcnM", 
    promoUrl: "https://youtu.be/jNyerPRUfNo?t=59,https://www.youtube.com/watch?v=I7v7_o2UP10,https://www.youtube.com/watch?v=zdLj_ZOL_YM,https://www.youtube.com/watch?v=WU9yTHjpkJw,https://www.youtube.com/watch?v=nL0MuSunn30,https://youtu.be/OAskS_mdKFU?t=211,https://www.youtube.com/watch?v=e74wxxtlgI8,https://www.youtube.com/watch?v=LY4YcbyDxJw,https://www.youtube.com/watch?v=wAFSBjXoDMA,https://www.youtube.com/watch?v=n_b4y-ObpUo,https://www.youtube.com/watch?v=3bwh529rFgk,https://www.youtube.com/watch?v=Sge3h_TbNj0,https://www.youtube.com/watch?v=Lrzgmd_gnzE", 
    isDefault: true,
    unlockLevel: 1,
    requiresCode: true, // BATCH 7 ITEM 14: signed on Christmas Day with a contract code
    code: "PEOPLESCHAMP",
    debutBanner: "🤨 FINALLY... THE ROCK HAS COME BACK TO THE EWF! 🤨",
    bannerBg: "linear-gradient(180deg, #8e24aa 0%, #2a0036 100%)",
    bannerShadow: "0 0 45px #e040fb, 0 0 25px #ffd700" 
  },
  { 
    id: 'default-stonecold', 
    heelTendency: 'unlikely', // BATCH 13: likely / neutral / unlikely to turn bad guy
    name: "Stone Cold", 
    image: "stonecold.png", 
    poseImage: "stonecold_pose.png", 
    youtubeUrl: "https://www.youtube.com/watch?v=MOzjBO2dsmY, https://www.youtube.com/watch?v=cOsqdghHcIk", 
    promoUrl: "https://www.youtube.com/watch?v=nL0MuSunn30,https://youtu.be/OAskS_mdKFU?t=211,https://youtu.be/JFEjVNN5VH8,https://www.youtube.com/watch?v=oPJ37mJi2XE,https://www.youtube.com/watch?v=tjWPoQWdmjg,https://www.youtube.com/watch?v=2kTIuvD_7QU,https://www.youtube.com/watch?v=pgyt7ok7Ojg,https://www.youtube.com/watch?v=sr8Rwf5RAMU,https://www.youtube.com/watch?v=E3eXEd-hmro,https://www.youtube.com/watch?v=_O89Y0VwdPs,https://www.youtube.com/watch?v=eIRVxrNDvJs&t=64,https://www.youtube.com/watch?v=3bwh529rFgk", 
    isDefault: true,
    unlockLevel: 1,
    requiresCode: true, // BATCH 7 ITEM 14: signed on Christmas Day with a contract code
    code: "AUSTIN316",
    debutBanner: "🍺 GLASS SHATTERS! STONE COLD STEVE AUSTIN IS HERE! 🍺",
    bannerBg: "linear-gradient(180deg, #424242 0%, #000000 100%)",
    bannerShadow: "0 0 45px #ffffff, 0 0 25px #ff1744" 
  },
  { 
    id: 'default-mankind', 
    heelTendency: 'neutral', // BATCH 13: likely / neutral / unlikely to turn bad guy
    name: "Mankind", 
    image: "mankind.png", 
    poseImage: "mankind_pose.png", 
    youtubeUrl: "https://www.youtube.com/watch?v=wiftmVaf0eA", 
    promoUrl: "https://www.youtube.com/watch?v=3bwh529rFgk,https://www.youtube.com/watch?v=Cl2N5ULlPE4,https://www.youtube.com/watch?v=GVAUHXvZ6_I,https://www.youtube.com/watch?v=HrlnVvrGl3M,https://www.youtube.com/watch?v=7oSWGHrK3Z0,https://www.youtube.com/watch?v=FaTpGQ5BuY0,https://www.youtube.com/watch?v=u7J8p6tHN1k,https://www.youtube.com/watch?v=rD2R1SScHc4", 
    isDefault: true,
    unlockLevel: 1,
    requiresCode: true, // BATCH 7 ITEM 14: signed on Christmas Day with a contract code
    code: "MRSOCKO",
    debutBanner: "🧦 HAVE A NICE DAY! MANKIND HAS ARRIVED IN THE EWF! 🧦",
    bannerBg: "linear-gradient(180deg, #5d4037 0%, #1b0f0a 100%)",
    bannerShadow: "0 0 45px #a1887f, 0 0 25px #ff9100" 
  },
  { 
    id: 'default-theundertaker', 
    heelTendency: 'neutral', // BATCH 13: likely / neutral / unlikely to turn bad guy
    name: "The Undertaker", 
    image: "theundertaker.png", 
    poseImage: "theundertaker_pose.png", 
    youtubeUrl: "https://www.youtube.com/watch?v=8dcY9LDdRIk", 
    promoUrl: "https://www.youtube.com/watch?v=By5R4qdcQZA,https://www.youtube.com/watch?v=TQweBUtJVNw,https://www.youtube.com/watch?v=D9ZC8kvatqs,https://www.youtube.com/watch?v=69h-qJZHfvM,https://www.youtube.com/watch?v=ArgqFEqqb-I,https://www.youtube.com/watch?v=r9Qo64l6Se0,https://www.youtube.com/watch?v=iaqhAixiENg,https://www.youtube.com/watch?v=Pc4Ybq5dc-E,https://www.youtube.com/watch?v=nlIqOxxQPqM,https://www.youtube.com/watch?v=HQAcJqsJcfM,https://www.youtube.com/watch?v=sV49FdblNZw,https://www.youtube.com/watch?v=3bwh529rFgk,https://www.youtube.com/watch?v=2BrWgTgnluc,https://www.youtube.com/watch?v=1P7sr2LcfAU,https://www.youtube.com/watch?v=zntJWuOl95E", 
    isDefault: true,
    unlockLevel: 5 // BATCH 14: Level 5 (was 4)
  },
  { 
    id: 'default-kane', 
    heelTendency: 'likely', // BATCH 13: likely / neutral / unlikely to turn bad guy
    name: "Kane", 
    image: "kane_2.png",          // BATCH 18: new Kane figure (old art kane.png / kane_pose.png kept in the folder)
    poseImage: "kanepose_2.png", 
    youtubeUrl: "https://youtu.be/cEFA7kRnOaI, https://www.youtube.com/watch?v=pN0rmWh6nkE, https://youtu.be/F5oqkXd_-ks", // BATCH 24: one of the three at random
    runInUrl: "https://www.youtube.com/watch?v=DT3Gctc7Guk", // BATCH 24: when he interrupts a match (skips the slow start)

    promoUrl: "https://www.youtube.com/watch?v=iaqhAixiENg,https://www.youtube.com/watch?v=Pc4Ybq5dc-E,https://www.youtube.com/watch?v=ACFvfIzvmbU,https://www.youtube.com/watch?v=nlIqOxxQPqM,https://www.youtube.com/watch?v=jPGL1s0ajCw,https://www.youtube.com/watch?v=HQAcJqsJcfM,https://www.youtube.com/watch?v=sV49FdblNZw,https://www.youtube.com/watch?v=3bwh529rFgk,https://www.youtube.com/watch?v=7oSWGHrK3Z0", 
    isDefault: true,
    unlockLevel: 9 // BATCH 14: Level 9 (was 8)
  },
  { 
    // BATCH 14 ITEM 2: Seth Rollins, the Level 15 reward
    id: 'default-sethrollins', 
    heelTendency: 'likely', // BATCH 13: likely / neutral / unlikely to turn bad guy
    name: "Seth Rollins", 
    image: "sethrollins.png", 
    poseImage: "sethrollins_pose.png", 
    youtubeUrl: "https://www.youtube.com/watch?v=2djndgbr33o", 
    promoUrl: "https://www.youtube.com/watch?v=m6RSEF5PrJU,https://www.youtube.com/watch?v=ju10AIkPSJM,https://www.youtube.com/watch?v=mwU4bxVOyVI,https://www.youtube.com/watch?v=thpIv9vHdnM,https://www.youtube.com/watch?v=ZSXtBSSrh60,https://www.youtube.com/watch?v=dk0lWUR2dBE,https://www.youtube.com/watch?v=SRFWb4Ia3r0", 
    isDefault: true,
    unlockLevel: 15,
    debutBanner: "🔥 BURN IT DOWN! THE ARCHITECT SETH ROLLINS HAS ARRIVED! 🔥",
    bannerBg: "linear-gradient(180deg, #c62828 0%, #1a0000 100%)",
    bannerShadow: "0 0 45px #ff1744, 0 0 25px #ffffff"
  },
  {
    // BATCH 24 (Nicko): Shawn Michaels, the Level 20 reward (for now: change unlockLevel here and in the ladder in js/2)
    id: 'default-shawnmichaels',
    heelTendency: 'neutral', // BATCH 13: likely / neutral / unlikely to turn bad guy
    name: "Shawn Michaels",
    image: "shaun.png",
    poseImage: "shaun_pose.png",
    youtubeUrl: "https://www.youtube.com/watch?v=XEA1nwJNT9E",
    promoUrl: "",
    isDefault: true,
    unlockLevel: 20,
    debutBanner: "⭐ THE SHOWSTOPPER! THE HEARTBREAK KID SHAWN MICHAELS HAS ARRIVED! ⭐",
    bannerBg: "linear-gradient(180deg, #e91e63 0%, #1a0010 100%)",
    bannerShadow: "0 0 45px #ff4081, 0 0 25px #ffd700"
  }
];

window.defaultWrestlers = defaultWrestlers;
// BATCH 24: the video for a superstar interrupting a match (run-ins, revenge, comebacks). Falls back to their entrance.
// BATCH 24: a superstar's entrance video. While they hold a singles belt (World, IC, US, Hardcore) a champion's
// entrance (champUrl) plays if they have one. Team-theme entrances (D-Generation X etc.) are left alone.
window.ewfEntranceUrl = function (w) {
  if (!w) return '';
  if (w.__team24) return w.youtubeUrl;
  const def = (window.defaultWrestlers || []).find(d => d.id === w.id) || {};
  const champUrl = w.champUrl || def.champUrl;
  if (champUrl) {
    // BATCH 25 (Nicko): only when they hold MORE THAN ONE belt (Triple H usually has one). The tag titles count as one belt.
    try {
      const h = getTitleHolders() || {};
      const belts = ['whc', 'ic', 'us', 'hardcore'].filter(k => h[k] === w.id).length + ((h.tag1 === w.id || h.tag2 === w.id) ? 1 : 0);
      if (belts >= 2) return champUrl;
    } catch (e) {}
  }
  return w.youtubeUrl;
};
window.ewfRunInUrl = function (w) { return (w && (w.runInUrl || (window.defaultWrestlers.find(d => d.id === w.id) || {}).runInUrl)) || (w && w.youtubeUrl); };

const SECRET_TALENT_VAULT = [
  {
    code: "CANTSEEME",
    id: "vault-johncena",
    giftFrom: "Granny & Grandad", // BATCH 23 (Nicko): who the figure is from, shown on his unlock screen
    heelTendency: 'unlikely', // BATCH 13: likely / neutral / unlikely to turn bad guy
    name: "John Cena",
    image: "cena.png",
    poseImage: "cena_pose.png",
    youtubeUrl: "https://www.youtube.com/watch?v=zu8bEljrolk",
    promoUrl: "https://www.youtube.com/watch?v=d0HBbLiMuj4,https://www.youtube.com/watch?v=E0NwBjrJ3Go,https://www.youtube.com/watch?v=nJPhEq3MqNg,https://www.youtube.com/watch?v=2eAGxiA4p2Q,https://www.youtube.com/watch?v=rnNue92RSC8,https://www.youtube.com/watch?v=NhF7qFn_9Xw,https://www.youtube.com/watch?v=G01jxfxtH1g,https://www.youtube.com/watch?v=wP-d8day9E8",
    debutBanner: "🎺 THE CHAMP IS HERE! JOHN CENA HAS ARRIVED! 🎺",
    bannerBg: "linear-gradient(180deg, #0055ff 0%, #001155 100%)",
    bannerShadow: "0 0 45px #0055ff, 0 0 25px #00ffff"
  },
  {
    code: "BLOODLINE",
    id: "vault-romanreigns",
    heelTendency: 'likely', // BATCH 13: likely / neutral / unlikely to turn bad guy
    name: "Roman Reigns",
    giftFrom: "Nanny & Grandad", // BATCH 23 (Nicko): who the figure is from, shown on his unlock screen
    image: "roman.png",
    poseImage: "romanreigns_pose.png",
    youtubeUrl: "https://www.youtube.com/watch?v=tDZX7pxAMCA",
    promoUrl: "https://www.youtube.com/watch?v=thpIv9vHdnM,https://www.youtube.com/watch?v=dk0lWUR2dBE,https://www.youtube.com/watch?v=WZZVlNafYAc,https://www.youtube.com/watch?v=9GdHfRd1HU8,https://www.youtube.com/watch?v=OSA3-buTMG0,https://www.youtube.com/watch?v=f-eKryHjFkI,https://www.youtube.com/watch?v=SRFWb4Ia3r0",
    debutBanner: "☝️ ACKNOWLEDGE HIM! THE TRIBAL CHIEF ROMAN REIGNS HAS ARRIVED! ☝️",
    bannerBg: "linear-gradient(180deg, #d32f2f 0%, #7f0000 100%)",
    bannerShadow: "0 0 45px #d32f2f, 0 0 25px #ff0000"
  },
  // BATCH 6 ITEM 4: ADD CM PUNK TO SECRET VAULT
  {
    code: "STRAIGHTEDGE",
    id: "vault-cmpunk",
    giftFrom: "Nanny & Grandad", // BATCH 23 (Nicko): who the figure is from, shown on his unlock screen
    heelTendency: 'neutral', // BATCH 13: likely / neutral / unlikely to turn bad guy
    name: "CM Punk",
    image: "cmpunk.png",
    poseImage: "cmpunk_pose.png",
    youtubeUrl: "https://www.youtube.com/watch?v=u5HwSRo36Kg",
    promoUrl: "https://www.youtube.com/watch?v=m6RSEF5PrJU,https://www.youtube.com/watch?v=ju10AIkPSJM,https://www.youtube.com/watch?v=dk0lWUR2dBE,https://www.youtube.com/watch?v=RkQwM9Zy6uc,https://www.youtube.com/watch?v=hQeDiGX1iQg,https://www.youtube.com/watch?v=Y0aFlijwmB0&t=189,https://www.youtube.com/watch?v=d0HBbLiMuj4,https://www.youtube.com/watch?v=mr8mfBRsD2s,https://www.youtube.com/watch?v=G01jxfxtH1g",
    debutBanner: "⚡ LOOK IN MY EYES! CM PUNK HAS SHOCKED THE WORLD! ⚡",
    bannerBg: "linear-gradient(180deg, #990000 0%, #111111 100%)",
    bannerShadow: "0 0 45px #ff0000, 0 0 25px #ff4444"
  },
  // BATCH 29 (Nicko, 15 Dec): PENTA. No present message (Batch 30)
  {
    code: "CEROMIEDO",
    id: "vault-penta",
    heelTendency: 'unlikely', // Nicko: a massive good guy
    name: "Penta",
    image: "penta.png",
    poseImage: "penta_pose.png",
    youtubeUrl: "https://www.youtube.com/watch?v=gAbourOROhw",
    promoUrl: "https://www.youtube.com/watch?v=G-Xdh9mgRiM,https://www.youtube.com/watch?v=WEAwfnzS8zg,https://www.youtube.com/watch?v=10YHWeBAIIk",   // Nicko 15 Dec: on his own, with Roman, with CM Punk & Cody
    debutBanner: "✖️ CERO MIEDO! ZERO FEAR! PENTA HAS ARRIVED IN THE EWF! ✖️",
    bannerBg: "linear-gradient(180deg, #b71c1c 0%, #000000 100%)",
    bannerShadow: "0 0 45px #ff1744, 0 0 25px #ffffff"
  },
  // BATCH 30 (Nicko, 17 Dec): CODY RHODES. No present message
  {
    code: "NIGHTMARE",
    id: "vault-codyrhodes",
    heelTendency: 'neutral', // Nicko 17 Dec: neutral
    name: "Cody Rhodes",
    image: "cody.png",
    poseImage: "cody_pose.png",
    youtubeUrl: "https://www.youtube.com/watch?v=N9oXB9upt3A",
    promoUrl: "https://www.youtube.com/watch?v=10YHWeBAIIk",   // the Penta, CM Punk & Cody promo until he has his own
    debutBanner: "🇺🇸 THE AMERICAN NIGHTMARE CODY RHODES HAS ARRIVED IN THE EWF! 🇺🇸",
    bannerBg: "linear-gradient(180deg, #c62828 0%, #0d1b4c 100%)",
    bannerShadow: "0 0 45px #2962ff, 0 0 25px #ff1744"
  }
];
window.SECRET_TALENT_VAULT = SECRET_TALENT_VAULT;

// BATCH 7 ITEM 14: With an empty roster (before contract codes are entered) matches can't run.
// Returns true if there are enough superstars; otherwise explains and opens the contract vault.
function ensureRosterReady(minNeeded = 2) {
  try {
    const count = (typeof getUnlockedWrestlers === 'function') ? getUnlockedWrestlers().filter(w => !(typeof getInjuryRecord === 'function' && getInjuryRecord(w.id))).length : 99;
    if (count >= minNeeded) return true;
    alert(`✍️ SIGN YOUR SUPERSTARS FIRST!\n\nThe EWF needs at least ${minNeeded} superstars ready to wrestle. Enter a contract code from one of your figures to sign them.`);
    if (typeof openModal === 'function') openModal(); else { const m = document.getElementById('wrestlerModal'); if (m) m.style.display = 'flex'; }
    return false;
  } catch (e) { return true; }
}
window.ensureRosterReady = ensureRosterReady;

// BATCH 13: code cards that come with presents (not superstars)
// BATCH 15 ITEM 17: each present says who it's from
window.EWF_GIFT_FROM = 'Nanny & Grandad'; // fallback only
window.EWF_GIFT_CODES = {
  CASHIN: { id: 'gift-mitb', name: 'Money in the Bank', from: 'Nanny & Grandad', unlockType: 'show', unlockKey: 'mitb', img: 'mitb_briefcase.png',
    blurb: 'The MONEY IN THE BANK show, the briefcase ladder match AND the LADDER MATCH are now open!' },
  NEENAW: { id: 'gift-slambulance', name: 'The Slambulance', from: 'Granny & Grandad', unlockType: 'match', unlockKey: 'Ambulance Match', img: 'ambulance.png',
    blurb: 'SLAMBULANCE MATCHES are now open. Load your opponent in the back to win!' },
  // BATCH 16 ITEM 25: the Hardcore Match is a present too
  XTREME: { id: 'gift-hardcore', name: 'Hardcore Match', from: 'Charlie, Jess, Rory & Riley', unlockType: 'match', unlockKey: 'Hardcore Match', img: 'hardcorematch.png',
    blurb: 'HARDCORE MATCHES are now open. No rules, weapons everywhere, anything goes!' }
};

function getUnlockedVaultIds() {
  try {
    const stored = localStorage.getItem('ewf_unlocked_vault_ids');
    return stored ? JSON.parse(stored) : [];
  } catch (e) { return []; }
}
window.getUnlockedVaultIds = getUnlockedVaultIds;

function saveUnlockedVaultId(id) {
  try {
    const unlocked = getUnlockedVaultIds();
    if (!unlocked.includes(id)) {
      unlocked.push(id);
      localStorage.setItem('ewf_unlocked_vault_ids', JSON.stringify(unlocked));
    }
  } catch (e) {}
}
window.saveUnlockedVaultId = saveUnlockedVaultId;

// ITEM 15: Vault Redeem Routes to the Contract Signing Ceremony via Lights-Out Debut
window.redeemVaultCode = function() {
  const inputEl = document.getElementById('vaultCodeInput');
  const msgEl = document.getElementById('vaultCodeMessage');
  if (!inputEl || !msgEl) return;

  const code = inputEl.value.trim().toUpperCase();
  const unlocked = getUnlockedVaultIds();

  // BATCH 13: Christmas presents unlock with the code card in the box
  const gift = (window.EWF_GIFT_CODES || {})[code];
  if (gift) {
    if (unlocked.includes(gift.id)) {
      msgEl.innerText = "⚠️ THAT PRESENT IS ALREADY UNLOCKED";
      msgEl.style.color = "#ffd700";
      msgEl.style.display = "block";
      return;
    }
    msgEl.style.display = "none";
    inputEl.value = "";
    saveUnlockedVaultId(gift.id);
    if (typeof window.closeModal === 'function') window.closeModal();
    if (typeof window.ewfRevealGift === 'function') window.ewfRevealGift(gift);
    return;
  }
  // BATCH 7 ITEM 14: core superstars (Triple H, The Rock, Stone Cold, Mankind) are now signed by code too
  const found = SECRET_TALENT_VAULT.find(v => v.code === code) ||
                (typeof defaultWrestlers !== 'undefined' ? defaultWrestlers.find(w => w.requiresCode && w.code === code) : null);

  if (found) {
    if (unlocked.includes(found.id)) {
      msgEl.innerText = "⚠️ SUPERSTAR ALREADY SIGNED TO ROSTER";
      msgEl.style.color = "#ffd700";
      msgEl.style.display = "block";
      return;
    }
    
    msgEl.style.display = "none";
    inputEl.value = "";
    if (typeof window.closeModal === 'function') window.closeModal();
    
    if (typeof window.executeSuperstarBlackoutDebut === 'function') {
      window.executeSuperstarBlackoutDebut({ level: 1, unlockName: found.name, unlockType: 'wrestler', fromCode: true, giftFrom: found.giftFrom || undefined }, found);
    } else if (typeof window.openWelcomeInductionModal === 'function') {
      window.openWelcomeInductionModal(found, true);
    }
  } else {
    msgEl.innerText = "❌ INVALID CONTRACT CODE";
    msgEl.style.color = "#ff3333";
    msgEl.style.display = "block";
    try {
      const errorSound = typeof tableCrashSound !== 'undefined' ? tableCrashSound : new Audio('table_crash.mp3');
      errorSound.currentTime = 0; errorSound.volume = 0.4; errorSound.play().catch(() => {});
    } catch (e) {}
  }
};

/* --------------------------------------------------------------------------
   4. SHOW CATALOGS, FORMATS & STIPULATIONS
   -------------------------------------------------------------------------- */
const showKeys = ['raw', 'smackdown', 'summerslam', 'survivor', 'backlash', 'rumble', 'mania', 'kotr', 'mitb', 'badblood', 'judgmentday', 'nomercy'];
var currentShowIdx = 0;

const showIntros = {
  signature: "https://www.youtube.com/watch?v=3fzP4sdJBJ4",
  raw: "https://www.youtube.com/watch?v=16go7SQ_zGc, https://www.youtube.com/watch?v=ISMTPxCLmfg, https://www.youtube.com/watch?v=pBeMEWdxYrE, https://www.youtube.com/watch?v=7aZ_wPwWZ2g",
  smackdown: "https://www.youtube.com/watch?v=cNK88vDbqeU, https://www.youtube.com/watch?v=O3XhQ5jUt-0, https://www.youtube.com/watch?v=gqveO__zwkU, https://www.youtube.com/watch?v=x3XCKTWjoPw",
  summerslam: "https://youtu.be/8N3ib3LpCFk?is=3jfRFIe4XVaJTbXm, https://www.youtube.com/watch?v=-lsRwglgdRM",
  survivor: "https://youtu.be/DKi7dI2M4a4?is=rjpo3cqGmolvPc6_",
  rumble: "https://www.youtube.com/watch?v=TDyvu2W7Nqk",
  mania: "https://www.youtube.com/watch?v=Lhmi1C4JYi4, https://www.youtube.com/watch?v=A9guQd7F3XY",
  kotr: "https://www.youtube.com/watch?v=erO6UYBnihA",
  backlash: "https://youtu.be/Hxw9pKj1A10, https://www.youtube.com/watch?v=KJ_Ca0MwLME",   // BATCH 31: a second intro
  mitb: "https://www.youtube.com/watch?v=frNdS-Bu3vc",
  // BATCH 11: the three new shows
  badblood: "https://www.youtube.com/watch?v=c3nTRxCBKxA",
  judgmentday: "https://www.youtube.com/watch?v=RNQmQ7_8dFI",
  nomercy: "https://www.youtube.com/watch?v=orDYmg0Q8n0"
  // Shows with several links (comma separated) pick one at random each time
};

// BATCH 11: proper display names for every show
const SHOW_NAMES = {
  raw: 'RAW', smackdown: 'SMACKDOWN', summerslam: 'SUMMERSLAM', survivor: 'SURVIVOR SERIES', backlash: 'BACKLASH',
  rumble: 'ROYAL RUMBLE', mania: 'WRESTLEMANIA', kotr: 'KING OF THE RING', mitb: 'MONEY IN THE BANK',
  badblood: 'BAD BLOOD', judgmentday: 'JUDGMENT DAY', nomercy: 'NO MERCY'
};
window.getShowName = function(key) { return SHOW_NAMES[key] || String(key || 'RAW').toUpperCase(); };

function getShowLogo(key) {
  if (key === 'mania') return 'wrestlemania_logo.png';
  if (key === 'backlash') return 'baclash_logo.png';
  if (key === 'kotr') return 'kotr_logo.png';
  if (key === 'mitb') return 'mitb_logo.png';
  if (key === 'survivor') return 'survivor_logo.png';
  return key + '_logo.png';
}

const formatKeys = ["1v1", "triple", "fatal", "tag", "handicap", "rumble", "mitb", "kotr", "survivor"]; // BATCH 24: Survivor Series elimination
const formatLabels = ["1 VS 1 MATCH", "TRIPLE THREAT (3-WAY)", "FATAL 4-WAY", "TAG TEAM MATCH", "HANDICAP MATCH (1 VS 2)", "ROYAL RUMBLE", "MONEY IN THE BANK", "KING OF THE RING", "SURVIVOR SERIES ELIMINATION"];
const formatLogos = ["1v1.png", "triple_threat.png", "fatal_4way.png", "tag_team.png", "handicap.png", "rumble_logo.png", "mitb_logo.png", "kotr_logo.png", "survivor_logo.png"];
const mysteryFormatLogos = ["1v1.png", "triple_threat.png", "fatal_4way.png", "handicap.png"];
var currentFormatIdx = 0;

const allMatchTypes = [
  "Normal Match", "Ambulance Match", "Tables Match", "TLC Match", "Ladder Match", "Hardcore Match", 
  "Submission Match", "Last Man Standing", "Falls Count Anywhere", "2 out of 3 Falls", 
  "Special Guest Referee", "Lumberjack Match", "Steel Cage Match"
];

const tagMatchTypes = ["Normal Match", "TLC Match", "Tables Match", "Ladder Match", "Hardcore Match", "Steel Cage Match"];   // BATCH 31: + tag team cage
var activeMatchTypesList = [...allMatchTypes];
var currentTypeIdx = 0;

const matchTypeLogos = {
  "Normal Match": "normal_match.png", "Ambulance Match": "ambulance.png", "Tables Match": "tables.png",
  "TLC Match": "tlc.png", "Ladder Match": "ladder.png", "Hardcore Match": "hardcorematch.png",
  "Submission Match": "submission.png", "Last Man Standing": "last_man.png", "Falls Count Anywhere": "falls_anywhere.png",
  "2 out of 3 Falls": "two_out_of_three.png", "Special Guest Referee": "special_referee.png",
  "Lumberjack Match": "lumberjack.png", "Steel Cage Match": "cagematch.png", "Money in the Bank": "mitb_logo.png", "MITB Cash-In Match": "mitb_logo.png",
  "King of the Ring": "kotr_logo.png"
};

const stingerVideos = [
  'EWF_Video1.mp4', 'EWFVideo_1.mp4', 'EWFVideo1.mp4', 'ewf_video1.mp4',
  'EWF_Video2.mp4', 'EWFVideo_2.mp4', 'EWFVideo2.mp4', 'ewf_video2.mp4',
  'EWF_Video3.mp4', 'EWFVideo_3.mp4', 'EWFVideo3.mp4', 'ewf_video3.mp4'
];

const matchCrowdSounds = ['match_crowd1.mp3', 'match_crowd2.mp3', 'match_crowd3.mp3', 'match_crowd4.mp3'];

/* --------------------------------------------------------------------------
   5. HOME SCREEN NAVIGATION & MODAL BRIDGES
   -------------------------------------------------------------------------- */
window.triggerLogoStinger = function(callback) {
  const executeCallback = () => { if (typeof callback === 'function') { callback(); } };
  const overlay = document.getElementById('stingerOverlay'); 
  const video = document.getElementById('stingerVideo');

  if (!overlay || !video || !stingerVideos || stingerVideos.length === 0) { 
    executeCallback(); 
    return; 
  }

  overlay.style.display = 'flex';
  
  let finished = false;
  const hideStinger = () => {
    if (finished) return;
    finished = true;
    overlay.style.display = 'none';
    try { video.pause(); } catch (e) {}
    video.onended = null;
    video.onerror = null;
    executeCallback();
  };

  let attempts = 0;
  const playRandomCandidate = () => {
    const candidate = stingerVideos[Math.floor(Math.random() * stingerVideos.length)];
    video.src = candidate;
    video.currentTime = 0;
    
    const p = video.play();
    if (p !== undefined) {
      p.catch(() => {
        video.muted = true;
        video.play().catch(() => hideStinger());
      });
    }
  };

  video.onended = hideStinger;
  video.onerror = () => {
    attempts++;
    if (attempts < 8) {
      playRandomCandidate();
    } else {
      hideStinger();
    }
  };

  setTimeout(hideStinger, 3500);
  playRandomCandidate();
};

window.launchMysteryMatchDirect = function() {
  if (typeof openMatchEngine === 'function') openMatchEngine(true);
};

window.togglePromoMode = function() {
  window.isPromoMode = !window.isPromoMode;
  const btn = document.getElementById('promoToggleBtn');
  if (btn) {
    btn.classList.toggle('active', window.isPromoMode);
    btn.innerText = window.isPromoMode ? 'PROMO MODE: ON' : 'PROMO MODE';
  }
};

window.openHistoryModal = function() {
  const modal = document.getElementById('historyModal');
  if (modal) {
    modal.style.display = 'flex';
    if (typeof switchHistoryTab === 'function') switchHistoryTab('all');
  }
};

window.closeHistoryModal = function() {
  const modal = document.getElementById('historyModal');
  if (modal) modal.style.display = 'none';
};

window.openModal = function() {
  const m = document.getElementById('wrestlerModal');
  if (m) m.style.display = 'flex';
};

window.closeModal = function() {
  const m = document.getElementById('wrestlerModal');
  if (m) m.style.display = 'none';
};

window.triggerCameraFlash = function() {
  const flash = document.getElementById('flashOverlay');
  if (flash) { 
    flash.classList.remove('flash-anim'); 
    void flash.offsetWidth; 
    flash.classList.add('flash-anim'); 
    setTimeout(() => flash.classList.remove('flash-anim'), 400);
  }
  window.playPyroBlast();
};

async function enableWakeLock() { try { if ('wakeLock' in navigator) { wakeLockObj = await navigator.wakeLock.request('screen'); } } catch (err) {} }
function disableWakeLock() { if (wakeLockObj !== null) { wakeLockObj.release().then(() => { wakeLockObj = null; }).catch(()=>{}); } }

window.setElDisplay = function(id, displayStyle) { 
  const el = document.getElementById(id); 
  if (el) el.style.display = displayStyle; 
};

/* --------------------------------------------------------------------------
   6. AUDIO ENGINE, SYNTHESIZERS & DUAL-DECK BGM
   -------------------------------------------------------------------------- */
var matchCrowdSound = new Audio();
const entranceCrowdSound = new Audio('crowd.mp3');
const bellSound = new Audio('bell.mp3'); 
const victorySound = new Audio('victory.mp3');
const slotSpinSound = new Audio('slot_spin.mp3');
const slotLockSound = new Audio('slot_lock.mp3');
const slambulanceSirenSound = new Audio('slambulance_siren.mp3');
const eliminationSound = new Audio('elimination.mp3');
const titleClinkSound = new Audio('title_clink.mp3');
const mitbSlamSound = new Audio('mitb_slam.mp3');

// ITEM 5: MITB Cash-In Audio Isolation
const cashinSirenSound = new Audio('cashin_siren.mp3');
cashinSirenSound.volume = 1.0; 

// ITEMS 13 & 14: New Cutscene Audio
const pyroBlastSound = new Audio('pyro_blast.mp3');
pyroBlastSound.volume = 0.95;
const heartbeatLoopSound = new Audio('heartbeat.mp3');
heartbeatLoopSound.volume = 0.85;
heartbeatLoopSound.loop = true;

const matchCardSlamSound = new Audio('match_card_slam.mp3');
const typewriterSound = new Audio('typewriter.mp3'); 
typewriterSound.loop = true;

const anvilSlamSound = new Audio('level_up.mp3');
const achievementUnlockSound = new Audio('achievement_unlock.mp3');

const kotrFanfareSound = new Audio('kotr_fanfare.mp3');
const penSignSound = new Audio('pen_sign.mp3');
const tableCrashSound = new Audio('table_crash.mp3');
const hofFanfareSound = new Audio('hof_fanfare.mp3');
const bloodFeudSound = new Audio('blood_feud.mp3');
bloodFeudSound.volume = 0.85;

const lightsOutSound = new Audio('lightsout.mp3');
const breakingSound = new Audio('breaking.mp3');
const pyroSound = new Audio('pyro.mp3');
const ohMyGodSound = new Audio('ohmygod.mp3');

entranceCrowdSound.loop = false;
slotSpinSound.loop = true;

const BGM_PLAYLIST = [
  'menu_music_1.mp3', 'menu_music_2.mp3', 'menu_music_3.mp3', 'menu_music_4.mp3', 'menu_music_5.mp3',
  'menu_music_6.mp3', 'menu_music_7.mp3', 'menu_music_8.mp3', 'menu_music_9.mp3', 'menu_music_10.mp3'
];
var bgmDeckA = new Audio();
var bgmDeckB = new Audio();
var isBgmEnabled = true;
var isBgmPlaying = false;
var activeBgmDeck = 'A';
var bgmInterval = null;
var wasBgmActiveBeforeHidden = false;

window.initBGM = function() {
  document.body.addEventListener('click', startBgmEngine, { once: true });
};

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (isBgmPlaying) {
      window.stopBGMForAction();
      wasBgmActiveBeforeHidden = true;
    }
  } else {
    const videoModal = document.getElementById('videoModal');
    if (wasBgmActiveBeforeHidden && isBgmEnabled && (!videoModal || videoModal.style.display !== 'flex')) {
      wasBgmActiveBeforeHidden = false;
      startBgmEngine();
    }
  }
});

window.toggleBGM = function() {
  isBgmEnabled = !isBgmEnabled;
  const btn = document.getElementById('bgmToggleBtn');
  const text = document.getElementById('bgmText');
  if (isBgmEnabled) {
    if (btn) btn.classList.remove('is-muted');
    if (text) text.innerText = 'BGM: ON';
    const videoModal = document.getElementById('videoModal');
    if (!isBgmPlaying && (!videoModal || videoModal.style.display !== 'flex')) startBgmEngine();
  } else {
    if (btn) btn.classList.add('is-muted');
    if (text) text.innerText = 'BGM: OFF';
    window.stopBGMForAction();
  }
};

function startBgmEngine() {
  if (!isBgmEnabled || isBgmPlaying) return;
  // BATCH 19: the very first tap (GET STARTED on the Christmas welcome) used to start the music
  // straight over the intro video. Wait until it's finished; it calls resumeBGM() when it ends.
  if (document.getElementById('ewfIntroVideo') || document.getElementById('ewfXmas')) return;
  isBgmPlaying = true;
  activeBgmDeck = 'A';
  playBgmTrack(bgmDeckA);
  clearInterval(bgmInterval);
  bgmInterval = setInterval(checkBgmCrossfade, 1000);
}

function playBgmTrack(deck) {
  const track = BGM_PLAYLIST[Math.floor(Math.random() * BGM_PLAYLIST.length)];
  deck.src = track;
  deck.volume = 0.20;
  deck.play().catch(()=>{});
}

function checkBgmCrossfade() {
  const currentDeck = activeBgmDeck === 'A' ? bgmDeckA : bgmDeckB;
  const nextDeck = activeBgmDeck === 'A' ? bgmDeckB : bgmDeckA;
  
  if (currentDeck.duration && currentDeck.currentTime >= 86) {
    playBgmTrack(nextDeck);
    activeBgmDeck = activeBgmDeck === 'A' ? 'B' : 'A';
    
    let fadeStep = 0;
    let crossFadeInt = setInterval(() => {
      fadeStep++;
      if (currentDeck.volume > 0.01) currentDeck.volume -= 0.01;
      if (fadeStep >= 20) {
        clearInterval(crossFadeInt);
        currentDeck.pause();
      }
    }, 200);
  }
}

window.stopBGMForAction = function() {
  isBgmPlaying = false;
  clearInterval(bgmInterval);
  bgmDeckA.pause(); 
  bgmDeckB.pause();
};

window.resumeBGM = function() {
  const videoModal = document.getElementById('videoModal');
  if (isBgmEnabled && !isBgmPlaying && (!videoModal || videoModal.style.display !== 'flex')) {
    startBgmEngine();
  }
};

var audioCtx = null;
function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === 'suspended') { audioCtx.resume().catch(()=>{}); }
  return audioCtx;
}

window.playPyroBlast = function() {
  try {
    pyroSound.currentTime = 0;
    pyroSound.volume = 0.85;
    pyroSound.play().catch(() => window.playSynthesizedFlash());
  } catch (e) {
    window.playSynthesizedFlash();
  }
};

// ITEM 13: Royal Rumble Staredown Concussion Blast
window.playHeavyPyroBlast = function() {
  try {
    pyroBlastSound.currentTime = 0;
    pyroBlastSound.play().catch(() => window.playPyroBlast());
  } catch(e) {
    window.playPyroBlast();
  }
};

// ITEM 14: MITB Stalking Paranoia Loop
window.playHeartbeatLoop = function() {
  try {
    heartbeatLoopSound.currentTime = 0;
    heartbeatLoopSound.play().catch(()=>{});
  } catch(e) {}
};

window.stopHeartbeatLoop = function() {
  try {
    heartbeatLoopSound.pause();
    heartbeatLoopSound.currentTime = 0;
  } catch(e) {}
};

window.playSynthesizedFlash = function() {
  try {
    const ctx = getAudioContext(); if (!ctx) return;
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = 'triangle'; osc.frequency.setValueAtTime(850, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.16);
  } catch(e){}
};

function playSynthesizedSiren() {
  try {
    const ctx = getAudioContext(); if (!ctx) return;
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(500, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(900, ctx.currentTime + 0.6);
    osc.frequency.linearRampToValueAtTime(500, ctx.currentTime + 1.2);
    osc.frequency.linearRampToValueAtTime(900, ctx.currentTime + 1.8);
    osc.frequency.linearRampToValueAtTime(400, ctx.currentTime + 2.4);
    gain.gain.setValueAtTime(0.35, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 2.5);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 2.5);
  } catch(e){}
}

window.playSubBassBoom = function() {
  try {
    const audio = new Audio('ambush_hit.mp3');
    audio.play().catch(() => {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(130, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(28, ctx.currentTime + 1.2);
      gain.gain.setValueAtTime(0.85, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.5);
    });
  } catch (e) {}
};

window.playEliminationAudio = function() {
  try {
    eliminationSound.currentTime = 0;
    eliminationSound.volume = 0.9;
    const p = eliminationSound.play();
    if (p !== undefined) p.catch(() => playSynthesizedEliminationImpact());
  } catch(e) {
    playSynthesizedEliminationImpact();
  }
};

function playSynthesizedEliminationImpact() {
  try {
    const ctx = getAudioContext(); if (!ctx) return;
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(28, ctx.currentTime + 0.35);
    gain.gain.setValueAtTime(0.75, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.36);
  } catch(e){}
}

window.playTitleClinkAudio = function() {
  try {
    titleClinkSound.currentTime = 0;
    titleClinkSound.volume = 0.75;
    titleClinkSound.play().catch(()=>{});
  } catch(e){}
};

window.playMitbSlamAudio = function() {
  try {
    mitbSlamSound.currentTime = 0;
    mitbSlamSound.volume = 0.85;
    mitbSlamSound.play().catch(()=>{});
  } catch(e){}
};

// ITEM 5: Duck crowds and maximize the emergency tone
window.playCashinSirenAndDuck = function() {
  try {
    window.stopMatchCrowd(); 
    if (entranceCrowdSound) entranceCrowdSound.volume = 0;
    cashinSirenSound.currentTime = 0;
    cashinSirenSound.play().catch(() => playSynthesizedSiren());
  } catch(e) {
    playSynthesizedSiren();
  }
};

window.playMatchCardSlamAudio = function() {
  try {
    const slamClone = matchCardSlamSound.cloneNode();
    slamClone.volume = 0.95;
    const p = slamClone.play();
    if (p !== undefined) p.catch(() => playSynthesizedMatchCardSlam());
  } catch(e) {
    playSynthesizedMatchCardSlam();
  }
};

function playSynthesizedMatchCardSlam() {
  try {
    const ctx = getAudioContext(); if (!ctx) return;
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(45, ctx.currentTime + 0.55);
    gain.gain.setValueAtTime(0.9, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.62);
  } catch(e){}
}

window.playLightsOutAudio = function() {
  try {
    lightsOutSound.currentTime = 0;
    lightsOutSound.play().catch(() => window.playSubBassBoom());
  } catch (e) {
    window.playSubBassBoom();
  }
};

window.playBreakingNewsAudio = function() {
  try {
    breakingSound.currentTime = 0;
    breakingSound.play().catch(() => window.playMatchCardSlamAudio());
  } catch (e) {
    window.playMatchCardSlamAudio();
  }
};

window.playSlambulanceAudio = function() {
  try {
    slambulanceSirenSound.currentTime = 0;
    slambulanceSirenSound.play().catch(() => playSynthesizedSiren());
  } catch (e) {
    playSynthesizedSiren();
  }
};

// Batch 10: OH MY GOD! sting, boosted through Web Audio so it cuts through the entrance video
window._omgBuffer = null;
// BATCH 26 (Nicko): when the moment is about a superstar with their OWN sting (they run in, make the save, return...),
// that plays instead: Stone Cold = stonecold.mp3, Triple H = thegame.mp3. Add more here.
// BATCH 27 (Nicko): The Undertaker, Kane, The Rock and Roman Reigns have their own too (takerreturns.mp3 etc).
// Pass who it's about, or set window.__ewfOmgHint = { who, at: Date.now() } just before.
window.EWF_OWN_STINGS = {
  'default-stonecold': 'stonecold.mp3', 'default-tripleh': 'thegame.mp3',
  'default-theundertaker': 'takerreturns.mp3', 'default-kane': 'kanereturns.mp3',
  'default-therock': 'rockreturns.mp3', 'vault-romanreigns': 'romanreturns.mp3', 'default-romanreigns': 'romanreturns.mp3'
};
window._omgBuffers = {};
const ewfStingEls = {};
window.playOhMyGodSting = function(who) {
  let ids = [];
  try {
    const h = window.__ewfOmgHint;
    const src = who != null ? who : (h && Date.now() - h.at < 15000 ? h.who : null);
    ids = [].concat(src || []).map(x => x && (x.id || x)).filter(Boolean);
    window.__ewfOmgHint = null;
  } catch (e) {}
  const own = ids.map(id => window.EWF_OWN_STINGS[id]).find(Boolean);
  const file = own || 'ohmygod.mp3';
  const el = own ? (ewfStingEls[own] || (ewfStingEls[own] = new Audio(own))) : ohMyGodSound;
  const fallback = () => {
    try { el.volume = 1.0; el.currentTime = 0; el.play().catch(() => {}); } catch (e) {}
  };
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return fallback();
    if (!window._omgCtx) window._omgCtx = new AC();
    const ctx = window._omgCtx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const fire = (buf) => {
      const src = ctx.createBufferSource(); src.buffer = buf;
      const gain = ctx.createGain(); gain.gain.value = 2.6;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -10; comp.ratio.value = 6;
      src.connect(gain); gain.connect(comp); comp.connect(ctx.destination);
      src.start();
    };
    if (window._omgBuffers[file]) return fire(window._omgBuffers[file]);
    fetch(file).then(r => r.arrayBuffer()).then(a => new Promise((res, rej) => { const pr = ctx.decodeAudioData(a, res, rej); if (pr && pr.catch) pr.catch(() => {}); }))
      .then(buf => { window._omgBuffers[file] = buf; if (file === 'ohmygod.mp3') window._omgBuffer = buf; fire(buf); }).catch(fallback);
  } catch (e) { fallback(); }
};

const maxEntranceCrowdVolume = 0.12; 
const maxCrowdVolume = 0.25;
const maxVictoryVolume = 0.4;

window.playEntranceCrowd = function() { 
  try { 
    clearInterval(entranceFadeInterval);
    clearTimeout(entranceFadeTimeout);
    entranceCrowdSound.volume = maxEntranceCrowdVolume; 
    entranceCrowdSound.currentTime = 0; 
    entranceCrowdSound.play().catch(()=>{}); 

    entranceFadeTimeout = setTimeout(() => {
      window.stopEntranceCrowd(true);
    }, 3500);
  } catch(e) {} 
};

window.stopEntranceCrowd = function(smooth = false) { 
  try { 
    clearTimeout(entranceFadeTimeout);
    if (smooth) {
      clearInterval(entranceFadeInterval);
      const steps = 30; const stepTime = 120; const volStep = entranceCrowdSound.volume / steps;
      entranceFadeInterval = setInterval(() => {
        if (entranceCrowdSound.volume > volStep) { 
          entranceCrowdSound.volume = Math.max(0, entranceCrowdSound.volume - volStep); 
        } else { 
          entranceCrowdSound.volume = 0; 
          entranceCrowdSound.pause(); 
          clearInterval(entranceFadeInterval); 
        }
      }, stepTime);
    } else {
      clearInterval(entranceFadeInterval); 
      entranceCrowdSound.pause(); 
      entranceCrowdSound.volume = 0;
    }
  } catch(e) {} 
};

window.playRandomMatchCrowd = function(volumeLevel = maxCrowdVolume) { 
  try { 
    matchCrowdSound.pause(); 
    matchCrowdSound.src = matchCrowdSounds[Math.floor(Math.random() * matchCrowdSounds.length)]; 
    matchCrowdSound.loop = true; 
    matchCrowdSound.volume = volumeLevel; 
    matchCrowdSound.currentTime = 0; 
    matchCrowdSound.play().catch(()=>{}); 
  } catch(e) {} 
};

window.stopMatchCrowd = function() { 
  try { matchCrowdSound.pause(); matchCrowdSound.loop = false; } catch(e) {} 
};

window.addEventListener('DOMContentLoaded', window.initBGM);