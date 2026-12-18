import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Award,
  Backpack,
  Binoculars,
  Compass,
  Crown,
  Flag,
  Gift,
  Globe2,
  HelpCircle,
  Lock,
  Map as MapIcon,
  MapPin,
  Plane,
  RotateCcw,
  Satellite,
  Scale,
  Ship,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock,
} from 'lucide-react';
import { COUNTRIES_DATA, CountryInfo } from '../data/countries';
import { GEOGRAPHY_QUIZ_BANK, QuizQuestion } from '../data/geographyQuiz';
import { GEO_GIFTS, GeoGift, GiftIconId, pickVictoryGift } from '../data/gifts';
import { CountryFlag, FLAG_SUPPORTED_ISO2 } from './CountryFlag';
import { WorldMap, MapFocusRegion } from './WorldMap';
import { soundFX } from '../utils/sound';

export type GameModeId = 'map_hunt' | 'capitals_duel' | 'flags_duel' | 'records_duel';
type GameStage = 'LOBBY' | 'PLAYING' | 'GAME_OVER';
type RegionScope = 'Barchasi' | 'Osiyo' | 'Yevropa' | 'Afrika' | 'Amerika';

interface MatchRecord {
  id: string;
  gameTitle: string;
  p1Name: string;
  p2Name: string;
  p1Score: number;
  p2Score: number;
  winner: string;
  giftNameUz?: string;
  dateStr: string;
}

interface EarnedGiftRecord {
  id: string;
  giftId: string;
  winnerName: string;
  gameTitle: string;
  dateStr: string;
}

const STORAGE_KEY = 'dunyo_atlasi_matches_v1';
const GIFTS_STORAGE_KEY = 'dunyo_atlasi_gifts_v1';

