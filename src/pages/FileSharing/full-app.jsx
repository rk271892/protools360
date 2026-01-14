// import React, { useState, useEffect, useRef } from 'react';
// import { 
//   Share2, Plus, Download, Monitor, 
//   Loader2, History, FileText, 
//   Copy, Smartphone, ArrowUpRight, X, Radio, Search, AlertCircle,
//   Zap, ShieldCheck, Globe, RefreshCw, Activity, Network, Check,
//   Timer, Gauge, ArrowDown, ArrowUp, ZapIcon, Ban, Pause, Play,
//   Trash2, FileImage, FileVideo, FileMusic, FileCode, File as FileIcon,
//   Edit2, User, Laptop, Tablet, Zap as FastIcon, Wifi, ShieldAlert,
//   Server, RefreshCcw, Link2Off, Rocket, Activity as PulseIcon,
//   SignalHigh, Terminal, Activity as DiagnosticIcon, ShieldX,
//   Gauge as SpeedIcon, Cpu
// } from 'lucide-react';
// import { initializeApp } from 'firebase/app';
// import { getAuth, signInAnonymously, onAuthStateChanged, signInWithCustomToken } from 'firebase/auth';
// import { 
//   getFirestore, 
//   collection, 
//   doc, 
//   setDoc, 
//   addDoc,
//   onSnapshot, 
//   deleteDoc, 
//   serverTimestamp,
//   query
// } from 'firebase/firestore';

// /**
//  * SWIFTSHARE - PRO P2P (V98 - NITRO ENGINE UPGRADE)
//  * 🚀 Fixed: Transfer stall issue by adding safety timeouts and better buffer management.
//  * 🚀 Fixed: ICE Failure by re-integrating Twilio TURN server fetching.
//  * 🚀 Diagnostic: Enhanced ICE candidate and transfer loop logging.
//  * 🚀 UI: Maintained V98 "Voice-Solo" appearance and branding.
//  */

// // --- NITRO ENGINE UTILITIES ---
// const OPTIMAL_CHUNK_SIZE = 16384 * 4; // 64KB - Safer chunk size for some relays while remaining fast
// const BUFFER_HIGH_THRESHOLD = 4194304; // 4MB - Limit how much we queue
// const BUFFER_LOW_THRESHOLD = 1048576; // 1MB - Wake threshold

// // STUB CREDENTIALS FROM YOUR SOURCE
// const TWILIO_SID = import.meta.env.VITE_TWILIO_SID;
// const TWILIO_AUTH_TOKEN = import.meta.env.VITE_TWILIO_AUTH_TOKEN;

// const speakConnected = () => {
//   if ('speechSynthesis' in window) {
//     window.speechSynthesis.cancel();
//     const utterance = new SpeechSynthesisUtterance("Connected");
//     utterance.rate = 1.0;
//     utterance.pitch = 1.1;
//     utterance.volume = 1.0;
//     window.speechSynthesis.speak(utterance);
//   }
// };

// const detectDeviceModel = () => {
//   const ua = navigator.userAgent;
//   if (/iPad|Android/i.test(ua) && /tablet/i.test(ua)) return 'Tablet';
//   if (/iPhone/i.test(ua)) return 'iPhone';
//   if (/Android/i.test(ua)) return 'Android Device';
//   if (/Macintosh/i.test(ua)) return 'Mac';
//   if (/Windows/i.test(ua)) return 'Windows PC';
//   return 'Personal Device';
// };

// const formatTime = (seconds) => {
//   if (seconds === null || seconds === undefined || isNaN(seconds) || seconds === Infinity) return "calculating...";
//   if (seconds <= 0) return "finishing...";
//   if (seconds < 60) return `${Math.ceil(seconds)}s`;
//   const mins = Math.floor(seconds / 60);
//   const secs = Math.ceil(seconds % 60);
//   return `${mins}m ${secs}s`;
// };

// const formatSpeed = (bytesPerSec) => {
//   if (!bytesPerSec || bytesPerSec <= 0 || bytesPerSec === Infinity) return "0 B/s";
//   const k = 1024;
//   const sizes = ['B/s', 'KB/s', 'MB/s', 'GB/s'];
//   const i = Math.floor(Math.log(bytesPerSec) / Math.log(k));
//   const val = parseFloat((bytesPerSec / Math.pow(k, Math.max(0, i))).toFixed(1));
//   return val + ' ' + (sizes[Math.max(0, i)] || 'B/s');
// };

// const formatSize = (bytes) => {
//   if (!bytes) return '0 B';
//   const k = 1024, i = Math.floor(Math.log(bytes) / Math.log(k));
//   return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + ['B', 'KB', 'MB', 'GB'][i];
// };

// const getFileIcon = (filename) => {
//   if (!filename) return <FileIcon className="w-5 h-5 text-slate-400" />;
//   const ext = String(filename).split('.').pop().toLowerCase();
//   if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext)) return <FileImage className="w-5 h-5 text-pink-400" />;
//   if (['mp4', 'mov', 'avi', 'webm'].includes(ext)) return <FileVideo className="w-5 h-5 text-amber-400" />;
//   if (['js', 'jsx', 'ts', 'tsx', 'html', 'css', 'py', 'json'].includes(ext)) return <FileCode className="w-5 h-5 text-green-400" />;
//   return <FileIcon className="w-5 h-5 text-indigo-400" />;
// };

// const defaultFirebaseConfig = {
//   apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
//   authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
//   projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
//   storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
//   messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
//   appId: import.meta.env.VITE_FIREBASE_APP_ID
// };

// const firebaseConfig = typeof __firebase_config !== 'undefined' 
//   ? JSON.parse(__firebase_config) 
//   : defaultFirebaseConfig;

// const app = initializeApp(firebaseConfig);
// const auth = getAuth(app);
// const db = getFirestore(app);
// const appId = typeof __app_id !== 'undefined' ? String(__app_id).replace(/[/.]/g, '_') : 'swiftshare_pro';

// const App = () => {
//   const [user, setUser] = useState(null);
//   const [myId, setMyId] = useState(""); 
//   const [displayName, setDisplayName] = useState(localStorage.getItem('ss_name') || detectDeviceModel());
//   const [nearbyDevices, setNearbyDevices] = useState({});
//   const [connectionStatus, setConnectionStatus] = useState('idle'); 
//   const [files, setFiles] = useState([]);
//   const [transferHistory, setTransferHistory] = useState([]);
//   const [showHistory, setShowHistory] = useState(false);
//   const [error, setError] = useState(null);
//   const [iceServers, setIceServers] = useState([
//     { urls: "stun:stun.l.google.com:19302" }
//   ]);

//   const pc = useRef(null);
//   const dc = useRef(null);
//   const targetPeerId = useRef(null);
//   const bufferWaitResolver = useRef(null);
  
//   const remoteCandidatesQueue = useRef([]);
//   const incomingFileInfo = useRef(null);
//   const receivedChunks = useRef(new Map()); 
//   const currentReceivedBytes = useRef(0);
//   const transferStartTime = useRef(null);
//   const lastUiUpdate = useRef(0);

//   const cancelledTransfers = useRef(new Set());
//   const pausedTransfers = useRef(new Set());

//   const logDebug = (msg, data = "") => {
//     console.log(`[SwiftShare-Nitro] ${new Date().toLocaleTimeString()}: ${msg}`, data);
//   };

//   const logError = (msg, data = "") => {
//     console.error(`[SwiftShare-Error] ${new Date().toLocaleTimeString()}: ${msg}`, data);
//   };

//   // Fetch TURN servers to bypass firewall/NAT issues
//   useEffect(() => {
//     const fetchIceServers = async () => {
//       try {
//         logDebug("Fetching TURN Relay Credentials...");
//         const authHeader = btoa(`${TWILIO_SID}:${TWILIO_AUTH_TOKEN}`);
//         const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${TWILIO_SID}/Tokens.json`, {
//           method: 'POST',
//           headers: { 'Authorization': `Basic ${authHeader}` }
//         });
//         if (response.ok) {
//           const data = await response.json();
//           setIceServers(data.ice_servers);
//           logDebug("Relay Infrastructure Ready (TURN Enabled)");
//         } else {
//           throw new Error("Twilio API Rejected Request");
//         }
//       } catch (err) {
//         logError("Relay Fetch Failed, using STUN only. Connections may fail on mobile data/office wifi.", err);
//         setIceServers([
//           { urls: "stun:stun.l.google.com:19302" },
//           { urls: "stun:global.stun.twilio.com:3478" }
//         ]);
//       }
//     };
//     fetchIceServers();
//   }, []);

//   useEffect(() => {
//     const initAuth = async () => {
//       try {
//         logDebug("Initializing Secure Identity...");
//         if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
//           await signInWithCustomToken(auth, __initial_auth_token);
//         } else {
//           await signInAnonymously(auth);
//         }
//       } catch (err) {
//         logError("Auth Link Failure", err);
//         setError("Secure Identity Link Failed.");
//       }
//     };
//     initAuth();

//     const unsubscribe = onAuthStateChanged(auth, (u) => {
//       if (u) {
//         setUser(u);
//         const id = u.uid.replace(/[^A-Za-z0-9]/g, '').slice(0, 8);
//         setMyId(id);
//         logDebug("Identity Established", { uid: u.uid, shortId: id });
//       }
//     });
//     return () => unsubscribe();
//   }, []);

//   useEffect(() => {
//     if (!user || !myId) return;

//     const lobbyDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'lobby', myId);
//     setDoc(lobbyDocRef, { 
//       name: displayName, 
//       model: detectDeviceModel(), 
//       id: myId, 
//       lastSeen: serverTimestamp(),
//       type: /iPhone|iPad|Android/i.test(navigator.userAgent) ? 'mobile' : 'desktop'
//     }).then(() => logDebug("Lobby Beacon Active")).catch(e => logError("Presence Update Failed", e));

//     const lobbyCol = collection(db, 'artifacts', appId, 'public', 'data', 'lobby');
//     const unsubLobby = onSnapshot(lobbyCol, (snap) => {
//       const devs = {};
//       const now = Date.now();
//       snap.forEach(d => {
//         const data = d.data();
//         if (data.id !== myId && data.lastSeen?.toMillis() > now - 30000) {
//           devs[data.id] = data;
//         }
//       });
//       setNearbyDevices(devs);
//     }, (err) => logError("Lobby Snapshot Error", err));

//     const myInbox = collection(db, 'artifacts', appId, 'public', 'data', `signals_${myId}`);
//     const unsubSignals = onSnapshot(myInbox, async (snap) => {
//       for (const change of snap.docChanges()) {
//         if (change.type === "added") {
//           const data = change.doc.data();
//           if (!data || !data.signal) continue;
//           const signal = JSON.parse(data.signal);
//           deleteDoc(change.doc.ref).catch(() => {});
          
//           try {
//             if (signal.type === 'offer') {
//                 logDebug("Incoming Offer Detected");
//                 if (!pc.current) createPeerConnection(data.from);
//                 await pc.current.setRemoteDescription(new RTCSessionDescription(signal));
//                 const answer = await pc.current.createAnswer();
//                 await pc.current.setLocalDescription(answer);
//                 sendSignal(data.from, pc.current.localDescription);
                
//                 remoteCandidatesQueue.current.forEach(c => pc.current.addIceCandidate(new RTCIceCandidate(c)).catch(() => {}));
//                 remoteCandidatesQueue.current = [];
//             } else if (signal.type === 'answer' && pc.current) {
//                 logDebug("Processing Remote Answer");
//                 await pc.current.setRemoteDescription(new RTCSessionDescription(signal));
//             } else if (signal.candidate && pc.current) {
//                 if (pc.current.remoteDescription) {
//                   pc.current.addIceCandidate(new RTCIceCandidate(signal.candidate)).catch(() => {});
//                 } else {
//                   remoteCandidatesQueue.current.push(signal.candidate);
//                 }
//             }
//           } catch (e) {
//             logError("Handshake Error", e);
//           }
//         }
//       }
//     }, (err) => logError("Signals Snapshot Error", err));

//     return () => { 
//       unsubLobby(); 
//       unsubSignals(); 
//       deleteDoc(lobbyDocRef).catch(() => {}); 
//       cleanupWebRTC(); 
//     };
//   }, [user, myId, displayName]);

//   const sendSignal = async (to, sig) => {
//     if (!db || !user) return;
//     try {
//       const box = collection(db, 'artifacts', appId, 'public', 'data', `signals_${to}`);
//       await addDoc(box, { from: myId, signal: JSON.stringify(sig), timestamp: serverTimestamp() });
//     } catch (e) {
//       logError("Signal Post Failure", e);
//     }
//   };

//   const createPeerConnection = (targetId) => {
//     logDebug("Constructing WebRTC Pipeline...");
//     if (pc.current) pc.current.close();
    
//     targetPeerId.current = targetId;
//     const peer = new RTCPeerConnection({ 
//       iceServers: iceServers,
//       iceCandidatePoolSize: 10
//     });

//     peer.onconnectionstatechange = () => {
//       logDebug(`Connection State: ${peer.connectionState}`);
//       if (peer.connectionState === 'failed') {
//         logError("P2P PATH BLOCKED: Ensure both devices are not behind highly restrictive corporate firewalls. Trying to use Relay...");
//         setConnectionStatus('idle');
//       }
//     };

//     peer.oniceconnectionstatechange = () => {
//       logDebug(`ICE State: ${peer.iceConnectionState}`);
//       if (peer.iceConnectionState === 'connected' || peer.iceConnectionState === 'completed') {
//         setConnectionStatus('connected');
//       }
//     };

//     peer.ondatachannel = (event) => {
//       logDebug("Data Stream Synchronized");
//       setupChannel(event.channel);
//     };

//     peer.onicecandidate = ({ candidate }) => {
//       if (candidate) {
//         const type = candidate.candidate.split(' ')[7];
//         logDebug(`Found ICE Candidate [${type}]`); 
//         sendSignal(targetId, { candidate });
//       }
//     };

//     pc.current = peer;
//     return peer;
//   };

//   const connectToDevice = async (id) => {
//     if (connectionStatus !== 'idle') return;
//     logDebug(`Opening Quantum Link to ${id}...`);
//     setConnectionStatus('pairing');
//     const peer = createPeerConnection(id);
//     const channel = peer.createDataChannel('nitro-flow', { ordered: true });
//     setupChannel(channel);
    
