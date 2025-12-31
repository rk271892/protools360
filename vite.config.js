// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'

// export default defineConfig({
//   plugins: [react()],
//   server: {
//     host: true, // This forces Vite to listen on all local addresses
//     port: 5173
    
//   }
// })



import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Listens on all local addresses for Wi-Fi sharing
    port: 5173,
    // This fix allows Ngrok and Localtunnel to bypass Vite's host security check
    allowedHosts: [
      '.ngrok-free.app', // Allows any Ngrok subdomain
      '.loca.lt'         // Allows any Localtunnel subdomain
    ]
  }
})