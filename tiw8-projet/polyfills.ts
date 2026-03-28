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
      const { RTCPeerConnection, RTCSessionDescription, RTCIceCandidate, registerGlobals } =
        require("react-native-webrtc");
      registerGlobals();
    } catch {}
  }