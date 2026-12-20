import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { previewFixtures } from './demo-fixtures.js';
export default defineConfig(({ mode })=>({
  plugins:[react(),...(mode==='connected'?[]:[previewFixtures()])],
  server:{
    host:'127.0.0.1', port:3100, strictPort:true,
    ...(mode==='connected'?{proxy:{'/api':'http://127.0.0.1:5100','/socket.io':{target:'http://127.0.0.1:5100',ws:true}}}:{})
  },
}));
