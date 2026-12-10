import { supabase, isSupabaseConfigured } from './supabaseClient';

const LOBBY_CHANNEL_NAME = 'offrecord:lobby';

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

function isMutuallyCompatible(a, b) {
  if (!a || !b) return false;
  if (a.sessionId === b.sessionId) return false;
  if (a.status !== 'waiting' || b.status !== 'waiting') return false;

  // Room code must match (both empty or identical)
  if (normalizeRoomCode(a.roomCode) !== normalizeRoomCode(b.roomCode)) {
    return false;
  }

  // Country filter constraints
  if (a.matchScope === 'country' && a.targetCountry) {
    if (b.incognito || b.countryCode !== a.targetCountry) return false;
  }
  if (b.matchScope === 'country' && b.targetCountry) {
    if (a.incognito || a.countryCode !== b.targetCountry) return false;
  }

  return true;
}

function hasPriorityAffinity(a, b) {
  if (a.mood && b.mood && a.mood === b.mood) return true;
  return getSharedTags(a.tags, b.tags).length > 0;
}

export function generateSessionId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `ns_${crypto.randomUUID().replace(/-/g, '').slice(0, 14)}`;
  }
  return `ns_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
}

export class MatchmakerClient {
  constructor({ sessionId, onStats, onMatched, onMessage, onTyping, onDuelEvent, onPeerLeft, onError }) {
    this.sessionId = sessionId || generateSessionId();
    this.onStats = onStats || (() => {});
    this.onMatched = onMatched || (() => {});
    this.onMessage = onMessage || (() => {});
    this.onTyping = onTyping || (() => {});
    this.onDuelEvent = onDuelEvent || (() => {});
    this.onPeerLeft = onPeerLeft || (() => {});
    this.onError = onError || (() => {});

    this.lobbyChannel = null;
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
    this.currentProfile = {
      sessionId: this.sessionId,
      countryCode: baseProfile.countryCode || 'UN',
      countryName: baseProfile.countryName || 'Earth',
      flag: baseProfile.flag || '🌐',
      incognito: Boolean(baseProfile.incognito),
      tags: normalizeTags(baseProfile.tags),
      mood: baseProfile.mood || 'yapping',
      matchScope: baseProfile.matchScope || 'worldwide',
      targetCountry: baseProfile.targetCountry || '',
      roomCode: normalizeRoomCode(baseProfile.roomCode),
      status: 'idle',
      joinedAt: Date.now(),
    };

    if (!isSupabaseConfigured || !supabase) {
      this.onError('Supabase Realtime is not configured.');
      return;
    }

    if (this.lobbyChannel) {
      await this.lobbyChannel.track(this.currentProfile);
      return;
    }

    this.lobbyChannel = supabase.channel(LOBBY_CHANNEL_NAME, {
      config: {
        presence: { key: this.sessionId },
        broadcast: { self: false },
      },
    });

    this.lobbyChannel
      .on('presence', { event: 'sync' }, () => {
        this._handleLobbySync();
      })
      .on('broadcast', { event: 'match_invite' }, ({ payload }) => {
        if (!payload || payload.targetId !== this.sessionId) return;
        if (this.currentProfile?.status !== 'waiting' || this.isMatched) return;
        if (this.blockedIds.has(payload.initiatorId)) return;
        this._joinRoomAsResponder(payload.roomName, payload.initiatorProfile);
      });

    await new Promise((resolve) => {
      this.lobbyChannel.subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await this.lobbyChannel.track(this.currentProfile);
          this._handleLobbySync();
          resolve();
        }
      });
    });
  }

  async updateProfile(partial) {
    if (!this.currentProfile) return;
    this.currentProfile = {
      ...this.currentProfile,
      ...partial,
      tags: partial.tags ? normalizeTags(partial.tags) : this.currentProfile.tags,
      roomCode:
        partial.roomCode !== undefined
          ? normalizeRoomCode(partial.roomCode)
          : this.currentProfile.roomCode,
    };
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

    this.currentProfile = {
      ...this.currentProfile,
      sessionId: this.sessionId,
      countryCode: searchProfile.countryCode || 'UN',
      countryName: searchProfile.countryName || 'Earth',
      flag: searchProfile.flag || '🌐',
      incognito: Boolean(searchProfile.incognito),
      tags: normalizeTags(searchProfile.tags),
      mood: searchProfile.mood || 'yapping',
      matchScope: searchProfile.matchScope || 'worldwide',
      targetCountry: searchProfile.targetCountry || '',
      roomCode: normalizeRoomCode(searchProfile.roomCode),
      status: 'waiting',
      joinedAt: Date.now(),
    };

    if (!isSupabaseConfigured || !supabase) {
      this.onError('Supabase Realtime is not configured.');
      return;
    }

    await this.connectLobby(this.currentProfile);
    await this.lobbyChannel.track(this.currentProfile);

    // Run deterministic pairing immediately and every 1s (supports 4s affinity fallback)
    // Stays in 'waiting' on the radar screen until another real user joins.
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
    if (blockPeer && this.activePeer?.sessionId) {
      this.blockedIds.add(this.activePeer.sessionId);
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
      senderId: this.sessionId,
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
      payload: { senderId: this.sessionId, isTyping: Boolean(isTyping) },
    });
  }

  async sendDuelEvent(duelPayload) {
    if (!this.isMatched || !isSupabaseConfigured || !this.roomChannel) return;

    await this.roomChannel.send({
      type: 'broadcast',
      event: 'duel_event',
      payload: {
        ...duelPayload,
        senderId: this.sessionId,
      },
    });
  }

  destroy() {
    this._clearTimers();
    this._leaveRoom(false);
    if (this.lobbyChannel && supabase) {
      supabase.removeChannel(this.lobbyChannel);
      this.lobbyChannel = null;
    }
  }

  // --- Internal Supabase Realtime Methods ---

  _handleLobbySync() {
    if (!this.lobbyChannel) return;
    const state = this.lobbyChannel.presenceState();
    const entries = Object.values(state).flat();
    const uniqueCountries = new Set(
      entries
        .filter((u) => !u.incognito && u.countryCode && u.countryCode !== 'UN')
        .map((u) => u.countryCode)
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

    if (this.currentProfile?.status === 'waiting' && !this.isMatched) {
      this._attemptDeterministicMatch();
    }
  }

  _attemptDeterministicMatch() {
    if (!this.lobbyChannel || !this.currentProfile) return;
    if (this.currentProfile.status !== 'waiting' || this.isMatched || this.isConnectingRoom) return;

    const state = this.lobbyChannel.presenceState();
    const candidates = Object.values(state)
      .flat()
      .filter((peer) => !this.blockedIds.has(peer.sessionId))
      .filter((peer) => isMutuallyCompatible(this.currentProfile, peer));

    if (candidates.length === 0) return;

    const waitedMs = Date.now() - (this.currentProfile.joinedAt || Date.now());
    const allowAnyFallback = waitedMs >= 4000;

    // Sort priority matches first, then oldest waiting user
    const priorityMatches = candidates.filter((p) => hasPriorityAffinity(this.currentProfile, p));
    const pool = priorityMatches.length > 0 ? priorityMatches : allowAnyFallback ? candidates : [];

    if (pool.length === 0) return;

    pool.sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));
    const chosenPeer = pool[0];

    // Deterministic tie-breaker: lexicographically smaller sessionId creates the private room
    if (this.sessionId < chosenPeer.sessionId) {
      const roomName = `room:${this.sessionId}_${chosenPeer.sessionId}`;
      this._initiateRoom(roomName, chosenPeer);
    }
  }

  async _initiateRoom(roomName, peerProfile) {
    if (this.isConnectingRoom || this.isMatched) return;
    this.isConnectingRoom = true;

    try {
      await this._subscribePrivateRoom(roomName, peerProfile, true);

      // Invite the peer via lobby broadcast so they subscribe to room:[id1]_[id2]
      if (this.lobbyChannel) {
        await this.lobbyChannel.send({
          type: 'broadcast',
          event: 'match_invite',
          payload: {
            targetId: peerProfile.sessionId,
            initiatorId: this.sessionId,
            initiatorProfile: this.currentProfile,
            roomName,
          },
        });
      }
    } catch (err) {
      this.isConnectingRoom = false;
      this.onError(err?.message || 'Failed to create match room');
    }
  }

  async _joinRoomAsResponder(roomName, initiatorProfile) {
    if (this.isConnectingRoom || this.isMatched) return;
    this.isConnectingRoom = true;

    try {
      await this._subscribePrivateRoom(roomName, initiatorProfile, false);
    } catch (err) {
      this.isConnectingRoom = false;
      this.onError(err?.message || 'Failed to join match room');
    }
  }

  async _subscribePrivateRoom(roomName, peerProfile, isInitiator) {
    await this._leaveRoom(false);

    const channel = supabase.channel(roomName, {
      config: {
        broadcast: { self: false },
      },
    });
    this.roomChannel = channel;

    const finalizeMatch = async (resolvedPeer) => {
      if (this.isMatched) return;
      this.isMatched = true;
      this.isConnectingRoom = false;
      this._clearTimers();
      this.activePeer = resolvedPeer;

      if (this.currentProfile) {
        this.currentProfile.status = 'matched';
        if (this.lobbyChannel) {
          await this.lobbyChannel.track(this.currentProfile);
        }
      }

      this.onMatched({
        roomName,
        peer: resolvedPeer,
        sharedTags: getSharedTags(this.currentProfile?.tags, resolvedPeer?.tags),
        isDemoMode: false,
      });
    };

    channel
      .on('broadcast', { event: 'peer_ready' }, async () => {
        if (isInitiator) {
          await channel.send({
            type: 'broadcast',
            event: 'match_found',
            payload: {
              roomName,
              initiator: this.currentProfile,
              responder: peerProfile,
            },
          });
          await finalizeMatch(peerProfile);
        }
      })
      .on('broadcast', { event: 'match_found' }, async ({ payload }) => {
        const resolvedPeer =
          payload?.initiator?.sessionId === this.sessionId
            ? payload.responder
            : payload?.initiator || peerProfile;
        await finalizeMatch(resolvedPeer);
      })
      .on('broadcast', { event: 'chat_message' }, ({ payload }) => {
        if (payload && payload.senderId !== this.sessionId) {
          this.onMessage(payload);
        }
      })
      .on('broadcast', { event: 'typing' }, ({ payload }) => {
        if (payload && payload.senderId !== this.sessionId) {
          this.onTyping(Boolean(payload.isTyping));
        }
      })
      .on('broadcast', { event: 'duel_event' }, ({ payload }) => {
        if (payload && payload.senderId !== this.sessionId) {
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
      channel.subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          if (!isInitiator) {
            await channel.send({
              type: 'broadcast',
              event: 'peer_ready',
              payload: { senderId: this.sessionId },
            });
          } else {
            // Also emit match_found after a short beat in case peer subscribed first
            setTimeout(async () => {
              if (this.roomChannel === channel && !this.isMatched) {
                await channel.send({
                  type: 'broadcast',
                  event: 'match_found',
                  payload: {
                    roomName,
                    initiator: this.currentProfile,
                    responder: peerProfile,
                  },
                });
              }
            }, 600);
          }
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
          payload: { senderId: this.sessionId },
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
