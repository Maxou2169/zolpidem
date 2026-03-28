if (typeof global.window === "undefined") {
    (global as any).window = global;
  }
  if (typeof global.window.addEventListener === "undefined") {
    global.window.addEventListener = () => {};
    global.window.removeEventListener = () => {};
  }
  if (typeof global.window.removeEventListener === "undefined") {
    global.window.removeEventListener = () => {};
  }
  // WebRTC globals pour y-webrtc sur mobile
  if (typeof global.RTCPeerConnection === "undefined") {
    try {
      const { registerGlobals } = require("react-native-webrtc");
      registerGlobals();
  
      // Patch getStats — simple-peer passe un sélecteur non supporté par RN
      const Original = (global as any).RTCPeerConnection;
      (global as any).RTCPeerConnection = new Proxy(Original, {
        construct(target, args) {
          const pc = new target(...args);
          const originalGetStats = pc.getStats.bind(pc);
          pc.getStats = () => originalGetStats(); // ignore le sélecteur
          return pc;
        },
      });
    } catch (e) {
      console.warn("[polyfills] react-native-webrtc non disponible", e);
    }
  }