import { supabase, isSupabaseConfigured } from './supabaseClient';

const LOBBY_CHANNEL_NAME = 'offrecord-global-lobby';

function normalizeRoomCode(code) {
  return (code || '').trim().toUpperCase();
}

function normalizeTags(tags) {
  return (tags || [])
    .map((t) => String(t).trim().toLowerCase())
    .filter(Boolean);
}

export function getSharedTags(tagsA = [], tagsB = []) {
  const setB = new Set(normalizeTags(tagsB));
  return normalizeTags(tagsA).filter((t) => setB.has(t));
}

function getPeerId(profile) {
  return profile?.peerId || profile?.sessionId || '';
}

function isMutuallyCompatible(a, b) {
  if (!a || !b) return false;
  const idA = getPeerId(a);
  const idB = getPeerId(b);
  if (!idA || !idB || idA === idB) return false;
  if (a.status !== 'searching' || b.status !== 'searching') return false;

  // Room code must match (both empty or identical)
  if (normalizeRoomCode(a.roomCode) !== normalizeRoomCode(b.roomCode)) {
    return false;
  }

  // Country filter constraints
  const countryA = a.country || a.countryCode;
  const countryB = b.country || b.countryCode;
  if (a.matchScope === 'country' && a.targetCountry) {
    if (b.incognito || countryB !== a.targetCountry) return false;
  }
  if (b.matchScope === 'country' && b.targetCountry) {
    if (a.incognito || countryA !== b.targetCountry) return false;
  }

  return true;
}