//     try {
//       const offer = await peer.createOffer();
//       await peer.setLocalDescription(offer);
//       sendSignal(id, peer.localDescription);
//     } catch (e) {
//       logError("Offer Failure", e);
//       setConnectionStatus('idle');
//     }
//   };

//   const setupChannel = (channel) => {
//     channel.binaryType = 'arraybuffer';
//     channel.bufferedAmountLowThreshold = BUFFER_LOW_THRESHOLD;
    
//     channel.onopen = () => { 
//       logDebug("Nitro Pipeline Ready");
//       setConnectionStatus('connected'); 
//       speakConnected(); 
//     };

//     channel.onclose = () => {
//         logDebug("Nitro Pipeline Closed");
//         setConnectionStatus('idle');
//     };

//     channel.onbufferedamountlow = () => { 
//       if (bufferWaitResolver.current) { 
//         bufferWaitResolver.current(); 
//         bufferWaitResolver.current = null; 
//       } 
//     };
    
//     dc.current = channel;
//     channel.onmessage = (e) => {
//       if (typeof e.data === 'string') {
//         const msg = JSON.parse(e.data);
//         if (msg.cmd) {
//             if (msg.cmd === 'pause') pausedTransfers.current.add(msg.id);
//             else if (msg.cmd === 'resume') {
//                 pausedTransfers.current.delete(msg.id);
//                 if (bufferWaitResolver.current) bufferWaitResolver.current();
//             } else if (msg.cmd === 'cancel') cancelledTransfers.current.add(msg.id);
//             return;
//         }

//         if (msg.type === 'start') {
//           logDebug("Receiving Meta Start: " + msg.name);
//           setShowHistory(true);
//           incomingFileInfo.current = msg; 
//           receivedChunks.current.clear(); 
//           currentReceivedBytes.current = 0;
//           transferStartTime.current = Date.now();
//           setTransferHistory(prev => [{ id: msg.id, name: msg.name, size: msg.size, status: 'receiving', progress: 0, speed: 0, timeLeft: 0 }, ...prev]);
//         }
//         if (msg.type === 'complete') {
//           const meta = incomingFileInfo.current;
//           if (meta) {
//               logDebug("Transfer Complete. Reassembling...");
//               const sorted = Array.from(receivedChunks.current.keys()).sort((a,b) => a-b).map(k => receivedChunks.current.get(k));
//               const blob = new Blob(sorted);
//               const url = URL.createObjectURL(blob);
//               const a = document.createElement('a'); a.href = url; a.download = meta.name; a.click();
//               setTransferHistory(prev => prev.map(item => item.id === meta.id ? { ...item, status: 'received', progress: 100 } : item));
//               incomingFileInfo.current = null; receivedChunks.current.clear(); currentReceivedBytes.current = 0;
//           }
//         }
//       } else {
//         const meta = incomingFileInfo.current;
//         if (!meta || cancelledTransfers.current.has(meta.id)) return;
        
//         try {
//           const view = new DataView(e.data);
//           const index = view.getUint32(0, true);
//           const data = e.data.slice(4);
//           receivedChunks.current.set(index, data);
//           currentReceivedBytes.current += data.byteLength;
          
//           const now = Date.now();
//           if (now - lastUiUpdate.current > 400 || currentReceivedBytes.current >= meta.size) {
//               const dur = Math.max(0.1, (now - transferStartTime.current) / 1000);
//               const speed = currentReceivedBytes.current / dur;
//               const progress = Math.min(99, Math.round((currentReceivedBytes.current / meta.size) * 100));
//               setTransferHistory(prev => prev.map(item => item.id === meta.id ? { ...item, progress, speed, timeLeft: (meta.size - currentReceivedBytes.current)/Math.max(speed, 1) } : item));
//               lastUiUpdate.current = now;
//           }
//         } catch (err) {
//             logError("Packet Processing Error", err);
//         }
//       }
//     };
//   };

//   const handleAction = (type, transferId) => {
//     if (!dc.current || dc.current.readyState !== 'open') return;
//     dc.current.send(JSON.stringify({ cmd: type, id: transferId }));
//     if (type === 'cancel') cancelledTransfers.current.add(transferId);
//     else if (type === 'pause') pausedTransfers.current.add(transferId);
//     else if (type === 'resume') {
//         pausedTransfers.current.delete(transferId);
//         if (bufferWaitResolver.current) bufferWaitResolver.current();
//     }
//     setTransferHistory(prev => prev.map(item => item.id === transferId ? { ...item, status: type === 'cancel' ? 'cancelled' : type === 'pause' ? 'paused' : (item.id === incomingFileInfo.current?.id ? 'receiving' : 'sending') } : item));
//   };

//   const startTransfer = async () => {
//     if (!dc.current || dc.current.readyState !== 'open') {
//         logError("Channel not ready for transfer");
//         return;
//     }
//     setShowHistory(true);
//     for (const file of files) {
//       logDebug("Pushing Object: " + file.name);
//       const transferId = Date.now().toString();
//       const transferStart = Date.now();
      
//       try {
//         dc.current.send(JSON.stringify({ type: 'start', id: transferId, name: file.name, size: file.size }));
//       } catch (err) {
//         logError("Failed to send start manifest", err);
//         continue;
//       }
      
//       setTransferHistory(prev => [{ id: transferId, name: file.name, size: file.size, status: 'sending', progress: 0, speed: 0, timeLeft: 0 }, ...prev]);
      
//       let offset = 0; 
//       let chunkIndex = 0;
//       const fileData = file.fileObj;

//       while (offset < file.size) {
//         if (cancelledTransfers.current.has(transferId)) {
//             logDebug("Transfer cancelled: " + file.name);
//             break;
//         }
        
//         if (pausedTransfers.current.has(transferId)) { 
//           await new Promise(resolve => { bufferWaitResolver.current = resolve; }); 
//           continue; 
//         }
        
//         // Safety: ensure we don't overflow the buffer
//         if (dc.current.bufferedAmount >= BUFFER_HIGH_THRESHOLD) {
//             // Wait for low threshold event with a 2-second safety timeout to prevent deadlocks
//             await Promise.race([
//                 new Promise(resolve => { bufferWaitResolver.current = resolve; }),
//                 new Promise(resolve => setTimeout(resolve, 2000))
//             ]);
//             continue;
//         }

//         try {
//             const sliceSize = Math.min(OPTIMAL_CHUNK_SIZE, file.size - offset);
//             const buf = await fileData.slice(offset, offset + sliceSize).arrayBuffer();
            
//             if (dc.current?.readyState === 'open') {
//               const packet = new Uint8Array(4 + buf.byteLength);
//               new DataView(packet.buffer).setUint32(0, chunkIndex, true);
//               packet.set(new Uint8Array(buf), 4);
//               dc.current.send(packet);
              
//               offset += sliceSize; 
//               chunkIndex++;
              
//               const now = Date.now();
//               if (now - lastUiUpdate.current > 400 || offset === file.size) {
//                 const speed = offset / Math.max(0.1, (now - transferStart) / 1000);
//                 const progress = Math.round((offset / file.size) * 100);
//                 setTransferHistory(prev => prev.map(item => item.id === transferId ? { ...item, progress, speed, timeLeft: (file.size - offset)/Math.max(speed, 1) } : item));
//                 lastUiUpdate.current = now;
//               }
//             } else {
//                 logError("Data channel closed during loop");
//                 break;
//             }
//         } catch (loopErr) {
//             logError("Error in transfer loop", loopErr);
//             break;
//         }
//       }
      
//       if (dc.current?.readyState === 'open' && !cancelledTransfers.current.has(transferId)) {
//           try {
//             dc.current.send(JSON.stringify({ type: 'complete', id: transferId }));
//             setTransferHistory(prev => prev.map(item => item.id === transferId ? { ...item, status: 'sent', progress: 100 } : item));
//             logDebug("Push completed: " + file.name);
//           } catch (err) {
//             logError("Failed to send completion signal", err);
//           }
//       }
//     }
//     setFiles([]);
//   };

//   const cleanupWebRTC = () => {
//     if (dc.current) dc.current.close();
//     if (pc.current) pc.current.close();
//   };

//   return (
//     <div className="h-screen w-full bg-[#020202] text-slate-200 font-sans selection:bg-indigo-500/30 overflow-hidden flex flex-col relative text-[13px]">
//       <div className="fixed inset-0 pointer-events-none z-0">
//         <div className={`absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-indigo-600/10 blur-[140px] rounded-full transition-opacity duration-1000 ${connectionStatus === 'connected' ? 'opacity-100' : 'opacity-30'}`} />
//       </div>

//       <nav className="relative z-50 flex items-center justify-between px-6 h-20 shrink-0 border-b border-white/5 bg-black/60 backdrop-blur-3xl">
//         <div className="flex items-center gap-3">
//           <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
//             <Share2 className="w-5 h-5 text-white" />
//           </div>
//           <span className="text-xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 uppercase leading-none">SwiftShare</span>
//         </div>
//         <div className="flex items-center gap-2">
//            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[10px] font-bold uppercase transition-all bg-indigo-500/20 border-indigo-500/30 text-indigo-400`}>
//               <Cpu className="w-3 h-3 text-indigo-400" /> Nitro Engine Pro
//            </div>
//            <button onClick={() => setShowHistory(true)} className="p-2.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-slate-400 relative group">
//              <History className="w-5 h-5" />
//              {transferHistory.some(t => t.status === 'sending' || t.status === 'receiving') && <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-indigo-500 rounded-full animate-ping" />}
//            </button>
//         </div>
//       </nav>

//       <main className="relative z-10 flex-1 overflow-hidden flex flex-col items-center max-w-4xl mx-auto w-full px-4 pt-6 pb-4 min-h-0">
//         {error && (
//             <div className="w-full mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-400 text-xs font-bold animate-in slide-in-from-top-2 shadow-2xl leading-none">
//                 <AlertCircle className="w-5 h-5 shrink-0" />
//                 <p>{error}</p>
//                 <button onClick={() => window.location.reload()} className="ml-auto underline font-black uppercase tracking-widest text-[10px]">Retry</button>
//             </div>
//         )}

//         <div className="flex flex-col items-center mb-6 shrink-0 w-full group/head">
//           <div className="relative mb-4">
//             <div className={`absolute inset-0 bg-indigo-500/40 rounded-full blur-2xl transition-all duration-1000 ${connectionStatus === 'connected' ? 'scale-125 opacity-40' : 'scale-100 opacity-10'}`} />
//             <div className="relative w-24 h-24 bg-white/[0.02] border border-white/10 rounded-full flex items-center justify-center backdrop-blur-md shadow-xl">
//                {connectionStatus === 'connected' ? (
//                  <div className="relative flex flex-col items-center">
//                     <ShieldCheck className="w-10 h-10 text-green-400 animate-in zoom-in" />
//                     <FastIcon className="absolute top-[-8px] right-[-8px] w-5 h-5 text-amber-400 fill-amber-400 animate-bounce" />
//                  </div>
//                ) : (
//                  <div className="relative w-full h-full flex items-center justify-center">
//                     <div className="absolute inset-2 border-t border-indigo-500/40 rounded-full animate-spin" />
//                     <Radio className={`w-6 h-6 ${connectionStatus === 'pairing' ? 'text-indigo-400 animate-pulse' : 'text-slate-700'}`} />
//                  </div>
//                )}
//             </div>
//           </div>
//           <div className="flex flex-col items-center gap-1 text-center leading-none">
//               <h2 className="text-2xl font-black uppercase tracking-tight text-white leading-none mb-1">{displayName}</h2>
//               <div className="flex items-center justify-center gap-2 text-slate-500 font-bold uppercase tracking-[0.3em] text-[7px]">
//                   <span>{detectDeviceModel()}</span><span className="opacity-30">•</span><span>PEER_{myId}</span>
//               </div>
//           </div>
//         </div>

