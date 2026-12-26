import { useCallback, useEffect, useRef, useState } from 'react';
import type { CallStatus, SignalingMessage } from '../types/signaling';

interface UseWebRtcCallOptions {
  signalingUrl: string;
  iceServers?: RTCIceServer[];
}

const DEFAULT_ICE_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
];

export function useWebRtcCall({ signalingUrl, iceServers = DEFAULT_ICE_SERVERS }: UseWebRtcCallOptions) {
  const [status, setStatus] = useState<CallStatus>('idle');
  const [mode, setMode] = useState<'signaling' | 'loopback' | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const loopbackPeerRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remotePeerIdRef = useRef<string | null>(null);
  const pendingIceRef = useRef<RTCIceCandidateInit[]>([]);
  const remoteDescSetRef = useRef(false);

  const sendSignal = useCallback((payload: Record<string, unknown>) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    }
  }, []);

  const flushPendingIce = useCallback(async () => {
    const pc = pcRef.current;
    if (!pc) return;
    while (pendingIceRef.current.length > 0) {
      const candidate = pendingIceRef.current.shift();
      if (candidate) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      }
    }
  }, []);

  const createPeerConnection = useCallback(
    (stream: MediaStream) => {
      const pc = new RTCPeerConnection({ iceServers });
      remoteDescSetRef.current = false;
      pendingIceRef.current = [];

      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      pc.onicecandidate = (event) => {
        if (event.candidate && remotePeerIdRef.current) {
          sendSignal({
            type: 'ice-candidate',
            target: remotePeerIdRef.current,
            payload: event.candidate.toJSON(),
          });
        }
      };

      pc.ontrack = (event) => {
        const [streamFromPeer] = event.streams;
        if (streamFromPeer) {
          setRemoteStream(streamFromPeer);
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'connected') setStatus('connected');
        if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
          setStatus('disconnected');
        }
      };

      pcRef.current = pc;
      return pc;
    },
    [iceServers, sendSignal]
  );

  const endCall = useCallback(() => {
    wsRef.current?.close();
    wsRef.current = null;

    pcRef.current?.close();
    pcRef.current = null;

    loopbackPeerRef.current?.close();
    loopbackPeerRef.current = null;

    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;

    remotePeerIdRef.current = null;
    remoteDescSetRef.current = false;
    pendingIceRef.current = [];

    setLocalStream(null);
    setRemoteStream(null);
    setIsAudioMuted(false);
    setIsVideoOff(false);
    setIsScreenSharing(false);
    setMode(null);
    setStatus('idle');
  }, []);

  /**
   * Real in-browser WebRTC Loopback Demo:
   * Spins up two real RTCPeerConnection instances (Caller & Callee), exchanges SDP Offer/Answer
   * and ICE candidates directly, and streams live camera/audio/screen-share through WebRTC.
   */
  const startLoopbackDemo = useCallback(async () => {
    try {
      setErrorMessage(null);
      setMode('loopback');
      setStatus('connecting');

      const media = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      localStreamRef.current = media;
      setLocalStream(media);

      const pcA = new RTCPeerConnection({ iceServers });
      const pcB = new RTCPeerConnection({ iceServers });
      pcRef.current = pcA;
      loopbackPeerRef.current = pcB;

      media.getTracks().forEach((track) => pcA.addTrack(track, media));

      pcA.onicecandidate = (e) => {
        if (e.candidate) void pcB.addIceCandidate(e.candidate);
      };
      pcB.onicecandidate = (e) => {
        if (e.candidate) void pcA.addIceCandidate(e.candidate);
      };

      pcB.ontrack = (event) => {
        const [streamFromPeer] = event.streams;
        if (streamFromPeer) {
          setRemoteStream(streamFromPeer);
        }
      };

      pcA.onconnectionstatechange = () => {
        if (pcA.connectionState === 'connected') setStatus('connected');
        if (pcA.connectionState === 'disconnected' || pcA.connectionState === 'failed') {
          setStatus('disconnected');
        }
      };

      const offer = await pcA.createOffer();
      await pcA.setLocalDescription(offer);
      await pcB.setRemoteDescription(offer);

      const answer = await pcB.createAnswer();
      await pcB.setLocalDescription(answer);
      await pcA.setRemoteDescription(answer);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to access camera/microphone.');
      setStatus('error');
    }
  }, [iceServers]);

  const startCall = useCallback(
    async (roomId: string, peerId: string) => {
      try {
        setErrorMessage(null);
        setMode('signaling');
        setStatus('connecting');

        const media = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        localStreamRef.current = media;
        setLocalStream(media);

        const pc = createPeerConnection(media);
        const ws = new WebSocket(signalingUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          sendSignal({ type: 'join', roomId, peerId });
        };

        ws.onmessage = async (event) => {
          const msg = JSON.parse(String(event.data)) as SignalingMessage;

          if (msg.type === 'peer-joined') {
            remotePeerIdRef.current = msg.peerId;
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            sendSignal({ type: 'offer', target: msg.peerId, payload: offer });
          } else if (msg.type === 'offer') {
            remotePeerIdRef.current = msg.from;
            await pc.setRemoteDescription(new RTCSessionDescription(msg.payload));
            remoteDescSetRef.current = true;
            await flushPendingIce();

            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            sendSignal({ type: 'answer', target: msg.from, payload: answer });
          } else if (msg.type === 'answer') {
            await pc.setRemoteDescription(new RTCSessionDescription(msg.payload));
            remoteDescSetRef.current = true;
            await flushPendingIce();
          } else if (msg.type === 'ice-candidate') {
            if (!remoteDescSetRef.current) {
              pendingIceRef.current.push(msg.payload);
            } else {
              await pc.addIceCandidate(new RTCIceCandidate(msg.payload));
            }
          } else if (msg.type === 'peer-left') {
            setRemoteStream(null);
            setStatus('disconnected');
          }
        };

        ws.onerror = () => {
          setErrorMessage('Signaling server unreachable. Use "Try Live P2P Loopback Demo" to test WebRTC directly in your browser.');
          setStatus('error');
        };
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Unable to access camera/microphone.');
        setStatus('error');
      }
    },
    [createPeerConnection, flushPendingIce, sendSignal, signalingUrl]
  );

  const toggleAudio = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const nextMuted = !isAudioMuted;
    stream.getAudioTracks().forEach((track) => {
      track.enabled = !nextMuted;
    });
    setIsAudioMuted(nextMuted);
  }, [isAudioMuted]);

  const toggleVideo = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const nextOff = !isVideoOff;
    stream.getVideoTracks().forEach((track) => {
      track.enabled = !nextOff;
    });
    setIsVideoOff(nextOff);
  }, [isVideoOff]);

  const toggleScreenShare = useCallback(async () => {
    const pc = pcRef.current;
    const camStream = localStreamRef.current;
    if (!pc || !camStream) return;

    const videoSender = pc.getSenders().find((s) => s.track?.kind === 'video');
    if (!videoSender) return;

    if (isScreenSharing) {
      const camTrack = camStream.getVideoTracks()[0];
      if (camTrack) {
        await videoSender.replaceTrack(camTrack);
      }
      setIsScreenSharing(false);
      return;
    }

    const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
    const screenTrack = screenStream.getVideoTracks()[0];
    if (!screenTrack) return;

    await videoSender.replaceTrack(screenTrack);
    setIsScreenSharing(true);

    screenTrack.onended = async () => {
      const camTrack = camStream.getVideoTracks()[0];
      if (camTrack && pcRef.current) {
        await videoSender.replaceTrack(camTrack);
      }
      setIsScreenSharing(false);
    };
  }, [isScreenSharing]);

  useEffect(() => endCall, [endCall]);

  return {
    status,
    mode,
    localStream,
    remoteStream,
    isAudioMuted,
    isVideoOff,
    isScreenSharing,
    errorMessage,
    startCall,
    startLoopbackDemo,
    endCall,
    toggleAudio,
    toggleVideo,
    toggleScreenShare,
  };
}
