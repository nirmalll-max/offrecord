import React, { useState, useEffect, useRef, useCallback } from 'react';
import Navbar from './components/Navbar';
import HeroCollage from './components/HeroCollage';
import PillConsole from './components/PillConsole';
import WaitingRadar from './components/WaitingRadar';
import ChatRoom from './components/ChatRoom';
import CountryUnlockModal from './components/CountryUnlockModal';
import { detectUserCountry } from './lib/geo';
import { MatchmakerClient, generateSessionId } from './lib/matchmaker';
import { isSupabaseConfigured } from './lib/supabaseClient';
import { playSoftPop } from './lib/sound';
import { ADS_CONFIG, triggerVignetteAd } from './config/ads';

const UNLOCK_STORAGE_KEY = 'offrecord_country_unlock_until';
const TARGET_COUNTRY_KEY = 'offrecord_target_country';

function getStoredUnlockRemaining() {
  if (typeof window === 'undefined') return 0;
  const raw = window.localStorage.getItem(UNLOCK_STORAGE_KEY);
  const until = raw ? Number(raw) : 0;
  return Math.max(0, until - Date.now());
}

export default function App() {
  const [view, setView] = useState('landing'); // 'landing' | 'searching' | 'chatting' | 'disconnected'
  const [geo, setGeo] = useState({
    countryCode: 'UN',
    countryName: 'Detecting...',
    flag: '🌐',
  });
  const [incognito, setIncognito] = useState(false);

  // Matchmaking preferences
  const [tags, setTags] = useState(['2am', 'music']);
  const [mood, setMood] = useState('yapping');
  const [matchScope, setMatchScope] = useState('worldwide');
  const [targetCountry, setTargetCountry] = useState(
    () => (typeof window !== 'undefined' && window.localStorage.getItem(TARGET_COUNTRY_KEY)) || 'US'
  );
  const [roomCode, setRoomCode] = useState('');
  const [turnstileVerified, setTurnstileVerified] = useState(
    !import.meta.env.VITE_TURNSTILE_SITE_KEY
  );

  // Country filter unlock state (60 mins in localStorage)
  const [countryUnlockRemainingMs, setCountryUnlockRemainingMs] = useState(getStoredUnlockRemaining);
  const [unlockModalOpen, setUnlockModalOpen] = useState(false);

  // Live stats
  const [stats, setStats] = useState({
    onlineCount: 1,
    countryCount: 0,
    isDemoMode: !isSupabaseConfigured,
  });

  // Active chat state
  const [peer, setPeer] = useState(null);
  const [sharedTags, setSharedTags] = useState([]);
  const [messages, setMessages] = useState([]);
  const [isPeerTyping, setIsPeerTyping] = useState(false);
  const [muted, setMuted] = useState(false);
  const [skipCount, setSkipCount] = useState(0);

  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  const sessionIdRef = useRef(generateSessionId());
  const matchmakerRef = useRef(null);

  // Keep unlock countdown updated every 30s
  useEffect(() => {
    const interval = setInterval(() => {
      const rem = getStoredUnlockRemaining();
      setCountryUnlockRemainingMs(rem);
      if (rem <= 0 && matchScope === 'country') {
        setMatchScope('worldwide');
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [matchScope]);

  // Detect country via /api/geo with fallback to api.country.is
  useEffect(() => {
    let active = true;
    detectUserCountry().then((detected) => {
      if (!active) return;
      setGeo(detected);
      matchmakerRef.current?.updateProfile({
        countryCode: detected.countryCode,
        countryName: detected.countryName,
        flag: detected.flag,
      });
    });
    return () => {
      active = false;
    };
  }, []);

  // Initialize Matchmaker
  useEffect(() => {
    const client = new MatchmakerClient({
      sessionId: sessionIdRef.current,
      onStats: (nextStats) => {
        setStats(nextStats);
      },
      onMatched: ({ peer: matchedPeer, sharedTags: common }) => {
        setPeer(matchedPeer);
        setSharedTags(common || []);
        setMessages([]);
        setIsPeerTyping(false);
        setView('chatting');
        playSoftPop(mutedRef.current, 'match');
      },
      onMessage: (payload) => {
        setIsPeerTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: payload.id || `m_${Date.now()}`,
            from: 'peer',
            text: payload.text,
            timestamp: payload.timestamp || Date.now(),
          },
        ]);
        playSoftPop(mutedRef.current, 'receive');
      },
      onTyping: (typing) => {
        setIsPeerTyping(typing);
      },
      onDuelEvent: (payload) => {
        if (payload.type === 'duel_start') {
          setMessages((prev) => [
            ...prev,
            {
              id: `duel_${payload.duelId}`,
              kind: 'duel',
              duel: {
                duelId: payload.duelId,
                optionA: payload.optionA,
                optionB: payload.optionB,
                emojiA: payload.emojiA,
                emojiB: payload.emojiB,
                myPick: null,
                peerPick: null,
              },
            },
          ]);
          playSoftPop(mutedRef.current, 'receive');
        } else if (payload.type === 'duel_pick') {
          setMessages((prev) =>
            prev.map((m) => {
              if (m.kind === 'duel' && m.duel.duelId === payload.duelId) {
                const updatedDuel = { ...m.duel, peerPick: payload.choice };
                if (updatedDuel.myPick && updatedDuel.peerPick) {
                  playSoftPop(mutedRef.current, 'reveal');
                }
                return { ...m, duel: updatedDuel };
              }
              return m;
            })
          );
        }
      },
      onPeerLeft: () => {
        setIsPeerTyping(false);
        setView('disconnected');
        playSoftPop(mutedRef.current, 'disconnect');
      },
    });

    matchmakerRef.current = client;
    client.connectLobby({
      countryCode: geo.countryCode,
      countryName: geo.countryName,
      flag: geo.flag,
      incognito,
      tags,
      mood,
      matchScope,
      targetCountry,
      roomCode,
    });

    return () => {
      client.destroy();
      matchmakerRef.current = null;
    };
  }, []);

  const handleToggleIncognito = useCallback(() => {
    setIncognito((prev) => {
      const next = !prev;
      matchmakerRef.current?.updateProfile({ incognito: next });
      return next;
    });
  }, []);

  const handleAddTag = useCallback((raw) => {
    const clean = raw.replace(/^#+/, '').trim().toLowerCase().slice(0, 24);
    if (!clean) return;
    setTags((prev) => (prev.includes(clean) || prev.length >= 6 ? prev : [...prev, clean]));
  }, []);

  const handleRemoveTag = useCallback((tagToRemove) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  }, []);

  const handleSelectMatchScope = (scope) => {
    if (scope === 'country') {
      const rem = getStoredUnlockRemaining();
      setCountryUnlockRemainingMs(rem);
      if (rem <= 0) {
        setUnlockModalOpen(true);
        return;
      }
    }
    setMatchScope(scope);
  };

  const handleUnlockComplete = (chosenCountry) => {
    const expiresAt = Date.now() + ADS_CONFIG.countryUnlockDurationMs;
    window.localStorage.setItem(UNLOCK_STORAGE_KEY, String(expiresAt));
    window.localStorage.setItem(TARGET_COUNTRY_KEY, chosenCountry);
    setTargetCountry(chosenCountry);
    setCountryUnlockRemainingMs(ADS_CONFIG.countryUnlockDurationMs);
    setMatchScope('country');
    setUnlockModalOpen(false);
  };

  const handleChangeTargetCountry = (code) => {
    setTargetCountry(code);
    window.localStorage.setItem(TARGET_COUNTRY_KEY, code);
  };

  const beginSearch = useCallback(() => {
    const effectiveScope =
      matchScope === 'country' && getStoredUnlockRemaining() > 0 ? 'country' : 'worldwide';
    if (effectiveScope !== matchScope) {
      setMatchScope('worldwide');
    }

    setPeer(null);
    setSharedTags([]);
    setMessages([]);
    setIsPeerTyping(false);
    setView('searching');

    matchmakerRef.current?.startSearch({
      countryCode: geo.countryCode,
      countryName: geo.countryName,
      flag: geo.flag,
      incognito,
      tags,
      mood,
      matchScope: effectiveScope,
      targetCountry,
      roomCode,
    });
  }, [geo, incognito, tags, mood, matchScope, targetCountry, roomCode]);

  const handleCancelSearch = async () => {
    await matchmakerRef.current?.cancelSearch();
    setView('landing');
  };

  const handleSendMessage = async (text) => {
    const msgId = `me_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setMessages((prev) => [
      ...prev,
      { id: msgId, from: 'me', text, timestamp: Date.now() },
    ]);
    playSoftPop(muted, 'send');
    await matchmakerRef.current?.sendMessage(text);
  };

  const handleStartDuel = async (duelTemplate) => {
    const duelId = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const duelObj = {
      duelId,
      optionA: duelTemplate.optionA,
      optionB: duelTemplate.optionB,
      emojiA: duelTemplate.emojiA,
      emojiB: duelTemplate.emojiB,
      myPick: null,
      peerPick: null,
    };

    setMessages((prev) => [
      ...prev,
      { id: `duel_${duelId}`, kind: 'duel', duel: duelObj },
    ]);
    playSoftPop(muted, 'send');

    await matchmakerRef.current?.sendDuelEvent({
      type: 'duel_start',
      duelId,
      optionA: duelTemplate.optionA,
      optionB: duelTemplate.optionB,
      emojiA: duelTemplate.emojiA,
      emojiB: duelTemplate.emojiB,
    });
  };

  const handlePickDuel = async (duelId, choice) => {
    setMessages((prev) =>
      prev.map((m) => {
        if (m.kind === 'duel' && m.duel.duelId === duelId && !m.duel.myPick) {
          const updated = { ...m.duel, myPick: choice };
          if (updated.myPick && updated.peerPick) {
            playSoftPop(muted, 'reveal');
          } else {
            playSoftPop(muted, 'send');
          }
          return { ...m, duel: updated };
        }
        return m;
      })
    );

    await matchmakerRef.current?.sendDuelEvent({
      type: 'duel_pick',
      duelId,
      choice,
    });
  };

  const handleSkip = async () => {
    const nextSkip = skipCount + 1;
    setSkipCount(nextSkip);
    if (nextSkip % ADS_CONFIG.vignetteTriggerCount === 0) {
      triggerVignetteAd(nextSkip);
    }

    await matchmakerRef.current?.disconnectChat();
    beginSearch();
  };

  const handleNextStranger = async () => {
    await matchmakerRef.current?.disconnectChat();
    beginSearch();
  };

  const handleReportAndBlock = async () => {
    await matchmakerRef.current?.disconnectChat({ blockPeer: true });
    beginSearch();
  };

  const handleBackToLobby = async () => {
    await matchmakerRef.current?.disconnectChat();
    setView('landing');
  };

  const myGeoLabel = incognito
    ? '🌐 mystery'
    : `${geo.flag || '🌐'} ${(geo.countryName || 'earth').toLowerCase()}`;

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#0D0D0F] text-[#F4F4F5]">
      {/* Tactile Paper / Film Grain Overlay (Flat matte charcoal background, zero radial glow blobs) */}
      <div className="paper-grain fixed inset-0 z-0" />

      {/* Top Navigation Bar */}
      <Navbar
        onlineCount={stats.onlineCount}
        countryCount={stats.countryCount}
        geo={geo}
        incognito={incognito}
        onToggleIncognito={handleToggleIncognito}
        onLogoClick={handleBackToLobby}
        isDemoMode={stats.isDemoMode}
      />

      {/* Main Content */}
      <main className="relative z-10 flex-1">
        {view === 'landing' && (
          <>
            <PillConsole
              tags={tags}
              onAddTag={handleAddTag}
              onRemoveTag={handleRemoveTag}
              mood={mood}
              onChangeMood={setMood}
              matchScope={matchScope}
              targetCountry={targetCountry}
              onSelectMatchScope={handleSelectMatchScope}
              onChangeTargetCountry={handleChangeTargetCountry}
              countryUnlockRemainingMs={countryUnlockRemainingMs}
              roomCode={roomCode}
              onChangeRoomCode={setRoomCode}
              turnstileVerified={turnstileVerified}
              onTurnstileVerified={setTurnstileVerified}
              onStartChat={beginSearch}
            />
            <HeroCollage onPickTag={handleAddTag} activeTags={tags} />
          </>
        )}

        {view === 'searching' && (
          <WaitingRadar
            tags={tags}
            mood={mood}
            matchScope={matchScope}
            targetCountry={targetCountry}
            roomCode={roomCode}
            onCancel={handleCancelSearch}
          />
        )}

        {(view === 'chatting' || view === 'disconnected') && (
          <ChatRoom
            peer={peer}
            sharedTags={sharedTags}
            messages={messages}
            isTyping={isPeerTyping}
            disconnected={view === 'disconnected'}
            muted={muted}
            onToggleMute={() => setMuted((m) => !m)}
            onSendMessage={handleSendMessage}
            onTypingChange={(t) => matchmakerRef.current?.sendTyping(t)}
            onStartDuel={handleStartDuel}
            onPickDuel={handlePickDuel}
            onSkip={handleSkip}
            onNextStranger={handleNextStranger}
            onBackToLobby={handleBackToLobby}
            onReportAndBlock={handleReportAndBlock}
            myGeoLabel={myGeoLabel}
          />
        )}
      </main>

      {/* Authentic Indie Creator Footer */}
      {view !== 'chatting' && view !== 'disconnected' && (
        <footer className="relative z-20 pb-6 pt-4 text-center font-mono text-[11px] text-zinc-500">
          offrecord • made in a weekend • zero logs kept
        </footer>
      )}

      {/* Country Unlock Modal (Placement #4) */}
      <CountryUnlockModal
        isOpen={unlockModalOpen}
        initialCountry={targetCountry}
        onClose={() => setUnlockModalOpen(false)}
        onUnlockComplete={handleUnlockComplete}
      />
    </div>
  );
}