//         <div className="w-full flex-1 min-h-0 flex flex-col overflow-hidden mb-6 leading-none">
//             {!user ? (
//                 <div className="h-full flex flex-col items-center justify-center opacity-30 italic py-16 text-center">
//                   <Loader2 className="w-8 h-8 animate-spin mb-4" />
//                   <p className="text-[9px] uppercase font-black tracking-widest">Waking Signaling Core...</p>
//                 </div>
//             ) : connectionStatus !== 'connected' ? (
//               <div className="flex flex-col h-full overflow-hidden">
//                 <div className="flex items-center justify-between px-2 font-black text-slate-500 uppercase tracking-widest text-[9px] mb-3 shrink-0 leading-none">
//                   <div className="flex items-center gap-2"><Activity className="w-3 h-3 text-indigo-400" /> Discovery Pool</div>
//                   <span className="flex items-center gap-1"><SignalHigh className="w-3 h-3" /> {Object.keys(nearbyDevices).length} found</span>
//                 </div>
//                 <div className="overflow-y-auto custom-scrollbar flex-1 pr-1">
//                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-4">
//                     {Object.values(nearbyDevices).map(dev => (
//                       <button key={dev.id} disabled={connectionStatus === 'pairing'} onClick={() => connectToDevice(dev.id)} className={`group bg-white/[0.03] border border-white/10 p-5 rounded-3xl flex items-center justify-between transition-all active:scale-[0.98] ${connectionStatus === 'pairing' ? 'opacity-40 cursor-wait' : 'hover:bg-white/5 hover:border-white/20'}`}>
//                         <div className="flex items-center gap-4 truncate">
//                           <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center shrink-0 shadow-inner">
//                               {dev.type === 'mobile' ? <Smartphone className="w-6 h-6 text-indigo-400" /> : <Monitor className="w-6 h-6 text-indigo-400" />}
//                           </div>
//                           <div className="text-left truncate">
//                             <p className="font-black text-sm text-slate-100 uppercase truncate leading-tight">{dev.name}</p>
//                             <p className="text-[7px] text-slate-500 font-mono tracking-widest uppercase opacity-60">{dev.model} • PEER_{dev.id.toUpperCase()}</p>
//                           </div>
//                         </div>
//                         <ArrowUpRight className="w-4 h-4 text-indigo-400 opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all" />
//                       </button>
//                     ))}
//                   </div>
//                   {Object.keys(nearbyDevices).length === 0 && (
//                     <div className="h-full flex flex-col items-center justify-center opacity-30 italic py-16 animate-pulse text-center">
//                       <Loader2 className="w-8 h-8 animate-spin mb-4" />
//                       <p className="text-[9px] uppercase font-black tracking-widest">Scanning Secure Frequencies...</p>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             ) : (
//               <div className="flex flex-col h-full overflow-hidden bg-white/[0.02] border border-white/5 rounded-[3rem] p-6 shadow-inner relative text-center">
//                  <div className="flex items-center justify-between px-2 mb-4 shrink-0 leading-none">
//                    <div className="flex items-center gap-2 text-slate-500 font-black uppercase tracking-widest text-[9px]">
//                       <PulseIcon className="w-3 h-3 text-indigo-400" /> 
//                       Quantum Synchronizer 
//                       <span className="ml-2 bg-white/5 px-2 py-0.5 rounded-full text-indigo-400">{files.length} items</span>
//                    </div>
//                    {files.length > 0 && <button onClick={() => setFiles([])} className="text-[9px] font-black uppercase tracking-widest text-slate-500 hover:text-red-400 transition-colors flex items-center gap-1"><Trash2 className="w-3 h-3" /> Clear Queue</button>}
//                  </div>
//                  <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 min-h-0 leading-none">
//                     <div className="space-y-2 pb-4">
//                         {files.length === 0 ? (
//                             <div className="h-full flex flex-col items-center justify-center opacity-20 py-24 animate-in fade-in">
//                                 <Plus className="w-10 h-10 mb-4" />
//                                 <p className="text-[11px] uppercase font-black tracking-widest text-center">Sync Chamber Ready</p>
//                             </div>
//                         ) : (
//                             files.map(f => (
//                                 <div key={f.id} className="bg-white/[0.03] p-4 rounded-3xl flex justify-between items-center text-xs font-black border border-white/5 group/item hover:bg-white/[0.06] transition-all">
//                                     <div className="flex items-center gap-4 truncate pr-4 leading-none">
//                                         <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center shrink-0 shadow-inner">{getFileIcon(f.name)}</div>
//                                         <div className="text-left truncate">
//                                             <p className="truncate uppercase tracking-tight text-slate-200 text-[13px] leading-tight mb-1">{f.name}</p>
//                                             <p className="text-[9px] text-slate-500 font-mono uppercase tracking-widest">Quantum Aligned • {formatSize(f.size)}</p>
//                                         </div>
//                                     </div>
//                                     <button onClick={() => setFiles(prev => prev.filter(file => file.id !== f.id))} className="w-10 h-10 text-red-500/40 hover:text-red-500 transition-all opacity-0 group-hover/item:opacity-100 flex items-center justify-center"><Trash2 className="w-4 h-4" /></button>
//                                 </div>
//                             ))
//                         )}
//                     </div>
//                  </div>
//               </div>
//             )}
//         </div>

//         <div className="w-full shrink-0 flex flex-col gap-4 mt-auto leading-none">
//             <div className="relative group overflow-hidden rounded-[2.5rem]">
//                 <input type="file" multiple className="absolute inset-0 opacity-0 cursor-pointer z-20" onChange={(e) => setFiles(prev => [...prev, ...Array.from(e.target.files).map(f => ({ id: Math.random() + Date.now(), name: String(f.name), size: Number(f.size), fileObj: f }))])} />
//                 <div className="p-6 bg-white/[0.03] border border-white/10 rounded-[2.5rem] flex items-center justify-center gap-4 group-hover:bg-white/[0.06] transition-all cursor-pointer">
//                     <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center shadow-inner"><Plus className="w-5 h-5 text-indigo-400" /></div>
//                     <span className="text-xs font-black uppercase tracking-widest text-slate-400 text-center leading-none">Load Massive Objects</span>
//                 </div>
//             </div>
//             <button onClick={startTransfer} disabled={files.length === 0 || connectionStatus !== 'connected'} className={`w-full py-7 rounded-[2.5rem] font-black text-2xl flex items-center justify-center gap-5 transition-all shadow-2xl relative overflow-hidden group ${files.length > 0 && connectionStatus === 'connected' ? 'bg-indigo-600 text-white active:scale-[0.98]' : 'bg-white/5 text-slate-700 cursor-not-allowed'}`}>
//                 {connectionStatus === 'connected' ? <><div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500" /><Rocket className="w-7 h-7 fill-white animate-pulse relative z-10" /> <span className="relative z-10">START NITRO PUSH</span></> : <span className="text-[11px] uppercase tracking-widest opacity-40 leading-none">Awaiting Hardware Pulse</span>}
//             </button>
//         </div>
//       </main>

//       <div className={`fixed inset-y-0 right-0 w-full sm:w-[500px] z-[100] transition-transform duration-500 transform ease-in-out ${showHistory ? 'translate-x-0' : 'translate-x-full'}`}>
//         <div className="h-full bg-[#050505] border-l border-white/10 p-10 flex flex-col shadow-2xl backdrop-blur-3xl">
//           <div className="flex items-center justify-between mb-12 shrink-0 leading-none">
//             <h3 className="text-4xl font-black uppercase tracking-tighter text-white">Analytics</h3>
//             <button onClick={() => setShowHistory(false)} className="p-4 hover:bg-white/10 rounded-full transition-all text-slate-400"><X className="w-8 h-8" /></button>
//           </div>
//           <div className="space-y-6 overflow-y-auto custom-scrollbar flex-1 pr-2 leading-none">
//             {transferHistory.map(item => (
//               <div key={item.id} className="p-7 bg-white/[0.03] border border-white/5 rounded-[2.5rem] flex flex-col gap-6 text-left animate-in shadow-xl">
//                 <div className="flex items-start gap-4 leading-none">
//                     <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${item.status === 'received' || item.status === 'sent' ? 'text-green-500 bg-green-500/10' : item.status === 'cancelled' || item.status === 'failed' ? 'text-red-500 bg-red-500/10' : item.status === 'paused' ? 'text-yellow-500 bg-yellow-500/10' : 'text-indigo-400 bg-indigo-500/10'}`}>
//                         {item.status === 'received' || item.status === 'sent' ? <Check className="w-7 h-7" /> : item.status === 'cancelled' || item.status === 'failed' ? <Ban className="w-7 h-7" /> : item.status === 'paused' ? <Pause className="w-7 h-7" /> : <Loader2 className="w-7 h-7 animate-spin" />}
//                     </div>
//                     <div className="min-w-0 flex-1 leading-none">
//                         <p className="text-base font-black truncate text-slate-100 uppercase tracking-tight leading-tight mb-1">{item.name}</p>
//                         <p className="text-[10px] text-slate-500 font-bold uppercase mt-1 tracking-widest">{item.status.replace('_', ' ')} • {formatSize(item.size)}</p>
//                     </div>
//                 </div>
//                 {(item.status === 'sending' || item.status === 'receiving' || item.status === 'paused') && (
//                     <div className="w-full space-y-6 animate-in fade-in">
//                         <div className="grid grid-cols-2 gap-4">
//                             <div className="bg-white/5 p-4 rounded-2xl border border-white/5 leading-none">
//                                 <SpeedIcon className="w-2 h-2 text-amber-400 mb-1" />
//                                 <p className="text-xs font-black font-mono text-white truncate">{formatSpeed(item.speed)}</p>
//                             </div>
//                             <div className="bg-white/5 p-4 rounded-2xl border border-white/5 leading-none">
//                                 <Timer className="w-2 h-2 text-purple-400 mb-1" />
//                                 <p className="text-xs font-black font-mono text-white truncate">{formatTime(item.timeLeft)}</p>
//                             </div>
//                         </div>
//                         <div className="relative pt-1 leading-none">
//                             <div className="flex items-center justify-between mb-2 leading-none"><span className="text-[9px] font-black uppercase text-indigo-500 tracking-widest">{item.status === 'receiving' ? 'NITRO-PULL' : 'NITRO-PUSH'}</span><span className="text-[10px] font-black font-mono text-white">{item.progress}%</span></div>
//                             <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden border border-white/10 p-[2px]"><div className={`h-full transition-all duration-200 rounded-full bg-gradient-to-r from-indigo-500 via-indigo-400 to-purple-500`} style={{ width: `${item.progress}%` }} /></div>
//                         </div>
//                         <div className="flex gap-3 leading-none">
//                             <button onClick={() => handleAction(item.status === 'paused' ? 'resume' : 'pause', item.id)} className="flex-1 py-3 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-2xl text-[10px] font-black uppercase flex items-center justify-center gap-2">
//                                 {item.status === 'paused' ? <><Play className="w-4 h-4" /> Resume</> : <><Pause className="w-4 h-4" /> Pause</>}
//                             </button>
//                             <button onClick={() => handleAction('cancel', item.id)} className="px-6 py-3 bg-red-500/10 text-red-500 border border-red-500/30 rounded-2xl text-[10px] font-black uppercase flex items-center justify-center gap-2"><X className="w-4 h-4" /> Stop</button>
//                         </div>
//                     </div>
//                 )}
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>
//       <style dangerouslySetInnerHTML={{ __html: `.custom-scrollbar::-webkit-scrollbar { width: 4px; } .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 20px; }`}} />
//     </div>
//   );
// };

// export default App;














// import React, { useState, useEffect, useRef } from 'react';
// import { 
//   Share2, Plus, Download, Monitor, 
//   Loader2, History, FileText, 
//   Copy, Smartphone, ArrowUpRight, X, Radio, Search, AlertCircle,
//   Zap, ShieldCheck, Globe, RefreshCw, Activity, Network, Check,
//   Timer, Gauge, ArrowDown, ArrowUp, ZapIcon, Ban, Pause, Play,
//   Trash2, FileImage, FileVideo, FileMusic, FileCode, File as FileIcon,
//   Edit2, User, Laptop, Tablet, Zap as FastIcon, Wifi, ShieldAlert,
//   Server, RefreshCcw, Link2Off, Rocket, Activity as PulseIcon,
//   SignalHigh, Terminal, Activity as DiagnosticIcon, ShieldX,
//   Gauge as SpeedIcon, Cpu, Link as LinkIcon, Info, Shield, Scale, Menu,
//   Mail, Linkedin
// } from 'lucide-react';
// import { initializeApp } from 'firebase/app';
// import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
// import { 
//   getFirestore, 
//   collection, 
//   doc, 
//   setDoc, 
//   addDoc,
//   onSnapshot, 
//   deleteDoc, 
//   serverTimestamp
// } from 'firebase/firestore';

// /**
//  * SWIFTSHARE PRO - NITRO ENGINE V3.2 (PRODUCTION READY)
//  * 🛡️ Security: Static Environment Mapping (Vercel/Vite Optimized).
//  * 🚀 Nitro Engine: 1 Reliable Control + 7 Unreliable Data Streams.
//  * 🚀 Performance: Throttled UI updates for maximum receiver velocity.
//  * 🚀 Fixed: Initialization order for detectDeviceModel and other utilities.
//  */

// // --- STATIC ENVIRONMENT CONFIGURATION ---
// const getEnv = (key) => {
//   try {
//     if (typeof process !== 'undefined' && process.env && process.env[key]) {
//       return process.env[key];
//     }
//   } catch (e) {}
//   try {
//     if (typeof import.meta !== 'undefined' && import.meta.env) {
//       if (key === 'REACT_APP_FIREBASE_API_KEY') return import.meta.env.VITE_FIREBASE_API_KEY;
//       if (key === 'REACT_APP_FIREBASE_AUTH_DOMAIN') return import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;
//       if (key === 'REACT_APP_FIREBASE_PROJECT_ID') return import.meta.env.VITE_FIREBASE_PROJECT_ID;
//       if (key === 'REACT_APP_FIREBASE_STORAGE_BUCKET') return import.meta.env.VITE_FIREBASE_STORAGE_BUCKET;
//       if (key === 'REACT_APP_FIREBASE_MESSAGING_SENDER_ID') return import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID;
//       if (key === 'REACT_APP_FIREBASE_APP_ID') return import.meta.env.VITE_FIREBASE_APP_ID;
//       if (key === 'REACT_APP_TWILIO_SID') return import.meta.env.VITE_TWILIO_SID;
//       if (key === 'REACT_APP_TWILIO_AUTH_TOKEN') return import.meta.env.VITE_TWILIO_AUTH_TOKEN;
//       if (key === 'REACT_APP_ID') return import.meta.env.VITE_APP_ID;
//     }
//   } catch (e) {}
//   return null;
// };

// const TWILIO_SID = import.meta.env.VITE_TWILIO_SID;
// const TWILIO_AUTH_TOKEN = import.meta.env.VITE_TWILIO_AUTH_TOKEN;

// const firebaseConfig = {
//   apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
//   authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
//   projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
//   storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
//   messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
//   appId: import.meta.env.VITE_FIREBASE_APP_ID
// };

// const finalFirebaseConfig = (typeof __firebase_config !== 'undefined') 
//   ? JSON.parse(__firebase_config) 
//   : firebaseConfig;

// const app = initializeApp(finalFirebaseConfig);
// const auth = getAuth(app);
// const db = getFirestore(app);
// const appId = getEnv('REACT_APP_ID') || (typeof __app_id !== 'undefined' ? String(__app_id).replace(/[/.]/g, '_') : 'swiftshare_pro_live');

// // --- NITRO V3.2 TUNABLES ---
// const IS_MOBILE = /Android|iPhone|iPad/i.test(navigator.userAgent);
// const NITRO_CHANNELS_COUNT = 8; 
// const OPTIMAL_CHUNK_SIZE = 131072; // 128KB Balanced Jumbo Chunk
// const CHANNEL_BUFFER_LIMIT = 8388608; // 8MB Network pipeline
// const BUFFER_LOW_THRESHOLD = 2097152; // 2MB Wake-up trigger
// const UI_UPDATE_INTERVAL = 500; // ms

// // --- UTILITY FUNCTIONS (Defined before App to avoid ReferenceErrors) ---

// const detectDeviceModel = () => {
//   const ua = navigator.userAgent;
//   if (/iPad|Android/i.test(ua) && /tablet/i.test(ua)) return 'Tablet';
//   if (/iPhone/i.test(ua)) return 'iPhone';
//   if (/Android/i.test(ua)) return 'Android Device';
//   if (/Macintosh/i.test(ua)) return 'Mac';
//   if (/Windows/i.test(ua)) return 'Windows PC';
//   return 'Personal Device';
// };

