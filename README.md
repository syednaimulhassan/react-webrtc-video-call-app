# React.js + TypeScript WebRTC Video Calling App

[![React TypeScript CI](https://github.com/syednaimulhassan/react-webrtc-video-call-app/actions/workflows/ci.yml/badge.svg)](https://github.com/syednaimulhassan/react-webrtc-video-call-app/actions/workflows/ci.yml) [![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0F766E?logo=githubpages&logoColor=white)](https://syednaimulhassan.github.io/react-webrtc-video-call-app/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![WebRTC](https://img.shields.io/badge/WebRTC-HD%20Video%20%26%20Screen%20Share-F97316)](#architecture)
[![Vite](https://img.shields.io/badge/Bundler-Vite-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A clean, production-structured **React.js + TypeScript WebRTC Video Calling** client designed for real-time 1:1 and room-based video conferencing, screen sharing, and resilient WebSocket signaling.

> Pairs directly with [`realtime-webrtc-websocket-hub`](https://github.com/syednaimulhassan/realtime-webrtc-websocket-hub) for SDP Offer/Answer and ICE candidate relay.

---

## Architecture

```mermaid
flowchart LR
    UI["React 18 UI (App / VideoTile / CallControls)"] --> Hook["useWebRtcCall Custom Hook"]
    Hook --> Media["getUserMedia / getDisplayMedia"]
    Hook --> PC["RTCPeerConnection (STUN / TURN + ICE Queue)"]
    Hook <--> WS["WebSocket Signaling Hub"]
    PC <--> Remote["Remote Peer MediaStream"]
```

### Key Engineering Features
- **Custom `useWebRtcCall` Hook**: Encapsulates `RTCPeerConnection`, local/remote `MediaStream` refs, connection state machine (`idle | connecting | connected | disconnected`), and leak-free cleanup on unmount.
- **Race-Free ICE Candidate Queue**: Buffers remote ICE candidates arriving before `setRemoteDescription` completes and flushes them in order.
- **Seamless Screen Sharing**: Uses `navigator.mediaDevices.getDisplayMedia()` with `RTCRtpSender.replaceTrack()` so screen sharing switches without renegotiating the peer connection, and automatically reverts to the camera when stopped.
- **Strict TypeScript Protocol**: Discriminated union types for all WebSocket signaling messages (`join`, `offer`, `answer`, `ice-candidate`, `peer-joined`, `peer-left`).
- **Modular React Components**: Clean `VideoTile` (safe `srcObject` binding via `useRef` + `useEffect`) and accessible `CallControls` (Mute/Unmute, Camera On/Off, Screen Share, Hang Up).

---

## Project Structure

```text
src/
├── types/
│   └── signaling.ts        # Strict TypeScript signaling & call state types
├── hooks/
│   └── useWebRtcCall.ts    # WebRTC lifecycle, ICE queue & screen-share hook
├── components/
│   ├── VideoTile.tsx       # Reusable MediaStream video renderer
│   └── CallControls.tsx    # Mic, Camera, Screen Share & End Call controls
├── App.tsx                 # Main video call room container
└── main.tsx                # React 18 root entry
```

---

## Quick Start

```bash
npm install
npm run dev

# Type-check & production build
npm run build
```

Set `VITE_SIGNALING_URL=ws://localhost:8080` to connect to your WebSocket signaling server.

---

## Author

**Syed Naim Ul Hassan** — Full-Stack Software Engineer at [NSM Limited](https://nsmlimited.com)  
GitHub: [@syednaimulhassan](https://github.com/syednaimulhassan)