export function generateSessionId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `or_${crypto.randomUUID().replace(/-/g, '').slice(0, 14)}`;
  }
  return `or_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
}

export class MatchmakerClient {
  constructor({ sessionId, onStats, onMatched, onMessage, onTyping, onDuelEvent, onPeerLeft, onError }) {
    this.sessionId = sessionId || generateSessionId();
    this.peerId = this.sessionId;
    this.onStats = onStats || (() => {});
    this.onMatched = onMatched || (() => {});
    this.onMessage = onMessage || (() => {});
    this.onTyping = onTyping || (() => {});
    this.onDuelEvent = onDuelEvent || (() => {});
    this.onPeerLeft = onPeerLeft || (() => {});
    this.onError = onError || (() => {});

    this.lobbyChannel = null;
    this.lobbySubscribePromise = null;
    this.roomChannel = null;
    this.currentProfile = null;
    this.activePeer = null;
    this.blockedIds = new Set();
    this.matchLoopTimer = null;
    this.isConnectingRoom = false;
    this.isMatched = false;
    this.isDemoMode = !isSupabaseConfigured;
  }

  async connectLobby(baseProfile) {
    const country = baseProfile.country || baseProfile.countryCode || 'UN';
    this.currentProfile = {
      peerId: this.peerId,
      sessionId: this.sessionId,
      status: baseProfile.status || 'idle',
      tags: normalizeTags(baseProfile.tags),
      mood: baseProfile.mood || 'yapping',
      country,
      countryCode: country,
      countryName: baseProfile.countryName || 'Earth',
      flag: baseProfile.flag || '🌐',
      incognito: Boolean(baseProfile.incognito),
      matchScope: baseProfile.matchScope || 'worldwide',
      targetCountry: baseProfile.targetCountry || '',
      roomCode: normalizeRoomCode(baseProfile.roomCode),
      ts: baseProfile.ts || Date.now(),
    };

    if (!isSupabaseConfigured || !supabase) {
      this.onError('Supabase Realtime is not configured.');
      return;
    }

    if (this.lobbySubscribePromise) {
      await this.lobbySubscribePromise;
      if (this.lobbyChannel) {
        await this.lobbyChannel.track(this.currentProfile);
      }
      return;
    }

    this.lobbyChannel = supabase.channel(LOBBY_CHANNEL_NAME, {
      config: {
        broadcast: { self: false },
        presence: { key: this.peerId },
      },
    });

    this.lobbyChannel
      .on('presence', { event: 'sync' }, () => {
        this._handleLobbySync();
      })
      .on('presence', { event: 'join' }, () => {
        this._handleLobbySync();
      })
      .on('presence', { event: 'leave' }, () => {
        this._handleLobbySync();
      })
      .on('broadcast', { event: 'matched' }, ({ payload }) => {
        if (!payload || payload.type !== 'matched' || payload.to !== this.peerId) return;
        if (this.currentProfile?.status !== 'searching' || this.isMatched || this.isConnectingRoom) {
          return;
        }
        const initiatorId = payload.from || getPeerId(payload.initiatorProfile);
        if (initiatorId && this.blockedIds.has(initiatorId)) return;

        const initiatorProfile = payload.initiatorProfile || {
          peerId: initiatorId,
          sessionId: initiatorId,
          countryCode: 'UN',
          countryName: 'Earth',
          flag: '🌐',
          incognito: false,
          tags: [],
          mood: 'yapping',
        };
        this._acceptMatch(payload.roomId, initiatorProfile);
      });

    this.lobbySubscribePromise = new Promise((resolve) => {
      this.lobbyChannel.subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await this.lobbyChannel.track(this.currentProfile);
          this._handleLobbySync();
          resolve();
        }
      });
    });

    await this.lobbySubscribePromise;
  }

  async updateProfile(partial) {
    if (!this.currentProfile) return;
    const nextCountry =
      partial.country || partial.countryCode || this.currentProfile.country || 'UN';
    this.currentProfile = {
      ...this.currentProfile,
      ...partial,
      country: nextCountry,
      countryCode: nextCountry,
      tags: partial.tags ? normalizeTags(partial.tags) : this.currentProfile.tags,
      roomCode:
        partial.roomCode !== undefined
          ? normalizeRoomCode(partial.roomCode)
          : this.currentProfile.roomCode,
    };

    if (this.lobbySubscribePromise) {
      await this.lobbySubscribePromise;
    }
    if (this.lobbyChannel) {
      await this.lobbyChannel.track(this.currentProfile);
    }
  }

  async startSearch(searchProfile) {
    this._clearTimers();
    await this._leaveRoom(false);
    this.isMatched = false;
    this.isConnectingRoom = false;
    this.activePeer = null;

    const country = searchProfile.country || searchProfile.countryCode || 'UN';
    const searchingProfile = {
      ...this.currentProfile,
      peerId: this.peerId,
      sessionId: this.sessionId,
      status: 'searching',
      tags: normalizeTags(searchProfile.tags),
      mood: searchProfile.mood || 'yapping',
      country,
      countryCode: country,
      countryName: searchProfile.countryName || 'Earth',
      flag: searchProfile.flag || '🌐',
      incognito: Boolean(searchProfile.incognito),
      matchScope: searchProfile.matchScope || 'worldwide',
      targetCountry: searchProfile.targetCountry || '',
      roomCode: normalizeRoomCode(searchProfile.roomCode),
      ts: Date.now(),
    };

    if (!isSupabaseConfigured || !supabase) {
      this.currentProfile = searchingProfile;
      this.onError('Supabase Realtime is not configured.');
      return;
    }

    await this.connectLobby(searchingProfile);

    // Match immediately on start and re-check every 1 second alongside presence sync
    this._attemptDeterministicMatch();
    this.matchLoopTimer = setInterval(() => {
      this._attemptDeterministicMatch();
    }, 1000);
  }

  async cancelSearch() {
    this._clearTimers();
    this.isMatched = false;
    this.isConnectingRoom = false;
    if (this.currentProfile) {
      this.currentProfile.status = 'idle';
      if (this.lobbyChannel) {
        await this.lobbyChannel.track(this.currentProfile);
      }
    }
  }

  async disconnectChat({ blockPeer = false } = {}) {
    this._clearTimers();
    const peerKey = getPeerId(this.activePeer);
    if (blockPeer && peerKey) {
      this.blockedIds.add(peerKey);
    }
    await this._leaveRoom(true);
    this.isMatched = false;
    this.isConnectingRoom = false;
    this.activePeer = null;
    if (this.currentProfile) {
      this.currentProfile.status = 'idle';
      if (this.lobbyChannel) {
        await this.lobbyChannel.track(this.currentProfile);
      }
    }
  }

  async sendMessage(text) {
    const clean = text.trim();
    if (!clean || !this.isMatched || !isSupabaseConfigured || !this.roomChannel) return;

    const payload = {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      senderId: this.peerId,
      text: clean,
      timestamp: Date.now(),
    };

    await this.roomChannel.send({
      type: 'broadcast',
      event: 'chat_message',
      payload,
    });

    return payload;
  }

  async sendTyping(isTyping) {
    if (!this.isMatched || !isSupabaseConfigured || !this.roomChannel) return;
    await this.roomChannel.send({
      type: 'broadcast',
      event: 'typing',
      payload: { senderId: this.peerId, isTyping: Boolean(isTyping) },
    });
  }

  async sendDuelEvent(duelPayload) {
    if (!this.isMatched || !isSupabaseConfigured || !this.roomChannel) return;

    await this.roomChannel.send({
      type: 'broadcast',
      event: 'duel_event',
      payload: {
        ...duelPayload,
        senderId: this.peerId,
      },
    });
  }

  destroy() {
    this._clearTimers();
    this._leaveRoom(false);
    if (this.lobbyChannel && supabase) {
      supabase.removeChannel(this.lobbyChannel);
      this.lobbyChannel = null;
      this.lobbySubscribePromise = null;
    }
  }

  // --- Internal Supabase Realtime Methods ---

  _handleLobbySync() {
    if (!this.lobbyChannel) return;
    const state = this.lobbyChannel.presenceState();
    const entries = Object.values(state).flat();
    const uniqueCountries = new Set(
      entries
        .filter((u) => !u.incognito && (u.country || u.countryCode) && (u.country || u.countryCode) !== 'UN')
        .map((u) => u.country || u.countryCode)
    );

    const realOnline = entries.length;
    const onlineCount = Math.max(1, realOnline);
    const countryCount = uniqueCountries.size;

    this.onStats({
      onlineCount,
      countryCount,
      realOnline,
      isDemoMode: false,
    });

    if (this.currentProfile?.status === 'searching' && !this.isMatched) {
      this._attemptDeterministicMatch();
    }
  }

  _attemptDeterministicMatch() {
    if (!this.lobbyChannel || !this.currentProfile) return;
    if (this.currentProfile.status !== 'searching' || this.isMatched || this.isConnectingRoom) return;

    const state = this.lobbyChannel.presenceState();
    const candidates = Object.values(state)
      .flat()
      .filter((peer) => !this.blockedIds.has(getPeerId(peer)))
      .filter((peer) => isMutuallyCompatible(this.currentProfile, peer));

    if (candidates.length === 0) return;

    // Only the peer with the lexicographically smallest peerId initiates pairing
    const smallestId = [this.peerId, ...candidates.map(getPeerId)].sort()[0];
    if (this.peerId !== smallestId) return;

    // Match any searching peer immediately; if 3+ people (self + 2+ candidates) are waiting,
    // prefer peers with shared tags (or matching mood) first.
    const sorted = [...candidates].sort((a, b) => {
      if (candidates.length >= 2) {
        const sharedA = getSharedTags(this.currentProfile.tags, a.tags).length;
        const sharedB = getSharedTags(this.currentProfile.tags, b.tags).length;
        if (sharedA !== sharedB) return sharedB - sharedA;

        const moodA = a.mood === this.currentProfile.mood ? 1 : 0;
        const moodB = b.mood === this.currentProfile.mood ? 1 : 0;
        if (moodA !== moodB) return moodB - moodA;
      }
      return (a.ts || 0) - (b.ts || 0) || getPeerId(a).localeCompare(getPeerId(b));
    });

    const chosenPeer = sorted[0];
    const targetId = getPeerId(chosenPeer);
    const [minId, maxId] = [this.peerId, targetId].sort();
    const roomId = `room-${minId}-${maxId}`;

    this._initiateMatch(roomId, chosenPeer, targetId);
  }

  async _initiateMatch(roomId, peerProfile, targetId) {
    if (this.isConnectingRoom || this.isMatched) return;
    this.isConnectingRoom = true;

    try {
      await this._subscribePrivateRoom(roomId);

      // Update own presence to 'matched' before notifying peer so other searchers don't double-pick
      if (this.currentProfile) {
        this.currentProfile.status = 'matched';
        if (this.lobbyChannel) {
          await this.lobbyChannel.track(this.currentProfile);
        }
      }

      if (this.lobbyChannel) {
        await this.lobbyChannel.send({
          type: 'broadcast',
          event: 'matched',
          payload: {
            type: 'matched',
            from: this.peerId,
            to: targetId,
            roomId,
            initiatorProfile: this.currentProfile,
          },
        });
      }

      this._openChat(roomId, peerProfile);
    } catch (err) {
      this.isConnectingRoom = false;
      this.onError(err?.message || 'Failed to create match room');
    }
  }

  async _acceptMatch(roomId, initiatorProfile) {
    if (this.isConnectingRoom || this.isMatched) return;
    this.isConnectingRoom = true;

    try {
      await this._subscribePrivateRoom(roomId);

      if (this.currentProfile) {
        this.currentProfile.status = 'matched';
        if (this.lobbyChannel) {
          await this.lobbyChannel.track(this.currentProfile);
        }
      }

      this._openChat(roomId, initiatorProfile);
    } catch (err) {
      this.isConnectingRoom = false;
      this.onError(err?.message || 'Failed to join match room');
    }
  }

  _openChat(roomId, resolvedPeer) {
    if (this.isMatched) return;
    this.isMatched = true;
    this.isConnectingRoom = false;
    this._clearTimers();
    this.activePeer = resolvedPeer;

    this.onMatched({
      roomName: roomId,
      peer: resolvedPeer,
      sharedTags: getSharedTags(this.currentProfile?.tags, resolvedPeer?.tags),
      isDemoMode: false,
    });
  }

  async _subscribePrivateRoom(roomId) {
    await this._leaveRoom(false);

    const channel = supabase.channel(roomId, {
      config: {
        broadcast: { self: false },
      },
    });
    this.roomChannel = channel;

    channel
      .on('broadcast', { event: 'chat_message' }, ({ payload }) => {
        if (payload && payload.senderId !== this.peerId) {
          this.onMessage(payload);
        }
      })
      .on('broadcast', { event: 'typing' }, ({ payload }) => {
        if (payload && payload.senderId !== this.peerId) {
          this.onTyping(Boolean(payload.isTyping));
        }
      })
      .on('broadcast', { event: 'duel_event' }, ({ payload }) => {
        if (payload && payload.senderId !== this.peerId) {
          this.onDuelEvent(payload);
        }
      })
      .on('broadcast', { event: 'peer_left' }, () => {
        if (this.isMatched) {
          this.isMatched = false;
          this.onPeerLeft();
        }
      });

    await new Promise((resolve) => {
      channel.subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          resolve();
        }
      });
    });
  }

  async _leaveRoom(notifyPeer) {
    if (!this.roomChannel || !supabase) return;
    const ch = this.roomChannel;
    this.roomChannel = null;
    try {
      if (notifyPeer) {
        await ch.send({
          type: 'broadcast',
          event: 'peer_left',
          payload: { senderId: this.peerId },
        });
      }
      await supabase.removeChannel(ch);
    } catch {
      // Ignore cleanup failures
    }
  }

  _clearTimers() {
    if (this.matchLoopTimer) {
      clearInterval(this.matchLoopTimer);
      this.matchLoopTimer = null;
    }
  }
}