// const speak = (text) => {
//   if ('speechSynthesis' in window) {
//     window.speechSynthesis.cancel();
//     const utterance = new SpeechSynthesisUtterance(text);
//     utterance.rate = 1.05;
//     window.speechSynthesis.speak(utterance);
//   }
// };

// const formatTime = (seconds) => {
//   if (!seconds || isNaN(seconds) || seconds === Infinity) return "Calculating...";
//   if (seconds <= 0) return "Finishing...";
//   if (seconds < 60) return `${Math.ceil(seconds)}s`;
//   const mins = Math.floor(seconds / 60);
//   const secs = Math.ceil(seconds % 60);
//   return `${mins}m ${secs}s`;
// };

// const formatSpeed = (bytesPerSec) => {
//   if (!bytesPerSec || bytesPerSec <= 0) return "0 B/s";
//   const k = 1024;
//   const sizes = ['B/s', 'KB/s', 'MB/s', 'GB/s'];
//   const i = Math.floor(Math.log(bytesPerSec) / Math.log(k));
//   const val = parseFloat((bytesPerSec / Math.pow(k, Math.max(0, i))).toFixed(1));
//   return `${val} ${sizes[Math.max(0, i)] || 'B/s'}`;
// };

// const formatSize = (bytes) => {
//   if (!bytes) return '0 B';
//   const k = 1024, i = Math.floor(Math.log(bytes) / Math.log(k));
//   return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${['B', 'KB', 'MB', 'GB'][i]}`;
// };

// const getFileIcon = (filename) => {
//   if (!filename) return <FileIcon className="w-5 h-5 text-slate-400" />;
//   const ext = String(filename).split('.').pop().toLowerCase();
//   if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext)) return <FileImage className="w-5 h-5 text-pink-400" />;
//   if (['mp4', 'mov', 'avi', 'webm'].includes(ext)) return <FileVideo className="w-5 h-5 text-amber-400" />;
//   if (['js', 'jsx', 'ts', 'tsx', 'html', 'css', 'py', 'json'].includes(ext)) return <FileCode className="w-5 h-5 text-green-400" />;
//   return <FileIcon className="w-5 h-5 text-indigo-400" />;
// };

// const BrandLogo = () => (
//   <svg width="40" height="40" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
//     <rect width="100" height="100" rx="24" fill="url(#paint0_linear)" />
//     <path d="M30 70L50 30L70 70" stroke="white" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
//     <circle cx="50" cy="35" r="8" fill="white" />
//     <defs>
//       <linearGradient id="paint0_linear" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
//         <stop stopColor="#6366F1" />
//         <stop offset="1" stopColor="#A855F7" />
//       </linearGradient>
//     </defs>
//   </svg>
// );

// const App = () => {
//   const [activeTab, setActiveTab] = useState('home'); 
//   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const [user, setUser] = useState(null);
//   const [myId, setMyId] = useState(""); 
//   const [displayName] = useState(localStorage.getItem('ss_name') || detectDeviceModel());
//   const [nearbyDevices, setNearbyDevices] = useState({});
//   const [connectionStatus, setConnectionStatus] = useState('idle'); 
//   const [activeChannelsCount, setActiveChannelsCount] = useState(0); 
//   const [files, setFiles] = useState([]);
//   const [transferHistory, setTransferHistory] = useState([]);
//   const [showHistory, setShowHistory] = useState(false);
//   const [copyFeedback, setCopyFeedback] = useState(false);
//   const [iceServers, setIceServers] = useState([{ urls: "stun:stun.l.google.com:19302" }]);

//   const pc = useRef(null);
//   const targetPeerId = useRef(null); 
//   const dcPool = useRef([]); 
//   const dcBufferResolvers = useRef(new Map()); 
//   const remoteCandidatesQueue = useRef([]);
//   const incomingFileInfo = useRef(null);
//   const receivedChunks = useRef(new Map()); 
//   const currentReceivedBytes = useRef(0);
//   const transferStartTime = useRef(null);
//   const lastUiUpdate = useRef(0);
//   const cancelledTransfers = useRef(new Set());
//   const pausedTransfers = useRef(new Set());

//   // Performance Optimization Ref
//   const transferStats = useRef({});

//   // Tab Title and Favicon Logic
//   useEffect(() => {
//     document.title = "SwiftShare Pro | Secure P2P";
//     const injectFavicon = () => {
//       const link = document.querySelector("link[rel~='icon']") || document.createElement('link');
//       link.type = 'image/svg+xml'; link.rel = 'icon';
//       const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="24" fill="url(#g)" /><path d="M30 70L50 30L70 70" stroke="white" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none" /><circle cx="50" cy="35" r="8" fill="white" /><defs><linearGradient id="g" x1="0" y1="0" x2="100" y2="100"><stop stop-color="#6366F1" /><stop offset="1" stop-color="#A855F7" /></linearGradient></defs></svg>`.trim();
//       link.href = `data:image/svg+xml;utf8,${encodeURIComponent(svgIcon)}`;
//       document.getElementsByTagName('head')[0].appendChild(link);
//     };
//     injectFavicon();
//   }, []);

//   // --- CORE SIGNALING & UTILITIES (Hoisted for safety) ---
//   const sendSignal = async (to, sig) => {
//     try {
//       const box = collection(db, 'artifacts', appId, 'public', 'data', `signals_${to}`);
//       await addDoc(box, { from: myId, signal: JSON.stringify(sig), timestamp: serverTimestamp() });
//     } catch (e) { console.error("[Signaling] Send error:", e); }
//   };

//   const setupChannel = (channel, opts = {}) => {
//     channel.binaryType = 'arraybuffer';
//     channel.bufferedAmountLowThreshold = BUFFER_LOW_THRESHOLD;
//     channel.isControl = !!opts.isControl;

//     channel.onopen = () => {
//       if (!dcPool.current.find(c => c.label === channel.label)) dcPool.current.push(channel);
//       setActiveChannelsCount(dcPool.current.length);
//       if (dcPool.current.length === 1) speak("Nitro link established");
//     };

//     channel.onmessage = (e) => {
//       if (typeof e.data === 'string') {
//         try {
//           const msg = JSON.parse(e.data);
//           if (msg.cmd) {
//             if (msg.cmd === 'pause') pausedTransfers.current.add(msg.id);
//             else if (msg.cmd === 'resume') {
//                 pausedTransfers.current.delete(msg.id);
//                 (dcBufferResolvers.current.get(channel) || []).forEach(r => r());
//             } else if (msg.cmd === 'cancel') cancelledTransfers.current.add(msg.id);
//             return;
//           }
//           if (msg.type === 'start') {
//             speak("Receiving data stream");
//             setShowHistory(true);
//             incomingFileInfo.current = msg;
//             receivedChunks.current.clear();
//             currentReceivedBytes.current = 0;
//             transferStartTime.current = Date.now();
//             setTransferHistory(prev => [{ id: msg.id, name: msg.name, size: msg.size, status: 'receiving', progress: 0, speed: 0 }, ...prev]);
//           }
//           if (msg.type === 'complete') {
//             const sorted = Array.from(receivedChunks.current.keys()).sort((a,b) => a-b).map(k => receivedChunks.current.get(k));
//             const url = URL.createObjectURL(new Blob(sorted));
//             const a = document.createElement('a'); a.href = url; a.download = incomingFileInfo.current.name; a.click();
//             speak("File received successfully");
//             setTransferHistory(prev => prev.map(t => t.id === incomingFileInfo.current.id ? { ...t, status: 'received', progress: 100 } : t));
//             receivedChunks.current.clear();
//             incomingFileInfo.current = null;
//           }
//         } catch (err) {}
//       } else {
//         const meta = incomingFileInfo.current;
//         if (!meta) return;
//         const view = new DataView(e.data);
//         const index = view.getUint32(0, true);
//         const data = e.data.slice(4);
//         receivedChunks.current.set(index, data);
//         currentReceivedBytes.current += data.byteLength;

//         const now = Date.now();
//         if (now - lastUiUpdate.current > UI_UPDATE_INTERVAL) {
//           const speed = currentReceivedBytes.current / ((now - transferStartTime.current)/1000);
//           const progress = Math.min(99, Math.round((currentReceivedBytes.current / meta.size) * 100));
//           setTransferHistory(prev => prev.map(t => t.id === meta.id ? { ...t, progress, speed, timeLeft: (meta.size - currentReceivedBytes.current)/speed } : t));
//           lastUiUpdate.current = now;
//         }
//       }
//     };

//     channel.onbufferedamountlow = () => {
//       const resolvers = dcBufferResolvers.current.get(channel) || [];
//       while (resolvers.length) { resolvers.shift()(); }
//       dcBufferResolvers.current.set(channel, []);
//     };

//     channel.onclose = () => {
//       dcPool.current = dcPool.current.filter(c => c !== channel);
//       setActiveChannelsCount(dcPool.current.length);
//     };
//   };

//   const createPeerConnection = (targetId) => {
//     if (pc.current) pc.current.close();
//     dcPool.current = [];
//     const peer = new RTCPeerConnection({ 
//         iceServers: iceServers,
//         bundlePolicy: 'max-bundle',
//         iceCandidatePoolSize: 10
//     });

//     peer.oniceconnectionstatechange = () => {
//       if (peer.iceConnectionState === 'connected') setConnectionStatus('connected');
//       if (peer.iceConnectionState === 'failed' || peer.iceConnectionState === 'closed') setConnectionStatus('idle');
//     };

//     peer.ondatachannel = (e) => setupChannel(e.channel, { isControl: e.channel.label === 'control' });
//     peer.onicecandidate = ({ candidate }) => { if (candidate) sendSignal(targetId, { candidate }); };

//     pc.current = peer;
//     return peer;
//   };

//   const connectToDevice = async (id) => {
//     if (connectionStatus !== 'idle') return;
//     setConnectionStatus('pairing');
//     const peer = createPeerConnection(id);
    
//     // Create channels BEFORE offer for SDP inclusion
//     for (let i = 0; i < NITRO_CHANNELS_COUNT; i++) {
//       if (i === 0) {
//         const channel = peer.createDataChannel('control', { ordered: true });
//         setupChannel(channel, { isControl: true });
//       } else {
//         const channel = peer.createDataChannel(`nitro-${i}`, { ordered: false, maxRetransmits: 0 });
//         setupChannel(channel, { isControl: false });
//       }
//     }
    
//     const offer = await peer.createOffer();
//     await peer.setLocalDescription(offer);
//     sendSignal(id, peer.localDescription);
//   };

//   // Auth Hook & ICE Discovery
//   useEffect(() => {
//     const initAuth = async () => { 
//       try { 
//         await signInAnonymously(auth); 
//         const fetchIce = async () => {
//           if (!TWILIO_SID || !TWILIO_AUTH_TOKEN) return;
//           try {
//             const authHeader = btoa(`${TWILIO_SID}:${TWILIO_AUTH_TOKEN}`);
//             const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${TWILIO_SID}/Tokens.json`, {
//               method: 'POST',
//               headers: { 'Authorization': `Basic ${authHeader}` }
//             });
//             if (response.ok) {
//               const data = await response.json();
//               setIceServers(data.ice_servers);
//             }
//           } catch (err) {}
//         };
//         fetchIce();
//       } catch (e) {} 
//     };
//     initAuth();
//     const unsub = onAuthStateChanged(auth, (u) => {
//       if (u) {
//         setUser(u);
//         setMyId(u.uid.replace(/[^A-Za-z0-9]/g, '').slice(0, 8));
//       }
//     });
//     return () => unsub();
//   }, []);

//   // Presence & Signaling Effect
//   useEffect(() => {
//     if (!user || !myId) return;
//     const lobbyRef = doc(db, 'artifacts', appId, 'public', 'data', 'lobby', myId);
    
//     const setLobbyDoc = () => setDoc(lobbyRef, { 
//       name: displayName, id: myId, lastSeen: serverTimestamp(), type: IS_MOBILE ? 'mobile' : 'desktop' 
//     }, { merge: true }).catch(() => {});

//     setLobbyDoc();
//     const heartbeat = setInterval(setLobbyDoc, 15000);

//     const unsubLobby = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'lobby'), (snap) => {
//       const devs = {};
//       const now = Date.now();
//       snap.forEach(d => {
//         const data = d.data();
//         if (data.id !== myId && data.lastSeen?.toMillis() > now - 45000) devs[data.id] = data;
//       });
//       setNearbyDevices(devs);
//     });

//     const unsubSignals = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', `signals_${myId}`), async (snap) => {
//       for (const change of snap.docChanges()) {
//         if (change.type === "added") {
//           const data = change.doc.data();
//           const signal = JSON.parse(data.signal);
//           deleteDoc(change.doc.ref).catch(() => {});
//           try {
//             if (signal.type === 'offer') {
//                 if (!pc.current) createPeerConnection(data.from);
//                 await pc.current.setRemoteDescription(new RTCSessionDescription(signal));
//                 const answer = await pc.current.createAnswer();
//                 await pc.current.setLocalDescription(answer);
//                 sendSignal(data.from, pc.current.localDescription);
//                 remoteCandidatesQueue.current.forEach(c => pc.current.addIceCandidate(new RTCIceCandidate(c)).catch(() => {}));
//                 remoteCandidatesQueue.current = [];
//             } else if (signal.type === 'answer' && pc.current) {
//                 await pc.current.setRemoteDescription(new RTCSessionDescription(signal));
//                 remoteCandidatesQueue.current.forEach(c => pc.current.addIceCandidate(new RTCIceCandidate(c)).catch(() => {}));
//                 remoteCandidatesQueue.current = [];
//             } else if (signal.candidate && pc.current) {
//                 if (pc.current.remoteDescription) pc.current.addIceCandidate(new RTCIceCandidate(signal.candidate)).catch(() => {});
//                 else remoteCandidatesQueue.current.push(signal.candidate);
//             }
//           } catch (e) { console.error("[ICE] Handshake error:", e); }
//         }
//       }
//     });

//     const cleanupDoc = () => deleteDoc(lobbyRef).catch(() => {});
//     window.addEventListener('beforeunload', cleanupDoc);

//     return () => { 
//         clearInterval(heartbeat); unsubLobby(); unsubSignals(); cleanupDoc();
//         window.removeEventListener('beforeunload', cleanupDoc);
//         cleanupWebRTC(); 
//     };
//   }, [user, myId, displayName]);

