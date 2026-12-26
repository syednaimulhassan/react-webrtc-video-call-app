import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/react-webrtc-video-call-app/',
  plugins: [react()],
});