function renderGiftIcon(iconId: GiftIconId, className = 'w-7 h-7') {
  switch (iconId) {
    case 'globe':
      return <Globe2 className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'crown':
      return <Crown className={className} />;
    case 'binoculars':
      return <Binoculars className={className} />;
    case 'plane':
      return <Plane className={className} />;
    case 'map':
      return <MapIcon className={className} />;
    case 'ship':
      return <Ship className={className} />;
    case 'medal':
      return <Award className={className} />;
    case 'satellite':
      return <Satellite className={className} />;
    case 'backpack':
      return <Backpack className={className} />;
  }
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function filterByScope(list: CountryInfo[], scope: RegionScope): CountryInfo[] {
  if (scope === 'Barchasi') return list;
  if (scope === 'Amerika') {
    return list.filter(
      (c) => c.continent === 'Shimoliy Amerika' || c.continent === 'Janubiy Amerika'
    );
  }
  return list.filter((c) => c.continent === scope);
}

function scopeToMapRegion(scope: RegionScope): MapFocusRegion {
  if (scope === 'Osiyo') return 'Osiyo';
  if (scope === 'Yevropa') return 'Yevropa';
  if (scope === 'Afrika') return 'Afrika';
  return 'Dunyo';
}

interface DualRound {
  kind: 'capital' | 'flag' | 'quiz' | 'compare';
  promptUz: string;
  subHintUz?: string;
  flagIso2?: string;
  flagName?: string;
  options: string[];
  correctIdx: number;
  explanationUz: string;
}

export const TwoPlayerGames: React.FC = () => {
  const [stage, setStage] = useState<GameStage>('LOBBY');
  const [selectedGame, setSelectedGame] = useState<GameModeId>('capitals_duel');
  const [p1Name, setP1Name] = useState("1-O'quvchi");
  const [p2Name, setP2Name] = useState("2-O'quvchi");
  const [totalRounds, setTotalRounds] = useState<number>(8);
  const [regionScope, setRegionScope] = useState<RegionScope>('Barchasi');
  const [muted, setMuted] = useState<boolean>(false);

  // Scores & Match History
  const [p1Score, setP1Score] = useState(0);
  const [p2Score, setP2Score] = useState(0);
  const [p1CorrectCount, setP1CorrectCount] = useState(0);
  const [p2CorrectCount, setP2CorrectCount] = useState(0);
  const [roundIdx, setRoundIdx] = useState(0);

  const [history, setHistory] = useState<MatchRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as MatchRecord[]) : [];
    } catch {
      return [];
    }
  });

  // Victory Gifts (Padarkalar) State
  const [earnedGifts, setEarnedGifts] = useState<EarnedGiftRecord[]>(() => {
    try {
      const raw = localStorage.getItem(GIFTS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as EarnedGiftRecord[]) : [];
    } catch {
      return [];
    }
  });
  const [awardedGift, setAwardedGift] = useState<GeoGift | null>(null);
  const [giftOpened, setGiftOpened] = useState(false);
  const giftsSectionRef = useRef<HTMLDivElement | null>(null);

  // --- MAP HUNT STATE ---
  const [mapQueue, setMapQueue] = useState<CountryInfo[]>([]);
  const [activePlayer, setActivePlayer] = useState<1 | 2>(1);
  const [mapTimeLeft, setMapTimeLeft] = useState<number>(18);
  const [mapShowHint, setMapShowHint] = useState<boolean>(false);
  const [mapFeedback, setMapFeedback] = useState<{
    status: 'correct' | 'wrong' | 'timeout';
    clickedName?: string;
    targetKey: string;
    wrongKey?: string;
  } | null>(null);
  const [mapFocus, setMapFocus] = useState<MapFocusRegion>('Dunyo');

  // --- SPLIT-SCREEN DUEL STATE ---
  const [duelRounds, setDuelRounds] = useState<DualRound[]>([]);
  const [p1Locked, setP1Locked] = useState(false);
  const [p2Locked, setP2Locked] = useState(false);
  const [duelResolved, setDuelResolved] = useState<{
    winner: 1 | 2 | 0; // 0 = both locked / skipped
    chosenByP1?: number;
    chosenByP2?: number;
  } | null>(null);

  const timeoutRef = useRef<number | null>(null);

  const clearPendingTimeout = () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearPendingTimeout();
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundFX.muted = next;
  };

  const gameDefinitions: Array<{
    id: GameModeId;
    title: string;
    subtitle: string;
    modeTag: string;
    description: string;
    icon: React.ReactNode;
    cardClass: string;
    iconWrapClass: string;
    btnClass: string;
  }> = [
    {
      id: 'capitals_duel',
      title: 'Poytaxtlar Tezlik Bellashuvi',
      subtitle: 'Bir vaqtning o‘zida 2 o‘quvchi',
      modeTag: 'Ekranni bo‘lib o‘ynash',
      description:
        "Ekranda davlat nomi va bayrog'i chiqadi. Chap va o'ng tomondagi ikki o'quvchi to'g'ri poytaxtni birinchi bo'lib bosish uchun bellashadi.",
      icon: <Compass className="w-5 h-5 text-white" />,
      cardClass: 'from-sky-100/82 via-cyan-50/76 to-blue-100/82 border-white/70',
      iconWrapClass: 'bg-gradient-to-br from-sky-500 to-blue-600 shadow-xs',
      btnClass: 'bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700',
    },
    {
      id: 'map_hunt',
      title: 'Xaritadan Top!',
      subtitle: 'Navbatma-navbat xarita o‘yini',
      modeTag: 'Interaktiv xarita',
      description:
        "O'quvchilar navbat bilan doskaga chiqib, so'ralgan davlatni to'g'ridan-to'g'ri dunyo xaritasidan topib bosishadi. Har bir urinishga 18 soniya beriladi.",
      icon: <MapPin className="w-5 h-5 text-white" />,
      cardClass: 'from-emerald-100/82 via-teal-50/76 to-green-100/82 border-white/70',
      iconWrapClass: 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-xs',
      btnClass: 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700',
    },
    {
      id: 'flags_duel',
      title: 'Bayroqlar Bellashuvi',
      subtitle: 'Bir vaqtning o‘zida 2 o‘quvchi',
      modeTag: 'Tezkor reaksiya',
      description:
        "Markazda davlat bayrog'i ko'rsatiladi. Ikki o'quvchi bu bayroq qaysi mamlakatga tegishli ekanini birinchi bo'lib topishi kerak.",
      icon: <Flag className="w-5 h-5 text-white" />,
      cardClass: 'from-amber-100/82 via-yellow-50/76 to-orange-100/82 border-white/70',
      iconWrapClass: 'bg-gradient-to-br from-amber-500 to-orange-600 shadow-xs',
      btnClass: 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700',
    },
    {
      id: 'records_duel',
      title: 'Geografik Rekordlar va Taqqoslash',
      subtitle: 'Bir vaqtning o‘zida 2 o‘quvchi',
      modeTag: 'Maktab dasturi',
      description:
        "Qaysi davlat maydoni kattaroq? Aholisi ko'proq? Dunyodagi eng baland cho'qqi, uzun daryo va O'zbekiston geografiyasi bo'yicha bellashuv.",
      icon: <Scale className="w-5 h-5 text-white" />,
      cardClass: 'from-violet-100/82 via-fuchsia-50/76 to-indigo-100/82 border-white/70',
      iconWrapClass: 'bg-gradient-to-br from-violet-500 to-indigo-600 shadow-xs',
      btnClass: 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700',
    },
  ];

  const finishMatch = useCallback(
    (finalP1: number, finalP2: number, gameId: GameModeId) => {
      soundFX.playVictory();
      setStage('GAME_OVER');
      const titleMap: Record<GameModeId, string> = {
        map_hunt: 'Xaritadan Top!',
        capitals_duel: 'Poytaxtlar Bellashuvi',
        flags_duel: 'Bayroqlar Bellashuvi',
        records_duel: 'Geografik Rekordlar',
      };
      const cleanP1 = p1Name.trim() || "1-O'quvchi";
      const cleanP2 = p2Name.trim() || "2-O'quvchi";
      const isDraw = finalP1 === finalP2;
      const winner =
        finalP1 > finalP2 ? cleanP1 : finalP2 > finalP1 ? cleanP2 : 'Durrang';
      const timeNow = new Date().toLocaleTimeString('uz-UZ', {
        hour: '2-digit',
        minute: '2-digit',
      });

      let chosenGift: GeoGift | null = null;
      if (!isDraw || finalP1 > 0) {
        const ownedIds = earnedGifts.map((g) => g.giftId);
        chosenGift = pickVictoryGift(Math.max(finalP1, finalP2), ownedIds);
        const giftOwner = isDraw ? `${cleanP1} va ${cleanP2}` : winner;
        const newGiftEntry: EarnedGiftRecord = {
          id: `gift-${Date.now()}`,
          giftId: chosenGift.id,
          winnerName: giftOwner,
          gameTitle: titleMap[gameId],
          dateStr: timeNow,
        };
        setEarnedGifts((prev) => {
          const updatedGifts = [newGiftEntry, ...prev].slice(0, 40);
          try {
            localStorage.setItem(GIFTS_STORAGE_KEY, JSON.stringify(updatedGifts));
          } catch {
            // ignore storage quota
          }
          return updatedGifts;
        });
      }
      setAwardedGift(chosenGift);
      setGiftOpened(false);

      const newRecord: MatchRecord = {
        id: `${Date.now()}`,
        gameTitle: titleMap[gameId],
        p1Name: cleanP1,
        p2Name: cleanP2,
        p1Score: finalP1,
        p2Score: finalP2,
        winner,
        giftNameUz: chosenGift?.nameUz,
        dateStr: timeNow,
      };
      setHistory((prev) => {
        const updated = [newRecord, ...prev].slice(0, 8);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        } catch {
          // ignore storage quota
        }
        return updated;
      });
    },
    [p1Name, p2Name, earnedGifts]
  );

  // Build deck & start selected game
  const startGame = (gameId: GameModeId) => {
    clearPendingTimeout();
    setSelectedGame(gameId);
    setP1Score(0);
    setP2Score(0);
    setP1CorrectCount(0);
    setP2CorrectCount(0);
    setRoundIdx(0);
    setP1Locked(false);
    setP2Locked(false);
    setDuelResolved(null);
    setMapFeedback(null);
    setMapShowHint(false);
    setAwardedGift(null);
    setGiftOpened(false);

    const poolTier12 = filterByScope(
      COUNTRIES_DATA.filter((c) => c.gameTier <= 2 && c.continent !== 'Antarktida'),
      regionScope
    );
    const poolTier1 = filterByScope(
      COUNTRIES_DATA.filter((c) => c.gameTier === 1),
      regionScope
    );
    const effectivePool = poolTier1.length >= 6 ? poolTier1 : poolTier12;

    if (gameId === 'map_hunt') {
      const candidates = shuffle(
        effectivePool.filter((c) => c.areaNum > 20000) // avoid invisible tiny polygons on 110m map
      );
      const picked = candidates.slice(0, totalRounds);
      setMapQueue(picked);
      setActivePlayer(1);
      setMapTimeLeft(18);
      setMapFocus(scopeToMapRegion(regionScope));
      setStage('PLAYING');
      soundFX.playSelect();
      return;
    }

    if (gameId === 'capitals_duel') {
      const validCapitals = effectivePool.filter(
        (c) => !c.capitalUz.includes('/') && !c.capitalUz.includes("Yo'q")
      );
      const targets = shuffle(validCapitals).slice(0, totalRounds);
      const rounds: DualRound[] = targets.map((target) => {
        const distractors = shuffle(
          COUNTRIES_DATA.filter(
            (c) =>
              c.key !== target.key &&
              c.gameTier <= 2 &&
              !c.capitalUz.includes('/') &&
              !c.capitalUz.includes("Yo'q") &&
              c.capitalUz !== target.capitalUz
          )
        )
          .slice(0, 3)
          .map((d) => d.capitalUz);
        const allOpts = shuffle([target.capitalUz, ...distractors]);
        return {
          kind: 'capital',
          promptUz: `${target.nameUz} poytaxti qaysi?`,
          subHintUz: `${target.continent} · ${target.regionUz}`,
          flagIso2: target.iso2,
          flagName: target.nameUz,
          options: allOpts,
          correctIdx: allOpts.indexOf(target.capitalUz),
          explanationUz: `${target.nameUz}ning poytaxti — ${target.capitalUz}.`,
        };
      });
      setDuelRounds(rounds);
      setStage('PLAYING');
      soundFX.playSelect();
      return;
    }

    if (gameId === 'flags_duel') {
      const flagPool = filterByScope(
        COUNTRIES_DATA.filter((c) => FLAG_SUPPORTED_ISO2.includes(c.iso2.toUpperCase())),
        regionScope
      );
      const finalPool =
        flagPool.length >= 6
          ? flagPool
          : COUNTRIES_DATA.filter((c) => FLAG_SUPPORTED_ISO2.includes(c.iso2.toUpperCase()));
      const targets = shuffle(finalPool).slice(0, totalRounds);
      const rounds: DualRound[] = targets.map((target) => {
        const distractors = shuffle(
          COUNTRIES_DATA.filter((c) => c.key !== target.key && c.gameTier === 1)
        )
          .slice(0, 3)
          .map((d) => d.nameUz);
        const allOpts = shuffle([target.nameUz, ...distractors]);
        return {
          kind: 'flag',
          promptUz: "Bu bayroq qaysi davlatga tegishli?",
          subHintUz: `Qit'asi: ${target.continent}`,
          flagIso2: target.iso2,
          flagName: target.nameUz,
          options: allOpts,
          correctIdx: allOpts.indexOf(target.nameUz),
          explanationUz: `Bu ${target.nameUz} davlati bayrog'i (poytaxti — ${target.capitalUz}).`,
        };
      });
      setDuelRounds(rounds);
      setStage('PLAYING');
      soundFX.playSelect();
      return;
    }

    // records_duel: mix of Higher/Lower comparisons and Geography Quiz Bank
    const quizShuffled: QuizQuestion[] = shuffle(GEOGRAPHY_QUIZ_BANK);
    const comparePairs: DualRound[] = [];
    const majorCountries = shuffle(COUNTRIES_DATA.filter((c) => c.gameTier === 1));
    for (let i = 0; i + 1 < majorCountries.length && comparePairs.length < totalRounds; i += 2) {
      const a = majorCountries[i];
      const b = majorCountries[i + 1];
      const askArea = i % 4 === 0;
      const areaRatio = Math.max(a.areaNum, b.areaNum) / Math.max(1, Math.min(a.areaNum, b.areaNum));
      const popRatio = Math.max(a.popNum, b.popNum) / Math.max(0.1, Math.min(a.popNum, b.popNum));
      if (askArea && areaRatio >= 1.25) {
        const winner = a.areaNum > b.areaNum ? a : b;
        comparePairs.push({
          kind: 'compare',
          promptUz: 'Qaysi davlatning maydoni kattaroq?',
          subHintUz: 'Hududiy taqqoslash',
          options: [a.nameUz, b.nameUz],
          correctIdx: winner.key === a.key ? 0 : 1,
          explanationUz: `${a.nameUz}: ${a.area} · ${b.nameUz}: ${b.area}`,
        });
      } else if (popRatio >= 1.25) {
        const winner = a.popNum > b.popNum ? a : b;
        comparePairs.push({
          kind: 'compare',
          promptUz: "Qaysi davlatning aholisi ko'proq?",
          subHintUz: 'Demografik taqqoslash',
          options: [a.nameUz, b.nameUz],
          correctIdx: winner.key === a.key ? 0 : 1,
          explanationUz: `${a.nameUz}: ${a.population} · ${b.nameUz}: ${b.population}`,
        });
      }
    }

    const mixedRounds: DualRound[] = [];
    let qIdx = 0;
    let cIdx = 0;
    for (let r = 0; r < totalRounds; r++) {
      if ((r % 2 === 0 || cIdx >= comparePairs.length) && qIdx < quizShuffled.length) {
        const q = quizShuffled[qIdx++];
        mixedRounds.push({
          kind: 'quiz',
          promptUz: q.questionUz,
          subHintUz: q.category,
          options: [...q.options],
          correctIdx: q.correctIndex,
          explanationUz: q.explanationUz,
        });
      } else if (cIdx < comparePairs.length) {
        mixedRounds.push(comparePairs[cIdx++]);
      }
    }
    setDuelRounds(mixedRounds);
    setStage('PLAYING');
    soundFX.playSelect();
  };

  // --- MAP HUNT TIMER & HANDLERS ---
  const advanceMapRound = useCallback(
    (nextP1: number, nextP2: number) => {
      const nextIdx = roundIdx + 1;
      if (nextIdx >= mapQueue.length) {
        finishMatch(nextP1, nextP2, 'map_hunt');
        return;
      }
      setRoundIdx(nextIdx);
      setActivePlayer((prev) => (prev === 1 ? 2 : 1));
      setMapTimeLeft(18);
      setMapShowHint(false);
      setMapFeedback(null);
    },
    [roundIdx, mapQueue.length, finishMatch]
  );

  useEffect(() => {
    if (stage !== 'PLAYING' || selectedGame !== 'map_hunt' || mapFeedback !== null) {
      return;
    }
    const timer = window.setInterval(() => {
      setMapTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          const target = mapQueue[roundIdx];
          if (target) {
            soundFX.playWrong();
            setMapFeedback({
              status: 'timeout',
              targetKey: target.key,
            });
            timeoutRef.current = window.setTimeout(() => {
              advanceMapRound(p1Score, p2Score);
            }, 2200);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage, selectedGame, mapFeedback, mapQueue, roundIdx, p1Score, p2Score, advanceMapRound]);

  const handleMapClickInGame = (
    clickedCountry: CountryInfo | undefined,
    rawKey: string,
    rawName: string
  ) => {
    if (mapFeedback !== null) return;
    const target = mapQueue[roundIdx];
    if (!target) return;

    const clickedKey = clickedCountry ? clickedCountry.key : rawKey;
    const isRight = clickedKey === target.key;

    let nextP1 = p1Score;
    let nextP2 = p2Score;

    if (isRight) {
      const bonus = mapTimeLeft >= 12 ? 3 : 0;
      const pts = 10 + bonus;
      soundFX.playCorrect();
      if (activePlayer === 1) {
        nextP1 += pts;
        setP1Score(nextP1);
        setP1CorrectCount((c) => c + 1);
      } else {
        nextP2 += pts;
        setP2Score(nextP2);
        setP2CorrectCount((c) => c + 1);
      }
      setMapFeedback({
        status: 'correct',
        targetKey: target.key,
      });
    } else {
      soundFX.playWrong();
      setMapFeedback({
        status: 'wrong',
        clickedName: clickedCountry?.nameUz || rawName,
        targetKey: target.key,
        wrongKey: clickedKey,
      });
    }

    timeoutRef.current = window.setTimeout(() => {
      advanceMapRound(nextP1, nextP2);
    }, 2000);
  };

  // --- SPLIT-SCREEN DUEL HANDLERS ---
  const currentDuelRound = duelRounds[roundIdx];

  const advanceDuelRound = useCallback(
    (nextP1: number, nextP2: number) => {
      const nextIdx = roundIdx + 1;
      if (nextIdx >= duelRounds.length) {
        finishMatch(nextP1, nextP2, selectedGame);
        return;
      }
      setRoundIdx(nextIdx);
      setP1Locked(false);
      setP2Locked(false);
      setDuelResolved(null);
    },
    [roundIdx, duelRounds.length, finishMatch, selectedGame]
  );

  const handleDuelAnswer = useCallback(
    (player: 1 | 2, optionIdx: number) => {
      if (stage !== 'PLAYING' || !currentDuelRound || duelResolved) return;
      if (player === 1 && p1Locked) return;
      if (player === 2 && p2Locked) return;

      const isCorrect = optionIdx === currentDuelRound.correctIdx;

      if (isCorrect) {
        soundFX.playCorrect();
        const nextP1 = player === 1 ? p1Score + 10 : p1Score;
        const nextP2 = player === 2 ? p2Score + 10 : p2Score;
        if (player === 1) {
          setP1Score(nextP1);
          setP1CorrectCount((c) => c + 1);
        } else {
          setP2Score(nextP2);
          setP2CorrectCount((c) => c + 1);
        }
        setDuelResolved({
          winner: player,
          chosenByP1: player === 1 ? optionIdx : undefined,
          chosenByP2: player === 2 ? optionIdx : undefined,
        });
        timeoutRef.current = window.setTimeout(() => {
          advanceDuelRound(nextP1, nextP2);
        }, 1600);
      } else {
        soundFX.playWrong();
        const nextP1Locked = player === 1 ? true : p1Locked;
        const nextP2Locked = player === 2 ? true : p2Locked;
        if (player === 1) setP1Locked(true);
        if (player === 2) setP2Locked(true);

        // If both players missed, reveal answer and continue
        if (nextP1Locked && nextP2Locked) {
          setDuelResolved({
            winner: 0,
            chosenByP1: player === 1 ? optionIdx : undefined,
            chosenByP2: player === 2 ? optionIdx : undefined,
          });
          timeoutRef.current = window.setTimeout(() => {
            advanceDuelRound(p1Score, p2Score);
          }, 1800);
        }
      }
    },
    [
      stage,
      currentDuelRound,
      duelResolved,
      p1Locked,
      p2Locked,
      p1Score,
      p2Score,
      advanceDuelRound,
    ]
  );

  // Keyboard support for simultaneous 2-player classroom keyboard play
  useEffect(() => {
    if (stage !== 'PLAYING' || selectedGame === 'map_hunt' || !currentDuelRound) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();
      const optCount = currentDuelRound.options.length;
      // Player 1: 1, 2, 3, 4
      if (key === '1' && optCount >= 1) handleDuelAnswer(1, 0);
      if (key === '2' && optCount >= 2) handleDuelAnswer(1, 1);
      if (key === '3' && optCount >= 3) handleDuelAnswer(1, 2);
      if (key === '4' && optCount >= 4) handleDuelAnswer(1, 3);
      // Player 2: 7, 8, 9, 0
      if (key === '7' && optCount >= 1) handleDuelAnswer(2, 0);
      if (key === '8' && optCount >= 2) handleDuelAnswer(2, 1);
      if (key === '9' && optCount >= 3) handleDuelAnswer(2, 2);
      if (key === '0' && optCount >= 4) handleDuelAnswer(2, 3);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, selectedGame, currentDuelRound, handleDuelAnswer]);

  // =================== RENDER: LOBBY ===================
  if (stage === 'LOBBY') {
    const unlockedGiftIds = new Set(earnedGifts.map((g) => g.giftId));

    return (
      <div className="space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 bg-gradient-to-r from-violet-100/80 via-sky-50/75 to-amber-100/80 backdrop-blur-md rounded-xl border border-white/65 p-4 sm:p-5 shadow-sm">
          <div className="max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
              2 o'quvchi uchun geografik bellashuvlar
            </h1>
            <p className="text-sm sm:text-base text-slate-800 mt-1.5 leading-relaxed">
              Doska yoki kompyuter oldiga ikki nafar o'quvchi chiqib bellashsin — g'oliblar uchun
              maxsus geografik sovg'alar (padarkalar) tayyor!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => giftsSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="h-10 px-3.5 rounded-lg border border-white/70 bg-gradient-to-r from-amber-400/85 to-orange-500/85 hover:from-amber-500 hover:to-orange-600 text-white text-xs font-bold flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-xs"
            >
              <Gift className="w-4 h-4" />
              <span>
                Sovg'alar sandig'i ({unlockedGiftIds.size}/{GEO_GIFTS.length})
              </span>
            </button>

            <button
              type="button"
              onClick={toggleMute}
              className="h-10 px-3.5 rounded-lg border border-white/75 bg-white/65 backdrop-blur-sm text-xs font-semibold text-slate-900 hover:bg-white/90 flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{muted ? "Ovoz o'chirilgan" : 'Ovoz yoqilgan'}</span>
            </button>
          </div>
        </div>

        {/* Setup Bar: Player Names, Rounds, Region */}
        <div className="rounded-xl border border-white/65 bg-gradient-to-r from-sky-100/78 via-indigo-50/74 to-amber-100/78 backdrop-blur-md p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 shadow-sm">
          <div>
            <label className="block text-xs font-semibold text-sky-950 mb-1.5">
              1-O'quvchi (Chap tomon)
            </label>
            <input
              type="text"
              value={p1Name}
              onChange={(e) => setP1Name(e.target.value)}
              maxLength={22}
              placeholder="1-O'quvchi ismi"
              className="w-full h-10 px-3 rounded-lg border border-white/80 bg-white/75 backdrop-blur-sm text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-amber-950 mb-1.5">
              2-O'quvchi (O'ng tomon)
            </label>
            <input
              type="text"
              value={p2Name}
              onChange={(e) => setP2Name(e.target.value)}
              maxLength={22}
              placeholder="2-O'quvchi ismi"
              className="w-full h-10 px-3 rounded-lg border border-white/80 bg-white/75 backdrop-blur-sm text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-indigo-950 mb-1.5">
              Raundlar soni
            </label>
            <div className="grid grid-cols-3 gap-1 p-1 bg-white/45 backdrop-blur-sm rounded-lg border border-white/70 h-10">
              {[6, 8, 10].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setTotalRounds(num)}
                  className={`text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    totalRounds === num
                      ? 'bg-white/95 text-slate-900 shadow-xs'
                      : 'text-slate-800 hover:bg-white/45'
                  }`}
                >
                  {num} ta
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-indigo-950 mb-1.5">
              Hudud qamrovi
            </label>
            <select
              value={regionScope}
              onChange={(e) => setRegionScope(e.target.value as RegionScope)}
              className="w-full h-10 px-3 rounded-lg border border-white/80 bg-white/75 backdrop-blur-sm text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 cursor-pointer"
            >
              <option value="Barchasi">Butun dunyo</option>
              <option value="Osiyo">Osiyo</option>
              <option value="Yevropa">Yevropa</option>
              <option value="Afrika">Afrika</option>
              <option value="Amerika">Amerika</option>
            </select>
          </div>
        </div>

        {/* 4 Game Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {gameDefinitions.map((g) => (
            <div
              key={g.id}
              className={`rounded-xl border bg-gradient-to-br ${g.cardClass} backdrop-blur-md p-6 flex flex-col justify-between gap-5 shadow-sm transition-transform hover:-translate-y-0.5`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div
                    className={`w-11 h-11 rounded-lg flex items-center justify-center shrink-0 ${g.iconWrapClass}`}
                  >
                    {g.icon}
                  </div>
                  <span className="text-xs font-semibold text-slate-700 pt-1">
                    {g.subtitle} · {g.modeTag}
                  </span>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight">{g.title}</h2>
                  <p className="text-sm text-slate-800 mt-1.5 leading-relaxed">{g.description}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => startGame(g.id)}
                className={`w-full py-3 px-4 rounded-lg text-white text-sm font-semibold transition-all shadow-xs cursor-pointer whitespace-nowrap ${g.btnClass}`}
              >
                O'yinni boshlash
              </button>
            </div>
          ))}
        </div>

        {/* Gift Trophy Chest (Sovg'alar sandig'i) */}
        <div
          ref={giftsSectionRef}
          className="rounded-xl border border-white/65 bg-gradient-to-br from-amber-100/80 via-rose-50/75 to-violet-100/80 backdrop-blur-md p-5 sm:p-6 space-y-4 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-rose-500 text-white flex items-center justify-center shadow-xs shrink-0">
                <Gift className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Sovg'alar sandig'i (Padarkalar kolleksiyasi)
                </h3>
                <p className="text-xs text-slate-800">
                  O'yinlarda g'olib bo'ling va barcha {GEO_GIFTS.length} ta noyob geografik sovg'ani
                  yig'ing!
                </p>
              </div>
            </div>

            {earnedGifts.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setEarnedGifts([]);
                  try {
                    localStorage.removeItem(GIFTS_STORAGE_KEY);
                  } catch {
                    // ignore
                  }
                }}
                className="text-xs font-semibold text-slate-700 hover:text-slate-950 cursor-pointer"
              >
                Sandiqni tozalash
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {GEO_GIFTS.map((gift) => {
              const matches = earnedGifts.filter((e) => e.giftId === gift.id);
              const unlocked = matches.length > 0;
              const latest = matches[0];

              return (
                <div
                  key={gift.id}
                  className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 transition-all ${
                    unlocked
                      ? `bg-gradient-to-br ${gift.cardGradient} border-white/80 shadow-xs`
                      : 'bg-white/40 border-white/60 text-slate-500'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                        unlocked ? `${gift.iconBg} shadow-xs` : 'bg-white/55 text-slate-400'
                      }`}
                    >
                      {unlocked ? renderGiftIcon(gift.iconId, 'w-5 h-5') : <Lock className="w-4 h-4" />}
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        unlocked ? gift.badgeClass : 'bg-white/65 text-slate-600'
                      }`}
                    >
                      {gift.rarity}
                    </span>
                  </div>

                  <div>
                    <div
                      className={`text-sm font-bold leading-snug ${
                        unlocked ? 'text-slate-900' : 'text-slate-700'
                      }`}
                    >
                      {gift.nameUz}
                    </div>
                    <div className="text-[11px] mt-0.5 leading-snug">
                      {unlocked ? (
                        <span className="text-slate-800 font-medium">
                          {matches.length} marta · Oxirgi: {latest.winnerName}
                        </span>
                      ) : (
                        <span className="text-slate-600">Yutib oching</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Classroom Session Results */}
        {history.length > 0 && (
          <div className="rounded-xl border border-white/65 bg-gradient-to-br from-sky-100/78 via-indigo-50/74 to-emerald-100/78 backdrop-blur-md p-5 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">So'nggi bellashuv natijalari</h3>
              <button
                type="button"
                onClick={() => {
                  setHistory([]);
                  try {
                    localStorage.removeItem(STORAGE_KEY);
                  } catch {
                    // ignore
                  }
                }}
                className="text-xs font-semibold text-slate-700 hover:text-slate-950 cursor-pointer"
              >
                Tarixni tozalash
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-white/65 text-xs text-sky-950 font-semibold">
                    <th className="py-2 pr-4">O'yin turi</th>
                    <th className="py-2 px-3">Ishtirokchilar</th>
                    <th className="py-2 px-3 text-right">Hisob</th>
                    <th className="py-2 px-3">G'olib</th>
                    <th className="py-2 px-3">Yutilgan sovg'a</th>
                    <th className="py-2 pl-3 text-right">Vaqt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/55">
                  {history.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 pr-4 font-semibold text-slate-900">{item.gameTitle}</td>
                      <td className="py-2.5 px-3 text-slate-800">
                        {item.p1Name} vs {item.p2Name}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-tabular font-bold text-slate-900">
                        {item.p1Score} : {item.p2Score}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-emerald-800">{item.winner}</td>
                      <td className="py-2.5 px-3 text-xs font-semibold text-amber-900">
                        {item.giftNameUz ? item.giftNameUz : '—'}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono-tabular text-xs text-slate-700">
                        {item.dateStr}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =================== RENDER: GAME OVER ===================
  if (stage === 'GAME_OVER') {
    const cleanP1 = p1Name.trim() || "1-O'quvchi";
    const cleanP2 = p2Name.trim() || "2-O'quvchi";
    const isDraw = p1Score === p2Score;
    const winnerName = p1Score > p2Score ? cleanP1 : cleanP2;

    return (
      <div className="max-w-3xl mx-auto py-4">
        <div className="rounded-xl border border-white/70 bg-gradient-to-br from-amber-100/82 via-sky-50/78 to-violet-100/82 backdrop-blur-md p-6 sm:p-8 text-center space-y-6 shadow-md animate-subtle-pop">
          <div className="w-14 h-14 mx-auto rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-sm">
            <Trophy className="w-7 h-7" />
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-indigo-900">Bellashuv yakunlandi</div>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
              {isDraw ? 'Do‘stona durrang!' : `G‘olib: ${winnerName}`}
            </h2>
          </div>

          {/* Score Comparison */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
            <div
              className={`p-5 rounded-xl border ${
                p1Score >= p2Score
                  ? 'bg-gradient-to-br from-sky-200/75 to-blue-100/75 border-sky-400/70 shadow-xs'
                  : 'bg-white/55 border-white/75'
              }`}
            >
              <div className="text-xs font-semibold text-sky-900">{cleanP1}</div>
              <div className="text-4xl font-bold text-slate-900 font-mono-tabular mt-1">
                {p1Score} <span className="text-base font-medium text-slate-700">ball</span>
              </div>
              <div className="text-xs text-slate-800 mt-2">
                To'g'ri javoblar: <span className="font-semibold">{p1CorrectCount}</span>
              </div>
            </div>

            <div
              className={`p-5 rounded-xl border ${
                p2Score >= p1Score
                  ? 'bg-gradient-to-br from-amber-200/75 to-orange-100/75 border-amber-400/70 shadow-xs'
                  : 'bg-white/55 border-white/75'
              }`}
            >
              <div className="text-xs font-semibold text-amber-900">{cleanP2}</div>
              <div className="text-4xl font-bold text-slate-900 font-mono-tabular mt-1">
                {p2Score} <span className="text-base font-medium text-slate-700">ball</span>
              </div>
              <div className="text-xs text-slate-800 mt-2">
                To'g'ri javoblar: <span className="font-semibold">{p2CorrectCount}</span>
              </div>
            </div>
          </div>

          {/* Victory Gift Box (Padarka) Reveal */}
          {awardedGift ? (
            !giftOpened ? (
              <div className="rounded-xl border border-white/80 bg-gradient-to-r from-rose-200/75 via-amber-100/80 to-violet-200/75 p-6 space-y-4 shadow-sm">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-rose-500 via-amber-500 to-orange-500 text-white flex items-center justify-center shadow-md animate-gift-float">
                  <Gift className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-bold uppercase tracking-wider text-rose-800">
                    G'olib uchun padarka!
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">
                    {isDraw
                      ? `${cleanP1} va ${cleanP2} uchun do'stlik sovg'asi tayyor!`
                      : `Tabriklaymiz, ${winnerName}! Maxsus sovg'ani oching:`}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playGiftOpen();
                    setGiftOpened(true);
                  }}
                  className="py-3 px-7 rounded-xl bg-gradient-to-r from-rose-500 via-amber-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white text-sm font-bold shadow-md transition-transform hover:scale-105 inline-flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Sovg'ani ochish!</span>
                </button>
              </div>
            ) : (
              <div
                className={`rounded-xl border border-white/85 bg-gradient-to-br ${awardedGift.cardGradient} p-6 space-y-3 shadow-sm animate-subtle-pop`}
              >
                <div className="flex items-center justify-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-md text-xs font-bold ${awardedGift.badgeClass}`}>
                    {awardedGift.rarity} sovg'a
                  </span>
                </div>
                <div
                  className={`w-16 h-16 mx-auto rounded-2xl ${awardedGift.iconBg} flex items-center justify-center shadow-md`}
                >
                  {renderGiftIcon(awardedGift.iconId, 'w-8 h-8')}
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">{awardedGift.nameUz}</h3>
                  <p className="text-sm text-slate-800 mt-1 max-w-md mx-auto">
                    {awardedGift.descriptionUz}
                  </p>
                </div>
                <div className="text-xs font-semibold text-emerald-900">
                  Sovg'alar sandig'iga qo'shildi!
                </div>
              </div>
            )
          ) : (
            <div className="rounded-xl border border-white/70 bg-white/55 p-4 text-sm text-slate-800">
              Sovg'a (padarka) yutish uchun kamida bitta savolga to'g'ri javob bering!
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => startGame(selectedGame)}
              className="py-2.5 px-6 rounded-lg bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white text-sm font-semibold transition-all shadow-xs flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Yana o'ynash</span>
            </button>
            <button
              type="button"
              onClick={() => setStage('LOBBY')}
              className="py-2.5 px-6 rounded-lg border border-white/80 bg-white/70 hover:bg-white/95 text-slate-900 text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>O'yinlar ro'yxatiga qaytish</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =================== RENDER: ACTIVE PLAY HUD ===================
  const cleanP1 = p1Name.trim() || "1-O'quvchi";
  const cleanP2 = p2Name.trim() || "2-O'quvchi";
  const totalCount = selectedGame === 'map_hunt' ? mapQueue.length : duelRounds.length;

  const ArenaTopHud = (
    <div className="rounded-xl border border-white/65 bg-gradient-to-r from-sky-100/78 via-indigo-50/74 to-amber-100/78 backdrop-blur-md p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-4 shadow-sm">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => {
            clearPendingTimeout();
            setStage('LOBBY');
          }}
          className="h-9 px-3 rounded-lg border border-white/80 bg-white/70 hover:bg-white/95 text-xs font-semibold text-slate-900 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Chiqish</span>
        </button>
        <div className="text-sm font-bold text-slate-900 font-mono-tabular">
          Raund {Math.min(roundIdx + 1, totalCount)} / {totalCount}
        </div>
      </div>

      {/* Live 2-Player Scoreboard */}
      <div className="flex items-center gap-3 sm:gap-6">
        <div
          className={`px-3.5 py-1.5 rounded-lg border transition-colors ${
            selectedGame === 'map_hunt' && activePlayer === 1
              ? 'bg-sky-600 text-white border-sky-700 shadow-xs'
              : 'bg-sky-200/70 text-slate-900 border-white/80'
          }`}
        >
          <div className="text-[11px] font-semibold opacity-85">{cleanP1}</div>
          <div className="text-lg font-bold font-mono-tabular leading-tight">{p1Score} ball</div>
        </div>

        <span className="text-xs font-bold text-slate-700">VS</span>

        <div
          className={`px-3.5 py-1.5 rounded-lg border transition-colors ${
            selectedGame === 'map_hunt' && activePlayer === 2
              ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
              : 'bg-amber-200/70 text-slate-900 border-white/80'
          }`}
        >
          <div className="text-[11px] font-semibold opacity-85">{cleanP2}</div>
          <div className="text-lg font-bold font-mono-tabular leading-tight">{p2Score} ball</div>
        </div>
      </div>

      <button
        type="button"
        onClick={toggleMute}
        aria-label={muted ? 'Ovozni yoqish' : "Ovozni o'chirish"}
        className="h-9 w-9 rounded-lg border border-white/80 bg-white/70 hover:bg-white/95 flex items-center justify-center text-slate-800 cursor-pointer"
      >
        {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
      </button>
    </div>
  );

  // =================== RENDER: MAP HUNT GAME ===================
  if (selectedGame === 'map_hunt') {
    const target = mapQueue[roundIdx];
    const currentTurnName = activePlayer === 1 ? cleanP1 : cleanP2;

    return (
      <div className="space-y-4">
        {ArenaTopHud}

        {target && (
          <div className="rounded-xl border border-white/65 bg-gradient-to-r from-emerald-100/80 via-sky-50/76 to-teal-100/80 backdrop-blur-md p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-4">
              <CountryFlag iso2={target.iso2} name={target.nameUz} size="lg" />
              <div>
                <div className="text-xs font-semibold text-slate-700">
                  Navbat:{' '}
                  <span className={activePlayer === 1 ? 'text-sky-800 font-bold' : 'text-amber-800 font-bold'}>
                    {currentTurnName}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  Xaritadan toping: {target.nameUz}
                </h2>
                {mapShowHint && (
                  <p className="text-xs text-sky-900 font-semibold mt-0.5">
                    Yordam: {target.continent} · {target.regionUz} · Poytaxti: {target.capitalUz}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {!mapShowHint && !mapFeedback && (
                <button
                  type="button"
                  onClick={() => setMapShowHint(true)}
                  className="h-10 px-3.5 rounded-lg border border-white/80 bg-white/70 hover:bg-white/95 text-xs font-semibold text-slate-800 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>Yordam</span>
                </button>
              )}

              <div
                className={`h-10 px-4 rounded-lg border flex items-center gap-2 font-mono-tabular font-bold text-sm ${
                  mapTimeLeft <= 5
                    ? 'bg-red-100/90 border-red-300 text-red-800'
                    : 'bg-white/75 border-white/80 text-slate-900'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>{mapTimeLeft} s</span>
              </div>
            </div>
          </div>
        )}

        {/* Map feedback banner */}
        {mapFeedback && target && (
          <div
            className={`rounded-xl border p-3.5 flex items-center justify-between text-sm font-medium backdrop-blur-md animate-subtle-pop ${
              mapFeedback.status === 'correct'
                ? 'bg-emerald-100/90 border-emerald-300 text-emerald-950'
                : 'bg-red-100/90 border-red-300 text-red-950'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {mapFeedback.status === 'correct' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              ) : (
                <XCircle className="w-5 h-5 text-red-700 shrink-0" />
              )}
              <span>
                {mapFeedback.status === 'correct'
                  ? `Barakalla, ${currentTurnName}! ${target.nameUz} to'g'ri topildi.`
                  : mapFeedback.status === 'timeout'
                  ? `Vaqt tugadi! To'g'ri javob yashil rangda ko'rsatildi: ${target.nameUz}.`
                  : `Xato! Siz ${mapFeedback.clickedName}ni bosdingiz. To'g'ri javob yashil rangda: ${target.nameUz}.`}
              </span>
            </div>
          </div>
        )}

        <WorldMap
          mode="game"
          correctKey={mapFeedback?.targetKey || null}
          wrongKey={mapFeedback?.wrongKey || null}
          focusRegion={mapFocus}
          onFocusRegionChange={setMapFocus}
          onSelectCountry={handleMapClickInGame}
          heightClass="h-[430px] sm:h-[500px]"
        />
      </div>
    );
  }

  // =================== RENDER: SPLIT-SCREEN 2-PLAYER DUELS ===================
  const p1Keys = ['1', '2', '3', '4'];
  const p2Keys = ['7', '8', '9', '0'];

  return (
    <div className="space-y-4">
      {ArenaTopHud}

      {currentDuelRound && (
        <div className="space-y-4">
          {/* Center Question Stage */}
          <div className="rounded-xl border border-white/65 bg-gradient-to-br from-indigo-100/82 via-sky-50/78 to-violet-100/82 backdrop-blur-md p-6 text-center space-y-4 shadow-sm">
            {currentDuelRound.subHintUz && (
              <div className="text-xs font-semibold text-indigo-900">{currentDuelRound.subHintUz}</div>
            )}

            {currentDuelRound.flagIso2 && (
              <div className="flex justify-center">
                <CountryFlag
                  iso2={currentDuelRound.flagIso2}
                  name={currentDuelRound.flagName}
                  size="xl"
                  className="shadow-sm"
                />
              </div>
            )}

            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
              {currentDuelRound.promptUz}
            </h2>

            {duelResolved && (
              <div
                className={`max-w-xl mx-auto p-3 rounded-lg border text-sm font-medium animate-subtle-pop ${
                  duelResolved.winner === 1
                    ? 'bg-sky-200/80 border-sky-300 text-sky-950'
                    : duelResolved.winner === 2
                    ? 'bg-amber-200/80 border-amber-300 text-amber-950'
                    : 'bg-white/75 border-white/80 text-slate-900'
                }`}
              >
                {duelResolved.winner === 1
                  ? `${cleanP1} birinchi bo'lib to'g'ri topdi (+10 ball)! `
                  : duelResolved.winner === 2
                  ? `${cleanP2} birinchi bo'lib to'g'ri topdi (+10 ball)! `
                  : "Ikkala o'quvchi ham xato qildi. "}
                <span className="font-normal text-slate-800">{currentDuelRound.explanationUz}</span>
              </div>
            )}
          </div>

          {/* True Split-Screen Player Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* LEFT ZONE: PLAYER 1 */}
            <div
              className={`rounded-xl border p-5 space-y-4 transition-colors backdrop-blur-md shadow-sm ${
                p1Locked && !duelResolved
                  ? 'bg-slate-200/70 border-white/60 opacity-75'
                  : 'bg-gradient-to-br from-sky-100/84 via-cyan-50/78 to-blue-100/84 border-white/70'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-base font-bold text-sky-950">{cleanP1}</span>
                <span className="text-xs font-semibold text-sky-900">
                  {p1Locked && !duelResolved
                    ? 'Xato · Bu raundda bloklandi'
                    : 'Tugmalar: 1–4'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {currentDuelRound.options.map((opt, idx) => {
                  const isCorrectOpt = duelResolved && idx === currentDuelRound.correctIdx;
                  const isWrongPicked =
                    duelResolved &&
                    duelResolved.chosenByP1 === idx &&
                    idx !== currentDuelRound.correctIdx;

                  let btnStyle =
                    'bg-white/70 hover:bg-white/95 border-white/80 text-slate-900 shadow-2xs';
                  if (isCorrectOpt) {
                    btnStyle = 'bg-emerald-600 border-emerald-700 text-white shadow-xs';
                  } else if (isWrongPicked) {
                    btnStyle = 'bg-red-600 border-red-700 text-white shadow-xs';
                  } else if (p1Locked || duelResolved) {
                    btnStyle = 'bg-white/40 border-white/50 text-slate-500';
                  }

                  return (
                    <button
                      key={`p1-${idx}`}
                      type="button"
                      disabled={p1Locked || Boolean(duelResolved)}
                      onClick={() => handleDuelAnswer(1, idx)}
                      className={`min-h-[54px] px-4 py-3 rounded-lg border text-left font-semibold text-base transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-not-allowed ${btnStyle}`}
                    >
                      <span className="truncate">{opt}</span>
                      <span className="text-xs font-mono-tabular opacity-65 shrink-0">
                        {p1Keys[idx]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* RIGHT ZONE: PLAYER 2 */}
            <div
              className={`rounded-xl border p-5 space-y-4 transition-colors backdrop-blur-md shadow-sm ${
                p2Locked && !duelResolved
                  ? 'bg-slate-200/70 border-white/60 opacity-75'
                  : 'bg-gradient-to-br from-amber-100/84 via-orange-50/78 to-yellow-100/84 border-white/70'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-base font-bold text-amber-950">{cleanP2}</span>
                <span className="text-xs font-semibold text-amber-900">
                  {p2Locked && !duelResolved
                    ? 'Xato · Bu raundda bloklandi'
                    : 'Tugmalar: 7–0'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {currentDuelRound.options.map((opt, idx) => {
                  const isCorrectOpt = duelResolved && idx === currentDuelRound.correctIdx;
                  const isWrongPicked =
                    duelResolved &&
                    duelResolved.chosenByP2 === idx &&
                    idx !== currentDuelRound.correctIdx;

                  let btnStyle =
                    'bg-white/70 hover:bg-white/95 border-white/80 text-slate-900 shadow-2xs';
                  if (isCorrectOpt) {
                    btnStyle = 'bg-emerald-600 border-emerald-700 text-white shadow-xs';
                  } else if (isWrongPicked) {
                    btnStyle = 'bg-red-600 border-red-700 text-white shadow-xs';
                  } else if (p2Locked || duelResolved) {
                    btnStyle = 'bg-white/40 border-white/50 text-slate-500';
                  }

                  return (
                    <button
                      key={`p2-${idx}`}
                      type="button"
                      disabled={p2Locked || Boolean(duelResolved)}
                      onClick={() => handleDuelAnswer(2, idx)}
                      className={`min-h-[54px] px-4 py-3 rounded-lg border text-left font-semibold text-base transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-not-allowed ${btnStyle}`}
                    >
                      <span className="truncate">{opt}</span>
                      <span className="text-xs font-mono-tabular opacity-65 shrink-0">
                        {p2Keys[idx]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