//   // --- NITRO TRANSFER ENGINE ---
//   const waitForChannelBuffer = (channel) => {
//     if (!channel || channel.bufferedAmount <= BUFFER_LOW_THRESHOLD) return Promise.resolve();
//     return new Promise((res) => {
//       const list = dcBufferResolvers.current.get(channel) || [];
//       list.push(res);
//       dcBufferResolvers.current.set(channel, list);
//       setTimeout(() => { try { res(); } catch(e) {} }, 5000); 
//     });
//   };

//   const getDataChannels = () => dcPool.current.filter(c => c && c.readyState === 'open' && c.label !== 'control');

//   const startTransfer = async () => {
//     const controlChannel = dcPool.current.find(c => c && c.label === 'control' && c.readyState === 'open');
//     const dataPool = getDataChannels();
    
//     if (!controlChannel || dataPool.length === 0) { speak("Establishing connection..."); return; }

//     speak("Igniting nitro push");
//     setShowHistory(true);

//     for (const file of files) {
//       const transferId = Date.now().toString();
//       const transferStart = Date.now();
//       controlChannel.send(JSON.stringify({ type: 'start', id: transferId, name: file.name, size: file.size }));
//       setTransferHistory(prev => [{ id: transferId, name: file.name, size: file.size, status: 'sending', progress: 0, speed: 0 }, ...prev]);
      
//       let offset = 0; let chunkIdx = 0;
//       const fileData = file.fileObj;
//       while (offset < file.size) {
//         if (cancelledTransfers.current.has(transferId)) break;
//         if (pausedTransfers.current.has(transferId)) { await new Promise(r => setTimeout(r, 500)); continue; }

//         const pool = getDataChannels();
//         if (pool.length === 0) { await new Promise(r => setTimeout(r, 100)); continue; }
        
//         const channel = pool[chunkIdx % pool.length];
//         if (!channel || channel.readyState !== 'open') { chunkIdx++; continue; }

//         if (channel.bufferedAmount > CHANNEL_BUFFER_LIMIT) {
//           await waitForChannelBuffer(channel);
//           continue; 
//         }

//         const sliceEnd = Math.min(offset + OPTIMAL_CHUNK_SIZE, file.size);
//         const slice = await fileData.slice(offset, sliceEnd).arrayBuffer();
//         const packet = new Uint8Array(4 + slice.byteLength);
//         new DataView(packet.buffer).setUint32(0, chunkIdx, true);
//         packet.set(new Uint8Array(slice), 4);
        
//         try {
//           channel.send(packet.buffer);
//           offset += slice.byteLength;
//           chunkIdx++;
//         } catch (err) {
//           if (err.name === 'OperationError' || channel.bufferedAmount > CHANNEL_BUFFER_LIMIT) {
//              await waitForChannelBuffer(channel); continue;
//           }
//           chunkIdx++; continue; 
//         }

//         const now = Date.now();
//         if (now - lastUiUpdate.current > UI_UPDATE_INTERVAL) {
//           const speed = offset / ((now - transferStart)/1000);
//           const progress = Math.min(100, Math.round((offset/file.size)*100));
//           setTransferHistory(prev => prev.map(t => t.id === transferId ? { ...t, progress, speed, timeLeft: (file.size - offset)/speed } : t));
//           lastUiUpdate.current = now;
//         }
//       }
//       if (!cancelledTransfers.current.has(transferId)) {
//         controlChannel.send(JSON.stringify({ type: 'complete', id: transferId }));
//         setTransferHistory(prev => prev.map(t => t.id === transferId ? { ...t, status: 'sent', progress: 100 } : t));
//       }
//     }
//     setFiles([]);
//   };

//   const handleAction = (type, id) => {
//     const ctrl = dcPool.current.find(c => c && c.label === 'control');
//     if (ctrl) ctrl.send(JSON.stringify({ cmd: type, id }));
//     if (type === 'cancel') cancelledTransfers.current.add(id);
//     else if (type === 'pause') pausedTransfers.current.add(id);
//     else if (type === 'resume') {
//         pausedTransfers.current.delete(id);
//         dcPool.current.forEach(c => (dcBufferResolvers.current.get(c) || []).forEach(r => r()));
//     }
//     setTransferHistory(prev => prev.map(t => t.id === id ? { ...t, status: type === 'cancel' ? 'cancelled' : type === 'pause' ? 'paused' : 'sending' } : t));
//   };

//   const copyShareLink = () => {
//     const link = `${window.location.origin}${window.location.pathname}?p2p=${myId}`;
//     navigator.clipboard.writeText(link).then(() => { setCopyFeedback(true); speak("Ready to share"); setTimeout(() => setCopyFeedback(false), 2000); });
//   };

//   const cleanupWebRTC = () => { if (pc.current) pc.current.close(); dcPool.current = []; };

//   return (
//     <div className="h-screen w-full bg-[#020202] text-slate-200 font-sans selection:bg-indigo-500/30 flex flex-col relative text-[13px] overflow-hidden">
//       <div className="fixed inset-0 pointer-events-none z-0">
//         <div className={`absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-indigo-600/10 blur-[140px] rounded-full transition-opacity duration-1000 ${connectionStatus === 'connected' ? 'opacity-100' : 'opacity-30'}`} />
//       </div>

//       <nav className="relative z-50 flex items-center justify-between px-4 sm:px-6 h-16 shrink-0 border-b border-white/5 bg-black/60 backdrop-blur-3xl sticky top-0">
//         <div className="flex items-center gap-3 sm:gap-6 overflow-hidden">
//           <div className="flex items-center gap-2 sm:gap-3 cursor-pointer shrink-0" onClick={() => setActiveTab('home')}>
//             <BrandLogo />
//             <span className="text-sm sm:text-lg font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 uppercase leading-none truncate">SwiftShare Pro</span>
//           </div>
//           <div className="hidden lg:flex items-center gap-4">
//             {['home', 'about', 'privacy', 'terms'].map(tab => (
//               <button key={tab} onClick={() => setActiveTab(tab)} className={`font-black uppercase text-[10px] tracking-widest transition-colors ${activeTab === tab ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}>{tab}</button>
//             ))}
//           </div>
//         </div>
//         <div className="flex items-center gap-2 sm:gap-3">
//            <button onClick={() => setShowHistory(true)} className="p-2 sm:p-2.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-slate-400 relative">
//              <History className="w-5 h-5" />
//              {transferHistory.some(t => t.status === 'sending' || t.status === 'receiving') && <span className="absolute top-0 right-0 w-2 h-2 bg-indigo-500 rounded-full animate-ping" />}
//            </button>
//            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden p-2 rounded-full bg-white/5 border border-white/10 text-slate-400"><Menu className="w-5 h-5" /></button>
//         </div>
//         {mobileMenuOpen && (
//           <div className="absolute top-16 left-0 right-0 bg-black border-b border-white/10 p-4 flex flex-col gap-3 lg:hidden animate-in slide-in-from-top-2 z-[60] shadow-2xl">
//              {['home', 'about', 'privacy', 'terms'].map(tab => (
//               <button key={tab} onClick={() => {setActiveTab(tab); setMobileMenuOpen(false);}} className={`font-black uppercase text-xs tracking-widest text-left p-3 rounded-xl ${activeTab === tab ? 'bg-indigo-500/20 text-indigo-400' : 'text-slate-500'}`}>{tab}</button>
//             ))}
//           </div>
//         )}
//       </nav>

//       <main className="relative z-10 flex-1 flex flex-col items-center max-w-5xl mx-auto w-full px-4 pt-4 min-h-0 overflow-hidden">
//         {activeTab === 'home' ? (
//           <div className="w-full flex-1 flex flex-col min-h-0">
//             <div className="flex flex-col items-center mb-6 shrink-0">
//               <div className="relative mb-4">
//                 <div className={`absolute inset-0 bg-indigo-500/40 rounded-full blur-2xl transition-all duration-1000 ${connectionStatus === 'connected' ? 'scale-125 opacity-40' : 'scale-100 opacity-10'}`} />
//                 <div className="relative w-16 h-16 bg-white/[0.02] border border-white/10 rounded-full flex items-center justify-center backdrop-blur-md shadow-xl">
//                    {connectionStatus === 'connected' ? <ShieldCheck className="w-8 h-8 text-green-400" /> : <Radio className={`w-5 h-5 ${connectionStatus === 'pairing' ? 'text-indigo-400 animate-pulse' : 'text-slate-700'}`} />}
//                 </div>
//               </div>
//               <div className="flex flex-col items-center gap-1 text-center">
//                   <h2 className="text-lg sm:text-xl font-black uppercase text-white leading-tight">{displayName}</h2>
//                   <button onClick={copyShareLink} className={`mt-3 px-4 py-2 rounded-full border transition-all flex items-center gap-2 font-black uppercase text-[9px] tracking-widest ${copyFeedback ? 'bg-green-500/20 border-green-500/40 text-green-400' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}`}>
//                     {copyFeedback ? <Check size={12} /> : <LinkIcon size={12} />}
//                     {copyFeedback ? 'Link Copied' : 'Share Direct Link'}
//                   </button>
//               </div>
//             </div>

//             <div className="flex-1 min-h-0 flex flex-col mb-4 overflow-hidden">
//                 {connectionStatus !== 'connected' ? (
//                   <div className="flex-1 flex flex-col min-h-0">
//                     <div className="flex-1 overflow-y-auto custom-scrollbar grid grid-cols-1 sm:grid-cols-2 gap-3 pb-4">
//                       {Object.values(nearbyDevices).map(dev => (
//                         <button key={dev.id} disabled={connectionStatus === 'pairing'} onClick={() => connectToDevice(dev.id)} className="bg-white/[0.03] border border-white/10 p-4 rounded-2xl flex items-center justify-between hover:bg-white/5 transition-all">
//                           <div className="flex items-center gap-3 truncate">
//                             <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-indigo-400 shrink-0">{dev.type === 'mobile' ? <Smartphone size={16} /> : <Monitor size={16} />}</div>
//                             <div className="text-left font-black text-xs uppercase text-slate-100 truncate">{dev.name}</div>
//                           </div>
//                           <ArrowUpRight className="w-3 h-3 text-indigo-400" />
//                         </button>
//                       ))}
//                       {Object.keys(nearbyDevices).length === 0 && (
//                         <div className="col-span-full py-12 flex flex-col items-center opacity-10 animate-pulse">
//                             <Loader2 className="w-6 h-6 animate-spin mb-4" />
//                             <p className="text-[9px] uppercase font-black tracking-widest">Scanning local matrix...</p>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 ) : (
//                   <div className="flex-1 flex flex-col bg-white/[0.02] border border-white/5 rounded-[2rem] p-4 relative overflow-hidden">
//                      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pr-1">
//                         {files.length === 0 ? (
//                             <div className="h-full flex flex-col items-center justify-center opacity-10 py-12 text-center">
//                                 <Plus size={32} className="mb-2" />
//                                 <p className="text-[9px] uppercase font-black">Drop objects to sync</p>
//                             </div>
//                         ) : (
//                             files.map(f => (
//                                 <div key={f.id} className="bg-white/[0.03] p-3 rounded-xl flex justify-between items-center text-xs font-black border border-white/5">
//                                     <div className="flex items-center gap-3 truncate">
//                                         <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center">{getFileIcon(f.name)}</div>
//                                         <div className="text-left">
//                                             <p className="text-slate-200 uppercase truncate max-w-[120px]">{f.name}</p>
//                                             <p className="text-[7px] text-slate-500 font-mono uppercase">{formatSize(f.size)}</p>
//                                         </div>
//                                     </div>
//                                     <button onClick={() => setFiles(prev => prev.filter(file => file.id !== f.id))} className="text-red-500/40 p-1.5 hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
//                                 </div>
//                             ))
//                         )}
//                      </div>
//                   </div>
//                 )}
//             </div>

//             <div className="shrink-0 flex flex-col gap-3 mt-auto pb-4">
//                 <div className="relative group overflow-hidden rounded-2xl">
//                     <input type="file" multiple className="absolute inset-0 opacity-0 cursor-pointer z-20" onChange={(e) => setFiles(prev => [...prev, ...Array.from(e.target.files).map(f => ({ id: Math.random() + Date.now(), name: f.name, size: f.size, fileObj: f }))])} />
//                     <div className="p-4 bg-white/[0.03] border border-white/10 rounded-2xl flex items-center justify-center gap-3">
//                         <Plus className="w-4 h-4 text-indigo-400" />
//                         <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Select Objects</span>
//                     </div>
//                 </div>
//                 <button onClick={startTransfer} disabled={files.length === 0 || activeChannelsCount === 0} className={`w-full py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-4 transition-all shadow-2xl ${files.length > 0 && activeChannelsCount > 0 ? 'bg-indigo-600 text-white' : 'bg-white/5 text-slate-700'}`}>
//                     <Rocket size={20} /> <span>NITRO PUSH</span>
//                 </button>
//             </div>
//           </div>
//         ) : (
//           <div className="flex-1 w-full max-w-4xl bg-white/[0.02] border border-white/5 rounded-[2rem] p-6 sm:p-10 mb-4 flex flex-col min-h-0 overflow-hidden animate-in fade-in zoom-in-95">
//             <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 text-slate-400 text-xs sm:text-sm space-y-8 leading-relaxed">
//                {activeTab === 'about' && (
//                  <>
//                    <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-3xl p-6 sm:p-8">
//                       <h3 className="text-white font-black uppercase text-xs tracking-[0.2em] mb-4 flex items-center gap-2"><Edit2 size={14} className="text-indigo-400" /> Contact Support & Developer</h3>
//                       <div className="space-y-4">
//                         <a href="mailto:rk271892@gmail.com" className="flex items-center gap-4 group bg-white/[0.03] p-4 rounded-2xl border border-white/5 hover:bg-white/5 transition-all">
//                           <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform"><Mail size={18} /></div>
//                           <div>
//                             <p className="text-[8px] font-black uppercase text-slate-500 tracking-widest">Direct Email</p>
//                             <p className="text-xs sm:text-sm font-bold text-slate-200 group-hover:text-indigo-400 transition-colors">rk271892@gmail.com</p>
//                           </div>
//                         </a>
//                         <a href="https://www.linkedin.com/in/rahul-kumar-197225147" target="_blank" rel="noreferrer" className="flex items-center gap-4 group bg-white/[0.03] p-4 rounded-2xl border border-white/5 hover:bg-white/5 transition-all">
//                           <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform"><Linkedin size={18} /></div>
//                           <div>
//                             <p className="text-[8px] font-black uppercase text-slate-500 tracking-widest">LinkedIn Profile</p>
//                             <p className="text-xs sm:text-sm font-bold text-slate-200 group-hover:text-indigo-400 transition-colors">linkedin.com/in/rahul-kumar</p>
//                           </div>
//                         </a>
//                       </div>
//                    </div>
//                    <p>SwiftShare Pro utilizes direct Nitro SCTP streams to achieve high-bandwidth P2P transfers. By using parallel unreliable data channels alongside a reliable control channel, we eliminate head-of-line blocking for maximum efficiency.</p>
//                  </>
//                )}
//             </div>
//             <button onClick={() => setActiveTab('home')} className="mt-8 py-3 px-6 bg-white/5 border border-white/10 rounded-xl font-black uppercase text-[9px] text-slate-500 w-fit hover:text-white transition-all">Back to Core</button>
//           </div>
//         )}
//       </main>

