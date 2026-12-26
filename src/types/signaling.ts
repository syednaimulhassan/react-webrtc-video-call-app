export type CallStatus = 'idle' | 'connecting' | 'connected' | 'disconnected' | 'error';

export type SignalingMessage =
  | { type: 'joined'; roomId: string; peers: string[] }
  | { type: 'peer-joined'; roomId: string; peerId: string }
  | { type: 'peer-left'; roomId: string; peerId: string }
  | { type: 'offer'; roomId: string; from: string; payload: RTCSessionDescriptionInit }
  | { type: 'answer'; roomId: string; from: string; payload: RTCSessionDescriptionInit }
  | { type: 'ice-candidate'; roomId: string; from: string; payload: RTCIceCandidateInit };