//       <div className={`fixed inset-y-0 right-0 w-full sm:w-[450px] z-[300] transition-transform duration-500 transform ease-in-out ${showHistory ? 'translate-x-0' : 'translate-x-full'}`}>
//         <div className="h-full bg-[#050505] border-l border-white/10 p-6 sm:p-10 flex flex-col shadow-2xl backdrop-blur-3xl overflow-hidden">
//           <div className="flex items-center justify-between mb-8 shrink-0">
//             <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tighter text-white">Archives</h3>
//             <button onClick={() => setShowHistory(false)} className="p-2 hover:bg-white/10 rounded-full transition-all text-slate-400"><X size={24} /></button>
//           </div>
//           <div className="space-y-4 overflow-y-auto custom-scrollbar flex-1 pr-2">
//             {transferHistory.map(item => (
//               <div key={item.id} className="p-5 bg-white/[0.03] border border-white/5 rounded-2xl flex flex-col gap-4">
//                 <div className="flex items-start gap-4">
//                     <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${item.status === 'received' || item.status === 'sent' ? 'text-green-500 bg-green-500/10' : item.status === 'paused' ? 'text-yellow-500 bg-yellow-500/10' : 'text-indigo-400 bg-indigo-500/10'}`}>
//                         {item.status === 'received' || item.status === 'sent' ? <Check size={20} /> : item.status === 'paused' ? <Pause size={20} /> : <Loader2 className="animate-spin" size={20} />}
//                     </div>
//                     <div className="min-w-0 flex-1">
//                         <p className="text-xs font-black truncate text-slate-100 uppercase tracking-tight">{item.name}</p>
//                         <p className="text-[8px] text-slate-500 font-bold uppercase mt-1 tracking-widest">{item.status} • {formatSize(item.size)}</p>
//                     </div>
//                 </div>
//                 {(item.status === 'sending' || item.status === 'receiving' || item.status === 'paused') && (
//                     <div className="w-full space-y-4">
//                         <div className="grid grid-cols-2 gap-2">
//                             <div className="bg-white/5 p-2 rounded-lg border border-white/5">
//                                 <p className="text-[7px] font-black text-slate-600 uppercase mb-0.5">Throughput</p>
//                                 <p className="text-[10px] font-black text-white truncate">{formatSpeed(item.speed)}</p>
//                             </div>
//                             <div className="bg-white/5 p-2 rounded-lg border border-white/5">
//                                 <p className="text-[7px] font-black text-slate-600 uppercase mb-0.5">ETA</p>
//                                 <p className="text-[10px] font-black text-white truncate">{formatTime(item.timeLeft)}</p>
//                             </div>
//                         </div>
//                         <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
//                            <div className={`h-full transition-all duration-300 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500`} style={{ width: `${item.progress}%` }} />
//                         </div>
//                         <div className="flex gap-2">
//                             <button onClick={() => handleAction(item.status === 'paused' ? 'resume' : 'pause', item.id)} className="flex-1 py-2 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-xl text-[9px] font-black uppercase flex items-center justify-center gap-2 hover:bg-indigo-500/20 transition-all">
//                                 {item.status === 'paused' ? <><Play size={14} /> Resume</> : <><Pause size={14} /> Pause</>}
//                             </button>
//                             <button onClick={() => handleAction('cancel', item.id)} className="px-4 py-2 bg-red-500/10 text-red-500 border border-red-500/30 rounded-xl text-[9px] font-black uppercase flex items-center justify-center gap-2 hover:bg-red-500/20 transition-all">
//                                 <X size={14} /> Cancel
//                             </button>
//                         </div>
//                     </div>
//                 )}
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>

//       <style dangerouslySetInnerHTML={{ __html: `.custom-scrollbar::-webkit-scrollbar { width: 3px; } .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); border-radius: 20px; }`}} />
//     </div>
//   );
// };

// export default App;








import React, { useState, useEffect, useRef } from 'react';
import { 
  Share2, Plus, Download, Monitor, 
  Loader2, History, FileText, 
  Copy, Smartphone, ArrowUpRight, X, Radio, Search, AlertCircle,
  Zap, ShieldCheck, Globe, RefreshCw, Activity, Network, Check,
  Timer, Gauge, ArrowDown, ArrowUp, ZapIcon, Ban, Pause, Play,
  Trash2, FileImage, FileVideo, FileMusic, FileCode, File as FileIcon,
  Edit2, User, Laptop, Tablet, Zap as FastIcon, Wifi, ShieldAlert,
  Server, RefreshCcw, Link2Off, Rocket, Activity as PulseIcon,
  SignalHigh, Terminal, Activity as DiagnosticIcon, ShieldX,
  Gauge as SpeedIcon, Cpu, Link as LinkIcon, Info, Shield, Scale, Menu,
  Mail, Linkedin
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  addDoc,
  onSnapshot, 
  deleteDoc, 
  serverTimestamp
} from 'firebase/firestore';

/**
 * SWIFTSHARE PRO - NITRO ENGINE V14.1 (PRO-AUDIO EDITION)
 * 🛡️ Security: Static Environment Mapping (Vercel/Vite Optimized).
 * 🚀 Nitro V14.1: Professional Audio Feedback ("Connected", "Done").
 * 🚀 Flow Control: Control Pipe signaling for Receiver-side interruption.
 * 🚀 Diagnostics: Persistent SCTP Buffer Heartbeat + Queue Telemetry.
 * 🚀 Reliability: 64KB Chunks + Unordered Reliable Parallel Reconstruction.
 */

// --- GLOBAL CONSTANTS & UTILITIES (Hoisted for absolute availability) ---

const IS_MOBILE = /Android|iPhone|iPad/i.test(navigator.userAgent);
const NITRO_CHANNELS_COUNT = 2; 
const OPTIMAL_CHUNK_SIZE = 65536; // 64KB Aligned
const CHANNEL_BUFFER_LIMIT = 15728640; // 15MB Ceiling
const BURST_SIZE = 32; // 1MB Bursts
const BUFFER_LOW_THRESHOLD = 5242880; // 5MB Wake-up
const UI_UPDATE_INTERVAL = 1000; // ms

const detectDeviceModel = () => {
  const ua = navigator.userAgent;
  if (/iPad|Android/i.test(ua) && /tablet/i.test(ua)) return 'Tablet';
  if (/iPhone/i.test(ua)) return 'iPhone';
  if (/Android/i.test(ua)) return 'Android Device';
  if (/Macintosh/i.test(ua)) return 'Mac';
  if (/Windows/i.test(ua)) return 'Windows PC';
  return 'Personal Device';
};

const speak = (text) => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.1; // Slightly faster for professional feel
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  }
};

const formatTime = (seconds) => {
  if (!seconds || isNaN(seconds) || seconds === Infinity) return "Calculating...";
  if (seconds <= 0) return "Finishing...";
  if (seconds < 60) return `${Math.ceil(seconds)}s`;
  const mins = Math.floor(seconds / 60);
  const secs = Math.ceil(seconds % 60);
  return `${mins}m ${secs}s`;
};

const formatSpeed = (bytesPerSec) => {
  if (!bytesPerSec || bytesPerSec <= 0) return "0 B/s";
  const k = 1024;
  const sizes = ['B/s', 'KB/s', 'MB/s', 'GB/s'];
  const i = Math.floor(Math.log(bytesPerSec) / Math.log(k));
  const val = parseFloat((bytesPerSec / Math.pow(k, Math.max(0, i))).toFixed(1));
  return `${val} ${sizes[Math.max(0, i)] || 'B/s'}`;
};

const formatSize = (bytes) => {
  if (!bytes) return '0 B';
  const k = 1024, i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${['B', 'KB', 'MB', 'GB'][i]}`;
};

const getFileIcon = (filename) => {
  if (!filename) return <FileIcon className="w-5 h-5 text-slate-400" />;
  const ext = String(filename).split('.').pop().toLowerCase();
  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext)) return <FileImage className="w-5 h-5 text-pink-400" />;
  if (['mp4', 'mov', 'avi', 'webm'].includes(ext)) return <FileVideo className="w-5 h-5 text-amber-400" />;
  if (['js', 'jsx', 'ts', 'tsx', 'html', 'css', 'py', 'json'].includes(ext)) return <FileCode className="w-5 h-5 text-green-400" />;
  return <FileIcon className="w-5 h-5 text-indigo-400" />;
};

const BrandLogo = () => (
  <svg width="40" height="40" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="100" height="100" rx="24" fill="url(#paint0_linear)" />
    <path d="M30 70L50 30L70 70" stroke="white" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="50" cy="35" r="8" fill="white" />
    <defs>
      <linearGradient id="paint0_linear" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
        <stop stopColor="#6366F1" />
        <stop offset="1" stopColor="#A855F7" />
      </linearGradient>
    </defs>
  </svg>
);

// --- STATIC ENVIRONMENT CONFIGURATION ---
const getEnv = (key) => {
  try {
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      return process.env[key];
    }
  } catch (e) {}
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env) {
      if (key === 'REACT_APP_FIREBASE_API_KEY') return import.meta.env.VITE_FIREBASE_API_KEY;
      if (key === 'REACT_APP_FIREBASE_AUTH_DOMAIN') return import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;
      if (key === 'REACT_APP_FIREBASE_PROJECT_ID') return import.meta.env.VITE_FIREBASE_PROJECT_ID;
      if (key === 'REACT_APP_FIREBASE_STORAGE_BUCKET') return import.meta.env.VITE_FIREBASE_STORAGE_BUCKET;
      if (key === 'REACT_APP_FIREBASE_MESSAGING_SENDER_ID') return import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID;
      if (key === 'REACT_APP_FIREBASE_APP_ID') return import.meta.env.VITE_FIREBASE_APP_ID;
      if (key === 'REACT_APP_TWILIO_SID') return import.meta.env.VITE_TWILIO_SID;
      if (key === 'REACT_APP_TWILIO_AUTH_TOKEN') return import.meta.env.VITE_TWILIO_AUTH_TOKEN;
      if (key === 'REACT_APP_ID') return import.meta.env.VITE_APP_ID;
    }
  } catch (e) {}
  return null;
};

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const finalFirebaseConfig = (typeof __firebase_config !== 'undefined') 
  ? JSON.parse(__firebase_config) 
  : firebaseConfig;

const app = initializeApp(finalFirebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = getEnv('REACT_APP_ID') || (typeof __app_id !== 'undefined' ? String(__app_id).replace(/[/.]/g, '_') : 'swiftshare_pro_live');

const App = () => {
  const [activeTab, setActiveTab] = useState('home'); 
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [myId, setMyId] = useState(""); 
  const [displayName] = useState(localStorage.getItem('ss_name') || detectDeviceModel());
  const [nearbyDevices, setNearbyDevices] = useState({});
  const [connectionStatus, setConnectionStatus] = useState('idle'); 
  const [activeChannelsCount, setActiveChannelsCount] = useState(0); 
  const [files, setFiles] = useState([]);
  const [transferHistory, setTransferHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [iceServers, setIceServers] = useState([{ urls: "stun:stun.l.google.com:19302" }]);

  const pc = useRef(null);
  const targetPeerId = useRef(null); 
  const dcPool = useRef([]); 
  const sendQueue = useRef([]); 
  const isWorkerBusy = useRef(false);
  const remoteCandidatesQueue = useRef([]);
  const incomingFileInfo = useRef(null);
  const receivedChunks = useRef(new Map()); 
  const currentReceivedBytes = useRef(0);
  const transferStartTime = useRef(null);
  const lastUiUpdate = useRef(0);
  const cancelledTransfers = useRef(new Set());
  const pausedTransfers = useRef(new Set());

  // Initialization Hook: Persistent Logging & Turn Setup
  useEffect(() => {
    console.log("[Identity] Professional Diagnostic Console active.");
    const initAuth = async () => { 
      try { 
        await signInAnonymously(auth); 
        console.log("[Identity] Anonymous authentication successful.");
        const fetchIce = async () => {
          const sid = getEnv('REACT_APP_TWILIO_SID');
          const token = getEnv('REACT_APP_TWILIO_AUTH_TOKEN');
          if (!sid || !token) return;
          try {
            const authHeader = btoa(`${sid}:${token}`);
            const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Tokens.json`, {
              method: 'POST',
              headers: { 'Authorization': `Basic ${authHeader}` }
            });
            if (response.ok) {
              const data = await response.json();
              setIceServers(data.ice_servers);
              console.log("[Identity] TURN Relay servers loaded.");
            }
          } catch (err) { console.error("[Identity] ICE Server Fetch Failed.", err); }
        };
        fetchIce();
      } catch (e) { console.error("[Identity] App Init Error.", e); } 
    };
    initAuth();
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      if (u) {
        setUser(u);
        setMyId(u.uid.replace(/[^A-Za-z0-9]/g, '').slice(0, 8));
      }
    });
    return () => unsubAuth();
  }, []);

  // --- CORE SIGNALING ---
  const sendSignal = async (to, sig) => {
    try {
      const box = collection(db, 'artifacts', appId, 'public', 'data', `signals_${to}`);
      await addDoc(box, { from: myId, signal: JSON.stringify(sig), timestamp: serverTimestamp() });
      console.log(`[Signaling] Dispatching ${sig.type || 'ICE'} to ${to}`);
    } catch (e) { console.error("[Signaling] Dispatch error:", e); }
  };

  const setupChannel = (channel, opts = {}) => {
    channel.binaryType = 'arraybuffer';
    channel.bufferedAmountLowThreshold = BUFFER_LOW_THRESHOLD;
    channel.isControl = !!opts.isControl;

    channel.onopen = () => {
      console.log(`[Handshake] Pipe opened: ${channel.label}`);
      if (!dcPool.current.find(c => c.label === channel.label)) dcPool.current.push(channel);
      setActiveChannelsCount(dcPool.current.length);
      if (dcPool.current.length === 1) speak("Connected"); // Updated for professional sound
    };

    channel.onmessage = (e) => {
      if (typeof e.data === 'string') {
        try {
          const msg = JSON.parse(e.data);
          
          // NITRO V14: Professional Remote Commands
          if (msg.cmd) {
            console.log(`[Handshake] Remote Command: ${msg.cmd} for ID: ${msg.id}`);
            if (msg.cmd === 'pause') {
                pausedTransfers.current.add(msg.id);
                setTransferHistory(prev => prev.map(t => t.id === msg.id ? { ...t, status: 'paused' } : t));
            } else if (msg.cmd === 'resume') {
                pausedTransfers.current.delete(msg.id);
                setTransferHistory(prev => prev.map(t => t.id === msg.id ? { ...t, status: t.progress >= 100 ? 'sent' : (incomingFileInfo.current?.id === t.id ? 'receiving' : 'sending') } : t));
            } else if (msg.cmd === 'cancel') {
                cancelledTransfers.current.add(msg.id);
                setTransferHistory(prev => prev.map(t => t.id === msg.id ? { ...t, status: 'cancelled' } : t));
            }
            return;
          }

          if (msg.type === 'start') {
            console.log(`[Engine] Incoming: ${msg.name} (${formatSize(msg.size)})`);
            speak("Receiving nitro sync");
            setShowHistory(true);
            incomingFileInfo.current = msg;
            receivedChunks.current.clear();
            currentReceivedBytes.current = 0;
            transferStartTime.current = Date.now();
            setTransferHistory(prev => [{ id: msg.id, name: msg.name, size: msg.size, status: 'receiving', progress: 0, speed: 0 }, ...prev]);
          }
          if (msg.type === 'complete') {
            console.log("[Engine] Sync successful. Finalizing...");
            const sorted = Array.from(receivedChunks.current.keys()).sort((a,b) => a-b).map(k => receivedChunks.current.get(k));
            const url = URL.createObjectURL(new Blob(sorted));
            const a = document.createElement('a'); a.href = url; a.download = incomingFileInfo.current.name; a.click();
            speak("Done"); // Updated for professional sound
            setTransferHistory(prev => prev.map(t => t.id === incomingFileInfo.current.id ? { ...t, status: 'received', progress: 100 } : t));
            receivedChunks.current.clear();
            incomingFileInfo.current = null;
          }
        } catch (err) { console.error("[Engine] Metadata Error", err); }
      } else {
        const meta = incomingFileInfo.current;
        if (!meta) return;
        const view = new DataView(e.data);
        const index = view.getUint32(0, true);
        const data = e.data.slice(4);
        receivedChunks.current.set(index, data);
        currentReceivedBytes.current += data.byteLength;

        const now = Date.now();
        if (now - lastUiUpdate.current > UI_UPDATE_INTERVAL) {
          const speed = currentReceivedBytes.current / ((now - transferStartTime.current)/1000);
          const progress = Math.min(99, Math.round((currentReceivedBytes.current / meta.size) * 100));
          setTransferHistory(prev => prev.map(t => t.id === meta.id ? { ...t, progress, speed, timeLeft: (meta.size - currentReceivedBytes.current)/speed } : t));
          lastUiUpdate.current = now;
        }
      }
    };

    channel.onclose = () => {
      console.warn(`[Handshake] Pipe disconnected: ${channel.label}`);
      dcPool.current = dcPool.current.filter(c => c !== channel);
      setActiveChannelsCount(dcPool.current.length);
    };
  };

  const createPeerConnection = (targetId) => {
    console.log(`[Matrix] Generating P2P matrix for: ${targetId}`);
    if (pc.current) pc.current.close();
    dcPool.current = [];
    const peer = new RTCPeerConnection({ 
        iceServers: iceServers,
        bundlePolicy: 'max-bundle',
        iceCandidatePoolSize: 10
    });

    peer.oniceconnectionstatechange = () => {
      console.log(`[Matrix] Connection State: ${peer.iceConnectionState}`);
      if (peer.iceConnectionState === 'connected') {
          setConnectionStatus('connected');
          speak("Connected"); // Robust sound trigger
      }
      if (peer.iceConnectionState === 'failed' || peer.iceConnectionState === 'closed') setConnectionStatus('idle');
    };

    peer.ondatachannel = (e) => {
        console.log(`[Matrix] Incoming remote pipe: ${e.channel.label}`);
        setupChannel(e.channel, { isControl: e.channel.label === 'control' });
    };

    peer.onicecandidate = ({ candidate }) => { if (candidate) sendSignal(targetId, { candidate }); };

    pc.current = peer;
    return peer;
  };

  const connectToDevice = async (id) => {
    if (connectionStatus !== 'idle') return;
    console.log(`[Nitro] Pairing node: ${id}`);
    setConnectionStatus('pairing');
    const peer = createPeerConnection(id);
    
    const ctrl = peer.createDataChannel('control', { ordered: true });
    setupChannel(ctrl, { isControl: true });
    const data = peer.createDataChannel('nitro-pipe-data', { ordered: false });
    setupChannel(data, { isControl: false });

    const offer = await peer.createOffer();
    await peer.setLocalDescription(offer);
    sendSignal(id, peer.localDescription);
  };

  // Matrix Discovery logic
  useEffect(() => {
    if (!user || !myId) return;
    const lobbyRef = doc(db, 'artifacts', appId, 'public', 'data', 'lobby', myId);
    
    const setLobbyDoc = () => setDoc(lobbyRef, { 
      name: displayName, id: myId, lastSeen: serverTimestamp(), type: IS_MOBILE ? 'mobile' : 'desktop' 
    }, { merge: true }).catch(() => {});

    setLobbyDoc();
    const heartbeat = setInterval(setLobbyDoc, 15000);

    const unsubLobby = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'lobby'), (snap) => {
      const devs = {};
      const now = Date.now();
      snap.forEach(d => {
        const data = d.data();
        if (data.id !== myId && data.lastSeen?.toMillis() > now - 45000) devs[data.id] = data;
      });
      setNearbyDevices(devs);
    });

    const unsubSignals = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', `signals_${myId}`), async (snap) => {
      for (const change of snap.docChanges()) {
        if (change.type === "added") {
          const data = change.doc.data();
          const signal = JSON.parse(data.signal);
          deleteDoc(change.doc.ref).catch(() => {});
          try {
            console.log(`[Inbox] Signal from ${data.from}: ${signal.type || 'ICE'}`);
            if (signal.type === 'offer') {
                if (!pc.current) createPeerConnection(data.from);
                await pc.current.setRemoteDescription(new RTCSessionDescription(signal));
                const answer = await pc.current.createAnswer();
                await pc.current.setLocalDescription(answer);
                sendSignal(data.from, pc.current.localDescription);
                remoteCandidatesQueue.current.forEach(c => pc.current.addIceCandidate(new RTCIceCandidate(c)).catch(() => {}));
                remoteCandidatesQueue.current = [];
            } else if (signal.type === 'answer' && pc.current) {
                await pc.current.setRemoteDescription(new RTCSessionDescription(signal));
                remoteCandidatesQueue.current.forEach(c => pc.current.addIceCandidate(new RTCIceCandidate(c)).catch(() => {}));
                remoteCandidatesQueue.current = [];
            } else if (signal.candidate && pc.current) {
                if (pc.current.remoteDescription) pc.current.addIceCandidate(new RTCIceCandidate(signal.candidate)).catch(() => {});
                else remoteCandidatesQueue.current.push(signal.candidate);
            }
          } catch (e) { console.error("[Inbox] Matrix Error", e); }
        }
      }
    });

    return () => { clearInterval(heartbeat); unsubLobby(); unsubSignals(); cleanupWebRTC(); };
  }, [user, myId, displayName]);

  // --- NITRO V14.0 PRO-CONTROL DISPATCHER ---

  const dispatchQueue = async (channel) => {
    if (isWorkerBusy.current) return;
    isWorkerBusy.current = true;

    while (sendQueue.current.length > 0) {
      // Pause worker if transfer is paused
      const activeId = incomingFileInfo.current?.id || transferHistory[0]?.id;
      if (pausedTransfers.current.has(activeId)) {
          isWorkerBusy.current = false;
          return;
      }

      if (channel.bufferedAmount > CHANNEL_BUFFER_LIMIT) {
        await new Promise((res) => {
          const onLow = () => {
            channel.removeEventListener('bufferedamountlow', onLow);
            res();
          };
          channel.addEventListener('bufferedamountlow', onLow);
          setTimeout(res, 500); 
        });
      }

      for (let i = 0; i < BURST_SIZE; i++) {
          const chunk = sendQueue.current.shift();
          if (!chunk) break;
          try {
              channel.send(chunk);
          } catch (e) {
              sendQueue.current.unshift(chunk);
              break;
          }
      }
      await new Promise(r => setTimeout(r, 0));
    }

    isWorkerBusy.current = false;
  };

  const startTransfer = async () => {
    const controlChannel = dcPool.current.find(c => c && c.label === 'control' && c.readyState === 'open');
    const dataChannel = dcPool.current.find(c => c && c.label === 'nitro-pipe-data' && c.readyState === 'open');
    
    if (!controlChannel || !dataChannel) { speak("Link warming..."); return; }

    speak("Igniting nitro sync");
    setShowHistory(true);

    const diagnosticTimer = setInterval(() => {
        console.group(`[Nitro V14.1 Diagnostic] @ ${new Date().toLocaleTimeString()}`);
        console.log(`L1 (Network): Buffer: ${formatSize(dataChannel.bufferedAmount)} / 15MB`);
        console.log(`L2 (Engine): Queue Size: ${sendQueue.current.length} chunks`);
        console.groupEnd();
    }, 1000);

    for (const file of files) {
      const transferId = Date.now().toString();
      const transferStart = Date.now();
      
      controlChannel.send(JSON.stringify({ type: 'start', id: transferId, name: file.name, size: file.size }));
      setTransferHistory(prev => [{ id: transferId, name: file.name, size: file.size, status: 'sending', progress: 0, speed: 0 }, ...prev]);
      
      let offset = 0; let chunkIdx = 0;
      const fileData = file.fileObj;

      while (offset < file.size) {
        if (cancelledTransfers.current.has(transferId)) break;
        
        // Wait loop for pause state
        if (pausedTransfers.current.has(transferId)) { 
            await new Promise(r => setTimeout(r, 500)); 
            continue; 
        }

        const sliceEnd = Math.min(offset + OPTIMAL_CHUNK_SIZE, file.size);
        const slice = await fileData.slice(offset, sliceEnd).arrayBuffer();
        
        const packet = new Uint8Array(4 + slice.byteLength);
        new DataView(packet.buffer).setUint32(0, chunkIdx, true);
        packet.set(new Uint8Array(slice), 4);
        
        sendQueue.current.push(packet.buffer);
        dispatchQueue(dataChannel);

        offset += (sliceEnd - offset);
        chunkIdx++;

        const now = Date.now();
        if (now - lastUiUpdate.current > UI_UPDATE_INTERVAL) {
          const speed = offset / ((now - transferStart)/1000);
          const progress = Math.min(100, Math.round((offset/file.size)*100));
          setTransferHistory(prev => prev.map(t => t.id === transferId ? { ...t, progress, speed, timeLeft: (file.size - offset)/speed } : t));
          lastUiUpdate.current = now;
        }

        if (sendQueue.current.length * OPTIMAL_CHUNK_SIZE > 10485760) {
            await new Promise(r => setTimeout(r, 10));
        }
      }

      while (sendQueue.current.length > 0 || dataChannel.bufferedAmount > 0) {
        await new Promise(r => setTimeout(r, 200));
      }

      if (!cancelledTransfers.current.has(transferId)) {
        controlChannel.send(JSON.stringify({ type: 'complete', id: transferId }));
        speak("Done"); // Updated for professional sound on sender side
        setTransferHistory(prev => prev.map(t => t.id === transferId ? { ...t, status: 'sent', progress: 100 } : t));
      }
    }
    
    clearInterval(diagnosticTimer);
    setFiles([]);
  };

  const handleAction = (type, id) => {
    const ctrl = dcPool.current.find(c => c && c.label === 'control');
    if (ctrl && ctrl.readyState === 'open') {
        ctrl.send(JSON.stringify({ cmd: type, id }));
        console.log(`[Handshake] Signaling ${type} for ID: ${id}`);
    }

    if (type === 'cancel') {
        cancelledTransfers.current.add(id);
        speak("Sync terminated");
    } else if (type === 'pause') {
        pausedTransfers.current.add(id);
        speak("Sync paused");
    } else if (type === 'resume') {
        pausedTransfers.current.delete(id);
        speak("Sync resuming");
        // Re-ignite worker if we're the sender
        const dataPipe = dcPool.current.find(c => c.label === 'nitro-pipe-data');
        if (dataPipe) dispatchQueue(dataPipe);
    }
    
    setTransferHistory(prev => prev.map(t => t.id === id ? { ...t, status: type === 'cancel' ? 'cancelled' : type === 'pause' ? 'paused' : (t.progress >= 100 ? 'sent' : (t.id === incomingFileInfo.current?.id ? 'receiving' : 'sending')) } : t));
  };

  const copyShareLink = () => {
    const link = `${window.location.origin}${window.location.pathname}?p2p=${myId}`;
    navigator.clipboard.writeText(link).then(() => { setCopyFeedback(true); speak("Ready to share"); setTimeout(() => setCopyFeedback(false), 2000); });
  };

  const cleanupWebRTC = () => { if (pc.current) pc.current.close(); dcPool.current = []; };

  return (
    <div className="h-screen w-full bg-[#020202] text-slate-200 font-sans selection:bg-indigo-500/30 flex flex-col relative text-[13px] overflow-hidden">
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className={`absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-indigo-600/10 blur-[140px] rounded-full transition-opacity duration-1000 ${connectionStatus === 'connected' ? 'opacity-100' : 'opacity-30'}`} />
      </div>

      <nav className="relative z-50 flex items-center justify-between px-4 sm:px-6 h-16 shrink-0 border-b border-white/5 bg-black/60 backdrop-blur-3xl sticky top-0">
        <div className="flex items-center gap-3 sm:gap-6 overflow-hidden">
          <div className="flex items-center gap-2 sm:gap-3 cursor-pointer shrink-0" onClick={() => setActiveTab('home')}>
            <BrandLogo />
            <span className="text-sm sm:text-lg font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 uppercase leading-none truncate">SwiftShare Pro</span>
          </div>
          <div className="hidden lg:flex items-center gap-4">
            {['home', 'about', 'privacy', 'terms'].map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)} className={`font-black uppercase text-[10px] tracking-widest transition-colors ${activeTab === tab ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}>{tab}</button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
           <button onClick={() => setShowHistory(true)} className="p-2 sm:p-2.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-slate-400 relative">
             <History className="w-5 h-5" />
             {transferHistory.some(t => t.status === 'sending' || t.status === 'receiving') && <span className="absolute top-0 right-0 w-2 h-2 bg-indigo-500 rounded-full animate-ping" />}
           </button>
           <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden p-2 rounded-full bg-white/5 border border-white/10 text-slate-400"><Menu className="w-5 h-5" /></button>
        </div>
        {mobileMenuOpen && (
          <div className="absolute top-16 left-0 right-0 bg-black border-b border-white/10 p-4 flex flex-col gap-3 lg:hidden animate-in slide-in-from-top-2 z-[60] shadow-2xl">
             {['home', 'about', 'privacy', 'terms'].map(tab => (
              <button key={tab} onClick={() => {setActiveTab(tab); setMobileMenuOpen(false);}} className={`font-black uppercase text-xs tracking-widest text-left p-3 rounded-xl ${activeTab === tab ? 'bg-indigo-500/20 text-indigo-400' : 'text-slate-500'}`}>{tab}</button>
            ))}
          </div>
        )}
      </nav>

      <main className="relative z-10 flex-1 flex flex-col items-center max-w-5xl mx-auto w-full px-4 pt-4 min-h-0 overflow-hidden">
        {activeTab === 'home' ? (
          <div className="w-full flex-1 flex flex-col min-h-0">
            <div className="flex flex-col items-center mb-6 shrink-0">
              <div className="relative mb-4">
                <div className={`absolute inset-0 bg-indigo-500/40 rounded-full blur-2xl transition-all duration-1000 ${connectionStatus === 'connected' ? 'scale-125 opacity-40' : 'scale-100 opacity-10'}`} />
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 bg-white/[0.02] border border-white/10 rounded-full flex items-center justify-center backdrop-blur-md shadow-xl">
                   {connectionStatus === 'connected' ? <ShieldCheck className="w-8 h-8 text-green-400" /> : <Radio className={`w-5 h-5 ${connectionStatus === 'pairing' ? 'text-indigo-400 animate-pulse' : 'text-slate-700'}`} />}
                </div>
              </div>
              <div className="flex flex-col items-center gap-1 text-center w-full">
                  <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white leading-tight">{displayName}</h2>
                  <p className="text-[8px] text-slate-500 font-bold uppercase tracking-[0.2em]">IDENTITY_TOKEN_{myId}</p>
                  <button onClick={copyShareLink} className={`mt-3 px-4 py-2 rounded-full border transition-all flex items-center gap-2 font-black uppercase text-[9px] tracking-widest ${copyFeedback ? 'bg-green-500/20 border-green-500/40 text-green-400' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}`}>
                    {copyFeedback ? <Check size={12} /> : <LinkIcon size={12} />}
                    {copyFeedback ? 'Link Copied' : 'Share Direct Connection'}
                  </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 flex flex-col mb-4 overflow-hidden">
                {connectionStatus !== 'connected' ? (
                  <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
                    <div className="flex items-center justify-between px-2 font-black text-slate-500 uppercase tracking-widest text-[8px] mb-3 shrink-0">
                      <div className="flex items-center gap-2"><Activity size={12} className="text-indigo-400" /> Discovery Network</div>
                      <span>{Object.keys(nearbyDevices).length} Peers Found</span>
                    </div>
                    <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 grid grid-cols-1 sm:grid-cols-2 gap-3 pb-4">
                      {Object.values(nearbyDevices).map(dev => (
                        <button key={dev.id} disabled={connectionStatus === 'pairing'} onClick={() => connectToDevice(dev.id)} className="group bg-white/[0.03] border border-white/10 p-4 rounded-2xl flex items-center justify-between hover:bg-white/5 transition-all">
                          <div className="flex items-center gap-3 truncate">
                            <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-indigo-400 shrink-0">
                                {dev.type === 'mobile' ? <Smartphone size={16} /> : <Monitor size={16} />}
                            </div>
                            <div className="text-left truncate">
                              <p className="font-black text-xs text-slate-100 uppercase truncate">{dev.name}</p>
                              <p className="text-[7px] text-slate-500 font-mono tracking-widest uppercase">ID_{dev.id}</p>
                            </div>
                          </div>
                          <ArrowUpRight className="w-3 h-3 text-indigo-400" />
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col bg-white/[0.02] border border-white/5 rounded-[2rem] p-4 sm:p-6 relative text-center overflow-hidden">
                     <div className="flex items-center justify-between px-2 mb-4 shrink-0">
                       <div className="flex items-center gap-2 text-slate-500 font-black uppercase tracking-widest text-[8px]">
                          <PulseIcon size={12} className="text-indigo-400" /> 
                          Nitro Sync Stream 
                          <span className="ml-2 bg-indigo-500/10 px-2 py-0.5 rounded-full text-indigo-400">Reliable Handshake Active</span>
                       </div>
                       {files.length > 0 && <button onClick={() => setFiles([])} className="text-[8px] font-black uppercase tracking-widest text-slate-500 hover:text-red-400 transition-colors"><Trash2 size={12} /></button>}
                     </div>
                     <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pr-1">
                        {files.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center opacity-10 py-12 text-center">
                                <Plus size={32} className="mb-2" />
                                <p className="text-[9px] uppercase font-black tracking-widest italic">Drop objects to sync</p>
                            </div>
                        ) : (
                            files.map(f => (
                                <div key={f.id} className="bg-white/[0.03] p-3 rounded-xl flex justify-between items-center text-xs font-black border border-white/5">
                                    <div className="flex items-center gap-3 truncate">
                                        <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center shrink-0">{getFileIcon(f.name)}</div>
                                        <div className="text-left truncate">
                                            <p className="text-slate-200 uppercase truncate max-w-[120px] sm:max-w-xs text-[11px] font-black">{f.name}</p>
                                            <p className="text-[7px] text-slate-500 font-mono uppercase">{formatSize(f.size)}</p>
                                        </div>
                                    </div>
                                    <button onClick={() => setFiles(prev => prev.filter(file => file.id !== f.id))} className="text-red-500/40 p-1.5 hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
                                </div>
                            ))
                        )}
                     </div>
                  </div>
                )}
            </div>

            <div className="shrink-0 flex flex-col gap-3 mt-auto pb-4">
                <div className="relative group overflow-hidden rounded-2xl">
                    <input type="file" multiple className="absolute inset-0 opacity-0 cursor-pointer z-20" onChange={(e) => setFiles(prev => [...prev, ...Array.from(e.target.files).map(f => ({ id: Math.random() + Date.now(), name: String(f.name), size: Number(f.size), fileObj: f }))])} />
                    <div className="p-4 bg-white/[0.03] border border-white/10 rounded-2xl flex items-center justify-center gap-3 hover:bg-white/[0.06] transition-all">
                        <Plus className="w-4 h-4 text-indigo-400" />
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Select Objects</span>
                    </div>
                </div>
                <button onClick={startTransfer} disabled={files.length === 0 || activeChannelsCount < 2} className={`w-full py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-4 transition-all shadow-2xl ${files.length > 0 && activeChannelsCount >= 2 ? 'bg-indigo-600 text-white' : 'bg-white/5 text-slate-700'}`}>
                    <Rocket size={20} /> <span>NITRO PUSH</span>
                </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 w-full max-w-4xl bg-white/[0.02] border border-white/5 rounded-[2rem] p-6 sm:p-10 mb-4 flex flex-col min-h-0 overflow-hidden animate-in fade-in zoom-in-95">
             <div className="flex items-center gap-3 mb-6 shrink-0">
               <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
                  {activeTab === 'about' && <Info size={20} />}
                  {activeTab === 'privacy' && <Shield size={20} />}
                  {activeTab === 'terms' && <Scale size={20} />}
               </div>
               <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tighter text-white font-mono">{activeTab}</h1>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 text-slate-400 text-xs sm:text-sm space-y-8 leading-relaxed">
               {activeTab === 'about' && (
                 <>
                   <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-3xl p-6 sm:p-8">
                      <h3 className="text-white font-black uppercase text-xs tracking-[0.2em] mb-4 flex items-center gap-2"><Edit2 size={14} className="text-indigo-400" /> Contact Support & Developer</h3>
                      <div className="space-y-4">
                        <a href="mailto:rk271892@gmail.com" className="flex items-center gap-4 group bg-white/[0.03] p-4 rounded-2xl border border-white/5 hover:bg-white/5 transition-all">
                          <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform"><Mail size={18} /></div>
                          <div>
                            <p className="text-[8px] font-black uppercase text-slate-500 tracking-widest">Direct Email</p>
                            <p className="text-xs sm:text-sm font-bold text-slate-200 group-hover:text-indigo-400 transition-colors uppercase font-mono">rk271892@gmail.com</p>
                          </div>
                        </a>
                        <a href="https://www.linkedin.com/in/rahul-kumar-197225147" target="_blank" rel="noreferrer" className="flex items-center gap-4 group bg-white/[0.03] p-4 rounded-2xl border border-white/5 hover:bg-white/5 transition-all">
                          <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform"><Linkedin size={18} /></div>
                          <div>
                            <p className="text-[8px] font-black uppercase text-slate-500 tracking-widest">LinkedIn Profile</p>
                            <p className="text-xs sm:text-sm font-bold text-slate-200 group-hover:text-indigo-400 transition-colors uppercase font-mono uppercase">rahul-kumar</p>
                          </div>
                        </a>
                      </div>
                   </div>
                 </>
               )}
            </div>
            <button onClick={() => setActiveTab('home')} className="mt-8 py-3 px-6 bg-white/5 border border-white/10 rounded-xl font-black uppercase text-[9px] text-slate-500 w-fit hover:text-white transition-all">Back to Core</button>
          </div>
        )}
      </main>

      <div className={`fixed inset-y-0 right-0 w-full sm:w-[450px] z-[300] transition-transform duration-500 transform ease-in-out ${showHistory ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="h-full bg-[#050505] border-l border-white/10 p-6 sm:p-10 flex flex-col shadow-2xl backdrop-blur-3xl overflow-hidden">
          <div className="flex items-center justify-between mb-8 shrink-0">
            <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tighter text-white font-mono">Archives</h3>
            <button onClick={() => setShowHistory(false)} className="p-2 hover:bg-white/10 rounded-full transition-all text-slate-400"><X size={24} /></button>
          </div>
          <div className="space-y-4 overflow-y-auto custom-scrollbar flex-1 pr-2">
            {transferHistory.map(item => (
              <div key={item.id} className="p-5 bg-white/[0.03] border border-white/5 rounded-2xl flex flex-col gap-4">
                <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${item.status === 'received' || item.status === 'sent' ? 'text-green-500 bg-green-500/10' : item.status === 'paused' ? 'text-yellow-500 bg-yellow-500/10' : 'text-indigo-400 bg-indigo-500/10'}`}>
                        {item.status === 'received' || item.status === 'sent' ? <Check size={20} /> : item.status === 'paused' ? <Pause size={20} /> : <Loader2 className="animate-spin" size={20} />}
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="text-xs font-black truncate text-slate-100 uppercase tracking-tight">{item.name}</p>
                        <p className="text-[8px] text-slate-500 font-bold uppercase mt-1 tracking-widest">{item.status} • {formatSize(item.size)}</p>
                    </div>
                </div>
                {(item.status === 'sending' || item.status === 'receiving' || item.status === 'paused') && (
                    <div className="w-full space-y-4">
                        <div className="grid grid-cols-2 gap-2">
                            <div className="bg-white/5 p-2 rounded-lg border border-white/5">
                                <p className="text-[7px] font-black text-slate-600 uppercase mb-0.5">Throughput</p>
                                <p className="text-[10px] font-black text-white truncate font-mono">{formatSpeed(item.speed)}</p>
                            </div>
                            <div className="bg-white/5 p-2 rounded-lg border border-white/5">
                                <p className="text-[7px] font-black text-slate-600 uppercase mb-0.5">ETA</p>
                                <p className="text-[10px] font-black text-white truncate font-mono">{formatTime(item.timeLeft)}</p>
                            </div>
                        </div>
                        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                           <div className={`h-full transition-all duration-300 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500`} style={{ width: `${item.progress}%` }} />
                        </div>
                        
                        {/* NITRO V14.1: Symmetric Play/Pause/Cancel Control Panel */}
                        <div className="flex gap-2">
                            <button onClick={() => handleAction(item.status === 'paused' ? 'resume' : 'pause', item.id)} className="flex-1 py-2.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-xl text-[9px] font-black uppercase flex items-center justify-center gap-2 hover:bg-indigo-500/20 transition-all">
                                {item.status === 'paused' ? <><Play size={14} /> Resume</> : <><Pause size={14} /> Pause</>}
                            </button>
                            <button onClick={() => handleAction('cancel', item.id)} className="px-4 py-2.5 bg-red-500/10 text-red-500 border border-red-500/30 rounded-xl text-[9px] font-black uppercase flex items-center justify-center gap-2 hover:bg-red-500/20 transition-all">
                                <X size={14} /> Cancel
                            </button>
                        </div>
                    </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `.custom-scrollbar::-webkit-scrollbar { width: 3px; } .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); border-radius: 20px; }`}} />
    </div>
  );
};

export default App;