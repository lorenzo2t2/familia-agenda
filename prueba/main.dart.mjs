// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string']};
  return new CompiledApp(
      await WebAssembly.compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string']};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      AC: Function.prototype.call.bind(DataView.prototype.setUint16),
      AD: x0 => x0.width,
      AE: x0 => new ResizeObserver(x0),
      AF: x0 => x0.key,
      AG: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      AH: x0 => x0.minHeight,
      AI: (x0,x1) => x0.revokeObjectURL(x1),
      AJ: x0 => x0.name,
      AK: x0 => x0.iceTransport,
      AL: x0 => x0.track,
      AM: () => new Array(),
      AN: x0 => globalThis.URL.createObjectURL(x0),
      AO: x0 => x0.history,
      AP: (x0,x1) => x0.item(x1),
      AQ: (x0,x1) => { x0.onstop = x1 },
      AR: (x0,x1) => x0.replaceChildren(x1),
      AS: (x0,x1,x2) => x0.createPolicy(x1,x2),
      B: s => printToConsole(s),
      BB: b => !!b,
      BC: Function.prototype.call.bind(DataView.prototype.setUint8),
      BD: x0 => x0.screen,
      BE: (x0,x1) => x0.getPropertyValue(x1),
      BF: x0 => x0.identifier,
      BG: x0 => x0.v8BreakIterator,
      BH: x0 => x0.minWidth,
      BI: (x0,x1) => { x0.src = x1 },
      BJ: x0 => x0.statusText,
      BK: x0 => x0.transport,
      BL: (x0,x1) => { x0.onicegatheringstatechange = x1 },
      BM: (x0,x1) => new WebSocket(x0,x1),
      BN: x0 => ({type: x0}),
      BO: x0 => x0.href,
      BP: x0 => x0.confidence,
      BQ: x0 => x0.type,
      BR: (x0,x1,x2) => x0.setAttribute(x1,x2),
      BS: (x0,x1) => x0.createScriptURL(x1),
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CC: Function.prototype.call.bind(DataView.prototype.setInt8),
      CD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      CE: x0 => globalThis.parseFloat(x0),
      CF: x0 => x0.touches,
      CG: () => globalThis.Intl,
      CH: (x0,x1) => x0.removeProperty(x1),
      CI: (x0,x1,x2,x3,x4) => globalThis.createImageBitmap(x0,x1,x2,x3,x4),
      CJ: x0 => x0.url,
      CK: x0 => x0.sctp,
      CL: x0 => x0.iceGatheringState,
      CM: x0 => x0.reason,
      CN: (x0,x1) => new Blob(x0,x1),
      CO: (x0,x1) => x0.removeItem(x1),
      CP: x0 => x0.transcript,
      CQ: x0 => x0.mimeType,
      CR: (x0,x1) => { x0.accept = x1 },
      CS: (x0,x1,x2) => x0.createScript(x1,x2),
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => x0.focus(x1),
      DC: Function.prototype.call.bind(DataView.prototype.getInt8),
      DD: x0 => x0.tabIndex,
      DE: (x0,x1) => x0.getComputedStyle(x1),
      DF: x0 => x0.pressure,
      DG: (x0,x1) => x0.segment(x1),
      DH: (x0,x1) => x0.add(x1),
      DI: x0 => x0.naturalHeight,
      DJ: x0 => x0.status,
      DK: x0 => x0.signalingState,
      DL: x0 => x0.candidate,
      DM: x0 => x0.code,
      DN: o => o.byteLength,
      DO: (x0,x1,x2) => x0.setItem(x1,x2),
      DP: x0 => x0.length,
      DQ: (x0,x1) => { x0.ondataavailable = x1 },
      DR: (x0,x1) => { x0.multiple = x1 },
      DS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: () => ({}),
      EC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      ED: (x0,x1) => x0.contains(x1),
      EE: x0 => x0.documentElement,
      EF: x0 => x0.tiltY,
      EG: x0 => x0.index,
      EH: x0 => x0.data,
      EI: x0 => x0.naturalWidth,
      EJ: x0 => x0.getReader(),
      EK: (x0,x1) => ({type: x0,sdp: x1}),
      EL: x0 => x0.channel,
      EM: (o, t) => typeof o === t,
      EN: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      EO: x0 => new BroadcastChannel(x0),
      EP: x0 => x0.length,
      EQ: x0 => x0.data,
      ER: (x0,x1) => { x0.type = x1 },
      ES: (o, p) => delete o[p],
      F: () => new Error().stack,
      FB: (o, p, v) => o[p] = v,
      FC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      FD: x0 => x0.activeElement,
      FE: x0 => x0.computedStyleMap(),
      FF: x0 => x0.tiltX,
      FG: x0 => x0.next(),
      FH: (x0,x1) => { x0.scrollTop = x1 },
      FI: x0 => x0.decode(),
      FJ: x0 => x0.read(),
      FK: (x0,x1) => x0.setLocalDescription(x1),
      FL: (x0,x1) => x0.createOffer(x1),
      FM: (x0,x1,x2) => x0.close(x1,x2),
      FN: x0 => x0.arrayBuffer(),
      FO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      FP: x0 => x0.results,
      FQ: x0 => x0.stream,
      FR: x0 => x0.geolocation,
      FS: (o, p, v) => o[p] = v,
      G: s => JSON.stringify(s),
      GB: () => [],
      GC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      GD: x0 => x0.parentNode,
      GE: (x0,x1) => x0.get(x1),
      GF: x0 => x0.pointerType,
      GG: x0 => x0.value,
      GH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      GI: (x0,x1) => { x0.decoding = x1 },
      GJ: x0 => x0.value,
      GK: x0 => x0.input,
      GL: x0 => x0.restartIce(),
      GM: (x0,x1) => x0.close(x1),
      GN: (x0,x1) => x0.transferFromImageBitmap(x1),
      GO: x0 => x0.close(),
      GP: (x0,x1) => x0.key(x1),
      GQ: (x0,x1) => { x0.channelCount = x1 },
      GR: x0 => x0.message,
      GS: (x0,x1) => { x0.text = x1 },
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (a, i) => a.push(i),
      HC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      HD: x0 => x0.tagName,
      HE: (o, p) => p in o,
      HF: x0 => x0.pointerId,
      HG: x0 => x0.done,
      HH: (x0,x1) => { x0.value = x1 },
      HI: (x0,x1) => { x0.crossOrigin = x1 },
      HJ: x0 => x0.done,
      HK: (x0,x1) => x0.createAnswer(x1),
      HL: (x0,x1) => x0.removeTrack(x1),
      HM: x0 => x0.play(),
      HN: x0 => x0.height,
      HO: (x0,x1) => x0.postMessage(x1),
      HP: x0 => x0.length,
      HQ: x0 => globalThis.MediaRecorder.isTypeSupported(x0),
      HR: x0 => x0.code,
      HS: (x0,x1) => { x0.text = x1 },
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Int8Array(x0),
      IC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      ID: x0 => x0.target,
      IE: (x0,x1) => { x0.textContent = x1 },
      IF: x0 => x0.getCoalescedEvents(),
      IG: (o, m, a) => o[m].apply(o, a),
      IH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      II: (x0,x1) => x0.createObjectURL(x1),
      IJ: x0 => x0.cancel(),
      IK: x0 => x0.type,
      IL: x0 => x0.sender,
      IM: x0 => x0.state,
      IN: x0 => x0.width,
      IO: (x0,x1) => { x0.onmessage = x1 },
      IP: (x0,x1) => x0.canShare(x1),
      IQ: x0 => x0.sampleRate,
      IR: () => globalThis.Notification.requestPermission(),
      IS: x0 => x0.trustedTypes,
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      JD: x0 => x0.clientY,
      JE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      JF: (x0,x1) => x0.getModifierState(x1),
      JG: x0 => x0.iterator,
      JH: (x0,x1) => { x0.value = x1 },
      JI: x0 => x0.URL,
      JJ: x0 => x0.body,
      JK: x0 => x0.sdp,
      JL: x0 => x0.stop(),
      JM: () => new AudioContext(),
      JN: x0 => x0.rasterEndMilliseconds,
      JO: x0 => x0.canvasKitMaximumSurfaces,
      JP: (x0,x1) => x0.share(x1),
      JQ: x0 => ({sampleRate: x0}),
      JR: (x0,x1) => x0.register(x1),
      JS: x0 => x0.trustedTypes,
      K: o => o,
      KB: x0 => new Uint8Array(x0),
      KC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      KD: x0 => x0.clientX,
      KE: x0 => x0.matches,
      KF: s => s.trimLeft(),
      KG: () => globalThis.Symbol,
      KH: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      KI: x0 => new Blob(x0),
      KJ: x0 => x0.headers,
      KK: (x0,x1) => x0.setConfiguration(x1),
      KL: x0 => x0.getVideoTracks(),
      KM: (x0,x1) => x0.getRandomValues(x1),
      KN: x0 => x0.rasterStartMilliseconds,
      KO: x0 => x0.nextSibling,
      KP: x0 => x0.message,
      KQ: x0 => new AudioContext(x0),
      KR: (x0,x1) => ({vapidKey: x0,serviceWorkerRegistration: x1}),
      KS: (x0,x1) => { x0.crossOrigin = x1 },
      L: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      LB: x0 => new Uint8ClampedArray(x0),
      LC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      LD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      LE: (x0,x1) => x0.matchMedia(x1),
      LF: s => s.toUpperCase(),
      LG: (x0,x1) => new Intl.Segmenter(x0,x1),
      LH: x0 => x0.value,
      LI: x0 => x0.close(),
      LJ: x0 => x0.signal,
      LK: x0 => x0.bufferedAmountLowThreshold,
      LL: x0 => x0.getAudioTracks(),
      LM: () => globalThis.crypto,
      LN: x0 => x0.imageBitmaps,
      LO: (x0,x1) => x0.debug(x1),
      LP: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      LQ: x0 => x0.pause(),
      LR: (x0,x1) => globalThis.firebase_messaging.getToken(x0,x1),
      LS: x0 => x0.maxTouchPoints,
      M: x0 => x0.index,
      MB: x0 => new Int16Array(x0),
      MC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      MD: x0 => x0.getBoundingClientRect(),
      ME: x0 => x0.matches,
      MF: x0 => x0.pop(),
      MG: x0 => x0.Segmenter,
      MH: x0 => x0.selectionDirection,
      MI: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      MJ: x0 => x0.abort(),
      MK: x0 => x0.bufferedAmount,
      ML: (x0,x1) => x0.getUserMedia(x1),
      MM: l => new DataView(new ArrayBuffer(l)),
      MN: (x0,x1) => { x0.height = x1 },
      MO: x0 => x0.hostElement,
      MP: x0 => x0.click(),
      MQ: x0 => x0.state,
      MR: x0 => x0.link,
      MS: x0 => x0.hardwareConcurrency,
      N: o => String(o),
      NB: x0 => new Uint16Array(x0),
      NC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      ND: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      NE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      NF: x0 => x0.flags,
      NG: x0 => x0.buffer,
      NH: x0 => x0.selectionStart,
      NI: (x0,x1) => x0.decode(x1),
      NJ: (x0,x1) => x0.send(x1),
      NK: (x0,x1) => { x0.bufferedAmountLowThreshold = x1 },
      NL: (x0,x1) => ({video: x0,audio: x1}),
      NM: (x0,x1) => x0.getElementById(x1),
      NN: (x0,x1) => { x0.width = x1 },
      NO: x0 => x0.location,
      NP: (o, a) => o + a,
      NQ: (x0,x1) => x0.getFloatTimeDomainData(x1),
      NR: x0 => x0.analyticsLabel,
      NS: x0 => x0.vendorSub,
      O: o => o === undefined,
      OB: x0 => new Int32Array(x0),
      OC: (x0,x1) => x0.querySelector(x1),
      OD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      OE: f => f.dartFunction,
      OF: (a, s) => a.join(s),
      OG: x0 => x0.wasmMemory,
      OH: x0 => x0.selectionEnd,
      OI: x0 => x0.displayHeight,
      OJ: x0 => x0.getStats(),
      OK: (x0,x1,x2,x3) => ({ordered: x0,protocol: x1,negotiated: x2,id: x3}),
      OL: x0 => x0.mediaDevices,
      OM: (x0,x1) => x0.append(x1),
      ON: x0 => x0.convertToBlob(),
      OO: (x0,x1) => x0.getModifierState(x1),
      OP: x0 => x0.children,
      OQ: x0 => x0.fftSize,
      OR: x0 => x0.image,
      OS: x0 => x0.productSub,
      P: (x0,x1) => x0.exec(x1),
      PB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      PC: (x0,x1) => x0.item(x1),
      PD: Date.now,
      PE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      PF: (x0,x1) => x0.error(x1),
      PG: () => globalThis.window._flutter_skwasmInstance,
      PH: x0 => x0.value,
      PI: x0 => x0.displayWidth,
      PJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      PK: (x0,x1,x2) => x0.createDataChannel(x1,x2),
      PL: (x0,x1) => x0.getDisplayMedia(x1),
      PM: () => new MediaStream(),
      PN: (x0,x1,x2) => new ImageData(x0,x1,x2),
      PO: x0 => x0.metaKey,
      PP: (x0,x1) => { x0.download = x1 },
      PQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      PR: x0 => x0.body,
      PS: x0 => x0.product,
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: x0 => new Uint32Array(x0),
      QC: x0 => x0.length,
      QD: (handle) => clearTimeout(handle),
      QE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      QF: () => globalThis.console,
      QG: () => new TextDecoder(),
      QH: x0 => x0.selectionDirection,
      QI: x0 => x0.duration,
      QJ: x0 => x0.connectionState,
      QK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      QL: x0 => x0.appVersion,
      QM: (x0,x1) => x0.addTrack(x1),
      QN: (x0,x1) => x0.getContext(x1),
      QO: x0 => x0.altKey,
      QP: (x0,x1) => { x0.href = x1 },
      QQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      QR: x0 => x0.title,
      QS: x0 => x0.platform,
      R: o => o,
      RB: x0 => new Float32Array(x0),
      RC: (x0,x1) => x0.querySelectorAll(x1),
      RD: (x0,x1) => x0.closest(x1),
      RE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      RF: s => s.trimRight(),
      RG: (a, i) => a.splice(i, 1),
      RH: x0 => x0.selectionStart,
      RI: x0 => x0.image,
      RJ: x0 => x0.iceConnectionState,
      RK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RL: x0 => x0.vendor,
      RM: (x0,x1) => { x0.srcObject = x1 },
      RN: (x0,x1) => new OffscreenCanvas(x0,x1),
      RO: x0 => x0.ctrlKey,
      RP: (x0,x1) => ({files: x0,title: x1}),
      RQ: x0 => x0.destination,
      RR: x0 => x0.fcmOptions,
      RS: x0 => x0.languages,
      S: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      SB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      SC: (x0,x1) => x0.getAttribute(x1),
      SD: x0 => x0.bottom,
      SE: (o, i) => o[i],
      SF: x0 => x0.blur(),
      SG: a => a.pop(),
      SH: x0 => x0.selectionEnd,
      SI: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      SJ: x0 => x0.userAgent,
      SK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      SL: x0 => x0.getStats(),
      SM: x0 => x0.remove(),
      SN: x0 => x0.allocationSize(),
      SO: x0 => x0.isComposing,
      SP: x0 => ({files: x0}),
      SQ: (x0,x1) => { x0.onmessage = x1 },
      SR: x0 => x0.notification,
      SS: x0 => x0.language,
      T: o => o instanceof RegExp,
      TB: x0 => new Float64Array(x0),
      TC: x0 => x0.remove(),
      TD: x0 => x0.top,
      TE: o => o.length,
      TF: x0 => x0.button,
      TG: (map, o, v) => map.set(o, v),
      TH: x0 => x0.keyCode,
      TI: x0 => new window.ImageDecoder(x0),
      TJ: x0 => x0.navigator,
      TK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      TL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      TM: x0 => x0.body,
      TN: (x0,x1) => x0.copyTo(x1),
      TO: x0 => x0.code,
      TP: () => ({}),
      TQ: x0 => x0.port,
      TR: x0 => x0.messageId,
      TS: x0 => x0.deviceMemory,
      U: (string, times) => string.repeat(times),
      UB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      UC: (x0,x1) => x0.appendChild(x1),
      UD: x0 => x0.right,
      UE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      UF: x0 => x0.innerHeight,
      UG: (map, o) => map.get(o),
      UH: (x0,x1) => x0.scrollIntoView(x1),
      UI: x0 => x0.name,
      UJ: () => globalThis.window,
      UK: (x0,x1) => { x0.onbufferedamountlow = x1 },
      UL: x0 => x0.getParameters(),
      UM: (x0,x1) => { x0.display = x1 },
      UN: (x0,x1) => { x0.height = x1 },
      UO: x0 => x0.repeat,
      UP: (x0,x1,x2) => new File(x0,x1,x2),
      UQ: x0 => new Blob(x0),
      UR: x0 => x0.from,
      US: x0 => x0.appName,
      V: o => o,
      VB: x0 => new ArrayBuffer(x0),
      VC: (x0,x1) => x0.append(x1),
      VD: x0 => x0.left,
      VE: x0 => x0.language,
      VF: x0 => x0.innerWidth,
      VG: () => new WeakMap(),
      VH: x0 => x0.multiViewEnabled,
      VI: x0 => x0.repetitionCount,
      VJ: x0 => new WebSocket(x0),
      VK: (x0,x1) => { x0.onmessage = x1 },
      VL: (x0,x1) => x0.setParameters(x1),
      VM: x0 => x0.style,
      VN: (x0,x1) => { x0.width = x1 },
      VO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      VP: (x0,x1) => { x0.type = x1 },
      VQ: (x0,x1) => x0.addModule(x1),
      VR: x0 => x0.collapseKey,
      VS: x0 => x0.appCodeName,
      W: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      WB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      WC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      WD: x0 => x0.clientY,
      WE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      WF: x0 => x0.height,
      WG: x0 => x0.debugSkipFontRetryDelay,
      WH: (x0,x1) => x0.replaceWith(x1),
      WI: x0 => x0.frameCount,
      WJ: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      WK: x0 => x0.arrayBuffer(),
      WL: (x0,x1) => { x0.encodings = x1 },
      WM: (x0,x1) => x0.createElement(x1),
      WN: (x0,x1) => x0.toDataURL(x1),
      WO: x0 => globalThis.Wakelock.toggle(x0),
      WP: x0 => ({name: x0}),
      WQ: x0 => ({parameterData: x0}),
      WR: x0 => x0.data,
      WS: x0 => x0.onLine,
      X: x0 => x0.dotAll,
      XB: (x0,x1,x2) => new DataView(x0,x1,x2),
      XC: x0 => x0.style,
      XD: x0 => x0.clientX,
      XE: () => globalThis.window.FinalizationRegistry,
      XF: x0 => x0.width,
      XG: x0 => x0.status,
      XH: (x0,x1) => { x0.type = x1 },
      XI: x0 => x0.selectedTrack,
      XJ: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      XK: (x0,x1) => { x0.onopen = x1 },
      XL: x0 => x0.clockRate,
      XM: (x0,x1) => { x0.autoplay = x1 },
      XN: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      XO: (x0,x1) => x0.appendChild(x1),
      XP: (x0,x1) => x0.query(x1),
      XQ: (x0,x1,x2) => new AudioWorkletNode(x0,x1,x2),
      XR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      XS: (x0,x1) => { x0.src = x1 },
      Y: x0 => x0.unicode,
      YB: (o, p) => o[p],
      YC: x0 => x0.debugShowSemanticsNodes,
      YD: x0 => x0.changedTouches,
      YE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      YF: x0 => x0.clientHeight,
      YG: (x0,x1,x2) => x0.set(x1,x2),
      YH: (x0,x1) => { x0.className = x1 },
      YI: x0 => x0.completed,
      YJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      YK: (x0,x1) => { x0.onclose = x1 },
      YL: x0 => x0.payloadType,
      YM: (x0,x1) => { x0.id = x1 },
      YN: (x0,x1) => x0.getContext(x1),
      YO: x0 => x0.id,
      YP: x0 => ({audio: x0}),
      YQ: x0 => x0.audioWorklet,
      YR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      YS: x0 => x0.pause(),
      Z: x0 => x0.ignoreCase,
      ZB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      ZC: (x0,x1) => x0.warn(x1),
      ZD: x0 => x0.offsetY,
      ZE: x0 => new window.FinalizationRegistry(x0),
      ZF: x0 => x0.clientWidth,
      ZG: x0 => x0.arrayBuffer(),
      ZH: (x0,x1) => { x0.tabIndex = x1 },
      ZI: x0 => x0.ready,
      ZJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ZK: (x0,x1) => { x0.maxPacketLifeTime = x1 },
      ZL: x0 => x0.active,
      ZM: () => globalThis.document,
      ZN: x0 => x0.format,
      ZO: (x0,x1) => { x0.src = x1 },
      ZP: (o,s,v) => o[s] = v,
      ZQ: x0 => x0.suspend(),
      ZR: (x0,x1) => ({next: x0,error: x1}),
      ZS: x0 => x0.currentTime,
      a: x0 => x0.multiline,
      aB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      aC: x0 => x0.console,
      aD: x0 => x0.offsetX,
      aE: (x0,x1) => x0.unregister(x1),
      aF: (x0,x1) => { x0.content = x1 },
      aG: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      aH: (x0,x1) => { x0.name = x1 },
      aI: x0 => x0.tracks,
      aJ: x0 => x0.close(),
      aK: (x0,x1) => { x0.maxRetransmits = x1 },
      aL: x0 => x0.headerExtensions,
      aM: x0 => x0.getStats(),
      aN: x0 => x0.decode(),
      aO: (x0,x1) => { x0.async = x1 },
      aP: () => Symbol("jsBoxedDartObjectProperty"),
      aQ: (x0,x1) => x0.querySelector(x1),
      aR: (x0,x1) => globalThis.firebase_messaging.onMessage(x0,x1),
      aS: (x0,x1) => { x0.currentTime = x1 },
      b: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      bB: o => o.byteOffset,
      bC: () => globalThis.window,
      bD: x0 => x0.type,
      bE: (x0,x1) => x0.contains(x1),
      bF: (x0,x1) => { x0.name = x1 },
      bG: (x0,x1) => x0.fetch(x1),
      bH: (x0,x1) => { x0.placeholder = x1 },
      bI: () => globalThis.window.ImageDecoder,
      bJ: x0 => x0.readyState,
      bK: (x0,x1) => { x0.binaryType = x1 },
      bL: x0 => x0.reducedSize,
      bM: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      bN: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      bO: (x0,x1) => { x0.charset = x1 },
      bP: x0 => x0.state,
      bQ: x0 => globalThis.URL.revokeObjectURL(x0),
      bR: x0 => globalThis.firebase_messaging.getMessaging(x0),
      bS: (x0,x1) => x0.createMediaElementSource(x1),
      c: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      cB: o => o.buffer,
      cC: (o, c) => o instanceof c,
      cD: x0 => x0.maxTouchPoints,
      cE: (s) => +s,
      cF: x0 => x0.head,
      cG: x0 => x0.fontFallbackBaseUrl,
      cH: (x0,x1) => { x0.autocomplete = x1 },
      cI: x0 => x0.naturalHeight,
      cJ: (x0,x1) => x0.send(x1),
      cK: x0 => x0.id,
      cL: x0 => x0.cname,
      cM: x0 => x0.mid,
      cN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      cO: (x0,x1) => { x0.type = x1 },
      cP: x0 => x0.permissions,
      cQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      cR: x0 => globalThis.firebase_core.getApp(x0),
      cS: x0 => x0.createGain(),
      d: (x0,x1) => x0.didCreateEngineInitializer(x1),
      dB: Function.prototype.call.bind(DataView.prototype.getUint8),
      dC: (x0,x1) => x0[x1],
      dD: x0 => x0.platform,
      dE: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      dF: (x0,x1) => x0.removeChild(x1),
      dG: (handle) => clearInterval(handle),
      dH: (x0,x1) => { x0.name = x1 },
      dI: x0 => x0.naturalWidth,
      dJ: x0 => x0.data,
      dK: x0 => x0.label,
      dL: x0 => x0.rtcp,
      dM: x0 => x0.receiver,
      dN: (x0,x1,x2) => x0.addEventListener(x1,x2),
      dO: (x0,x1) => x0.querySelector(x1),
      dP: x0 => x0.stop(),
      dQ: (x0,x1,x2,x3) => x0.toBlob(x1,x2,x3),
      dR: () => globalThis.firebase_core.getApp(),
      dS: x0 => x0.createStereoPanner(),
      e: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eB: (b, o) => new DataView(b, o),
      eC: x0 => x0.length,
      eD: x0 => x0.body,
      eE: s => s.trim(),
      eF: x0 => x0.firstChild,
      eG: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      eH: (x0,x1) => { x0.placeholder = x1 },
      eI: (x0,x1) => x0.createElement(x1),
      eJ: (x0,x1) => { x0.binaryType = x1 },
      eK: x0 => x0.close(),
      eL: (x0,x1) => x0.setCodecPreferences(x1),
      eM: x0 => x0.getTransceivers(),
      eN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eO: x0 => x0.head,
      eP: x0 => x0.createMediaStreamDestination(),
      eQ: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      eR: (x0,x1,x2) => globalThis.firebase_core.registerVersion(x0,x1,x2),
      eS: x0 => x0.load(),
      f: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      fB: (b, o, l) => new DataView(b, o, l),
      fC: (string, token) => string.split(token),
      fD: () => globalThis.document,
      fE: x0 => x0.classList,
      fF: x0 => x0.viewConstraints,
      fG: () => Date.now(),
      fH: (x0,x1) => { x0.action = x1 },
      fI: (x0,x1) => { x0.pointerEvents = x1 },
      fJ: (x0,x1,x2) => x0.addTransceiver(x1,x2),
      fK: x0 => x0.track,
      fL: x0 => globalThis.RTCRtpReceiver.getCapabilities(x0),
      fM: x0 => x0.id,
      fN: x0 => x0.send(),
      fO: x0 => x0.abort(),
      fP: (x0,x1,x2) => ({mimeType: x0,audioBitsPerSecond: x1,bitsPerSecond: x2}),
      fQ: (x0,x1,x2,x3,x4,x5) => x0.drawImage(x1,x2,x3,x4,x5),
      fR: x0 => x0.sessionStorage,
      fS: (x0,x1) => { x0.value = x1 },
      g: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      gB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      gC: o => o instanceof Array,
      gD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      gE: x0 => x0.preventDefault(),
      gF: x0 => x0.hostElement,
      gG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      gH: (x0,x1) => { x0.method = x1 },
      gI: (x0,x1) => { x0.height = x1 },
      gJ: (x0,x1,x2) => ({candidate: x0,sdpMid: x1,sdpMLineIndex: x2}),
      gK: x0 => new RTCPeerConnection(x0),
      gL: x0 => x0.headerExtensions,
      gM: x0 => x0.localDescription,
      gN: x0 => x0.status,
      gO: () => new webkitSpeechRecognition(),
      gP: (x0,x1) => new MediaRecorder(x0,x1),
      gQ: x0 => x0.height,
      gR: x0 => x0.measurementId,
      gS: x0 => x0.gain,
      h: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      hC: (a, i) => a[i],
      hD: x0 => x0.hasFocus(),
      hE: x0 => x0.parent,
      hF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      hG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      hH: (x0,x1) => { x0.noValidate = x1 },
      hI: (x0,x1) => { x0.width = x1 },
      hJ: (x0,x1) => x0.addIceCandidate(x1),
      hK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      hL: x0 => x0.codecs,
      hM: (a, l) => a.length = l,
      hN: x0 => x0.response,
      hO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      hP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      hQ: x0 => x0.width,
      hR: x0 => x0.appId,
      hS: x0 => x0.code,
      i: x0 => new Promise(x0),
      iB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      iC: a => a.length,
      iD: x0 => x0.relatedTarget,
      iE: x0 => x0.timeStamp,
      iF: x0 => ({runApp: x0}),
      iG: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      iH: (x0,x1) => x0.removeAttribute(x1),
      iI: x0 => x0.style,
      iJ: x0 => x0.type,
      iK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      iL: x0 => x0.getSettings(),
      iM: (a, i) => a.splice(i, 1)[0],
      iN: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      iO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      iP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      iQ: (x0,x1) => x0.getContext(x1),
      iR: x0 => x0.messagingSenderId,
      iS: x0 => x0.message,
      j: (x0,x1,x2) => x0.call(x1,x2),
      jB: (t, s) => t.set(s),
      jC: (x0,x1) => x0.test(x1),
      jD: x0 => x0.shiftKey,
      jE: (x0,x1) => x0.hasAttribute(x1),
      jF: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      jG: x0 => x0.history,
      jH: x0 => x0.isConnected,
      jI: (x0,x1) => { x0.src = x1 },
      jJ: x0 => x0.sdp,
      jK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jL: x0 => x0.groupId,
      jM: () => new FileReader(),
      jN: (x0,x1) => { x0.responseType = x1 },
      jO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jQ: (x0,x1) => { x0.height = x1 },
      jR: x0 => x0.storageBucket,
      jS: x0 => x0.error,
      k: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      kB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      kC: x0 => x0.userAgent,
      kD: (decoder, codeUnits) => decoder.decode(codeUnits),
      kE: x0 => x0.buttons,
      kF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      kG: x0 => x0.search,
      kH: x0 => x0.click(),
      kI: () => globalThis.document,
      kJ: x0 => x0.remoteDescription,
      kK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      kL: x0 => x0.deviceId,
      kM: (x0,x1) => x0.readAsArrayBuffer(x1),
      kN: () => new XMLHttpRequest(),
      kO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      kP: x0 => x0.resume(),
      kQ: (x0,x1) => { x0.width = x1 },
      kR: x0 => x0.databaseURL,
      kS: x0 => x0.duration,
      l: x0 => new Array(x0),
      lB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      lC: x0 => x0.navigator,
      lD: () => new TextDecoder("utf-8", {fatal: true}),
      lE: x0 => x0.ctrlKey,
      lF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      lG: x0 => x0.location,
      lH: (x0,x1) => x0.getElementsByClassName(x1),
      lI: x0 => x0.src,
      lJ: (x0,x1) => ({type: x0,sdp: x1}),
      lK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lL: x0 => x0.resizeMode,
      lM: x0 => x0.result,
      lN: (x0,x1,x2) => x0.insertBefore(x1,x2),
      lO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lP: (x0,x1) => x0.createMediaStreamSource(x1),
      lQ: x0 => x0.height,
      lR: x0 => x0.authDomain,
      lS: (x0,x1) => { x0.playbackRate = x1 },
      m: o => [o],
      mB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      mC: Function.prototype.call.bind(String.prototype.toLowerCase),
      mD: () => new TextDecoder("utf-8", {fatal: false}),
      mE: x0 => x0.y,
      mF: () => typeof dartUseDateNowForTicks !== "undefined",
      mG: x0 => x0.pathname,
      mH: (x0,x1) => x0.dispatchEvent(x1),
      mI: x0 => new WeakRef(x0),
      mJ: (x0,x1) => x0.setRemoteDescription(x1),
      mK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      mL: x0 => x0.facingMode,
      mM: () => new XMLHttpRequest(),
      mN: x0 => x0.id,
      mO: (x0,x1) => { x0.onnomatch = x1 },
      mP: (x0,x1) => x0.start(x1),
      mQ: x0 => x0.width,
      mR: x0 => x0.projectId,
      mS: (x0,x1) => { x0.loop = x1 },
      n: (o0, o1) => [o0, o1],
      nB: Function.prototype.call.bind(DataView.prototype.getUint32),
      nC: Object.is,
      nD: (a, i, v) => a[i] = v,
      nE: x0 => x0.x,
      nF: () => Date.now(),
      nG: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      nH: (x0,x1) => x0.createEvent(x1),
      nI: x0 => x0.deref(),
      nJ: (x0,x1,x2) => x0.addEventListener(x1,x2),
      nK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      nL: x0 => x0.frameRate,
      nM: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      nN: x0 => x0.offsetHeight,
      nO: (x0,x1) => { x0.onend = x1 },
      nP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      nQ: (x0,x1) => { x0.src = x1 },
      nR: x0 => x0.apiKey,
      nS: (x0,x1) => { x0.crossOrigin = x1 },
      o: (o0, o1, o2) => [o0, o1, o2],
      oB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      oC: x0 => x0.vendor,
      oD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      oE: x0 => x0.scrollTop,
      oF: () => 1000 * performance.now(),
      oG: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      oH: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      oI: () => globalThis.WeakRef,
      oJ: x0 => x0.getSelectedCandidatePair(),
      oK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      oL: x0 => x0.aspectRatio,
      oM: x0 => x0.send(),
      oN: x0 => x0.offsetWidth,
      oO: (x0,x1) => { x0.onspeechstart = x1 },
      oP: (x0,x1) => { x0.onended = x1 },
      oQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      oR: x0 => x0.options,
      oS: (x0,x1) => { x0.preload = x1 },
      p: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      pB: Function.prototype.call.bind(DataView.prototype.getInt32),
      pC: (x0,x1) => x0.createTextNode(x1),
      pD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      pE: x0 => x0.offsetTop,
      pF: (x0,x1) => x0.requestAnimationFrame(x1),
      pG: o => Object.keys(o),
      pH: x0 => x0.readText(),
      pI: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      pJ: x0 => x0.usernameFragment,
      pK: x0 => x0.id,
      pL: x0 => x0.height,
      pM: x0 => x0.type,
      pN: x0 => x0.stopPropagation(),
      pO: (x0,x1) => { x0.onstart = x1 },
      pP: x0 => x0.disconnect(),
      pQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      pR: x0 => x0.name,
      pS: x0 => x0.length,
      q: (x0,x1,x2) => { x0[x1] = x2 },
      qB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      qC: (x0,x1) => { x0.id = x1 },
      qD: x0 => x0.visibilityState,
      qE: x0 => x0.scrollLeft,
      qF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      qG: x0 => x0.state,
      qH: x0 => x0.clipboard,
      qI: (a, s, e) => a.slice(s, e),
      qJ: x0 => x0.sdpMLineIndex,
      qK: x0 => x0.streams,
      qL: x0 => x0.width,
      qM: x0 => x0.response,
      qN: x0 => x0.disabled,
      qO: (x0,x1) => { x0.onerror = x1 },
      qP: (x0,x1) => x0.removeTrack(x1),
      qQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      qR: () => globalThis.firebase_core.getApps(),
      qS: x0 => x0.getReader(),
      r: (o, p) => o[p],
      rB: o => o instanceof Uint16Array,
      rC: (x0,x1) => { x0.nonce = x1 },
      rD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      rE: x0 => x0.offsetLeft,
      rF: x0 => x0.now(),
      rG: x0 => x0.hash,
      rH: (x0,x1) => x0.writeText(x1),
      rI: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      rJ: x0 => x0.sdpMid,
      rK: x0 => x0.transceiver,
      rL: x0 => x0.channelCount,
      rM: (x0,x1) => { x0.responseType = x1 },
      rN: (x0,x1) => { x0.min = x1 },
      rO: x0 => x0.error,
      rP: x0 => x0.close(),
      rQ: (x0,x1) => { x0.onerror = x1 },
      rR: x0 => x0.name,
      rS: x0 => x0.value,
      s: () => globalThis,
      sB: Function.prototype.call.bind(DataView.prototype.getUint16),
      sC: x0 => x0.nonce,
      sD: x0 => x0.disconnect(),
      sE: x0 => x0.offsetParent,
      sF: x0 => x0.performance,
      sG: x0 => x0.state,
      sH: x0 => x0.unlock(),
      sI: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      sJ: x0 => x0.candidate,
      sK: x0 => x0.receiver,
      sL: x0 => x0.latency,
      sM: x0 => x0.size,
      sN: (x0,x1) => { x0.max = x1 },
      sO: x0 => x0.stop(),
      sP: (x0,x1) => x0.warn(x1),
      sQ: (x0,x1) => { x0.oncancel = x1 },
      sR: (x0,x1,x2,x3,x4,x5,x6,x7) => ({apiKey: x0,authDomain: x1,databaseURL: x2,projectId: x3,storageBucket: x4,messagingSenderId: x5,measurementId: x6,appId: x7}),
      sS: x0 => x0.done,
      t: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tB: o => o instanceof Int16Array,
      tC: () => globalThis.window.flutterConfiguration,
      tD: x0 => new Intl.Locale(x0),
      tE: (o, p, r) => o.replace(p, () => r),
      tF: x0 => new Uint8Array(x0),
      tG: (x0,x1) => x0.go(x1),
      tH: (x0,x1) => x0.lock(x1),
      tI: (a, b) => a == b ? 0 : (a > b ? 1 : -1),
      tJ: x0 => x0.remote,
      tK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tL: x0 => x0.noiseSuppression,
      tM: x0 => x0.getRegistrations(),
      tN: (x0,x1) => { x0.disabled = x1 },
      tO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tP: () => globalThis.console,
      tQ: (x0,x1) => { x0.onchange = x1 },
      tR: (x0,x1) => globalThis.firebase_core.initializeApp(x0,x1),
      tS: x0 => x0.read(),
      u: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uB: Function.prototype.call.bind(DataView.prototype.getInt16),
      uC: (x0,x1) => x0.attachShadow(x1),
      uD: x0 => x0.region,
      uE: (o, p, r) => o.replaceAll(p, () => r),
      uF: (x0,x1,x2) => x0.slice(x1,x2),
      uG: (a, l) => a.length = l,
      uH: x0 => x0.orientation,
      uI: () => new AbortController(),
      uJ: x0 => x0.local,
      uK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uL: x0 => x0.autoGainControl,
      uM: x0 => x0.reload(),
      uN: (x0,x1) => { x0.scrollLeft = x1 },
      uO: x0 => x0.start(),
      uP: (x0,x1) => x0.connect(x1),
      uQ: x0 => x0.lastModified,
      uR: x0 => globalThis.firebase_core.initializeApp(x0),
      uS: x0 => x0.body,
      v: (x0,x1) => ({addView: x0,removeView: x1}),
      vB: o => o instanceof Uint8ClampedArray,
      vC: (x0,x1) => x0.createElement(x1),
      vD: x0 => x0.script,
      vE: x0 => x0.deltaMode,
      vF: (x0,x1) => x0.decode(x1),
      vG: x0 => x0.parentElement,
      vH: (x0,x1) => x0.querySelector(x1),
      vI: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      vJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vL: x0 => x0.echoCancellation,
      vM: x0 => x0.location,
      vN: (x0,x1) => { x0.spellcheck = x1 },
      vO: (x0,x1) => { x0.lang = x1 },
      vP: x0 => x0.createAnalyser(),
      vQ: x0 => x0.name,
      vR: () => globalThis.firebase_core.SDK_VERSION,
      vS: x0 => x0.assetBase,
      w: (l, r) => l === r,
      wB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      wC: x0 => x0.scale,
      wD: x0 => x0.language,
      wE: x0 => x0.deltaY,
      wF: (x0,x1) => x0.adoptText(x1),
      wG: (x0,x1) => x0.querySelectorAll(x1),
      wH: (x0,x1) => { x0.title = x1 },
      wI: (x0,x1) => globalThis.fetch(x0,x1),
      wJ: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      wK: x0 => x0.muted,
      wL: x0 => x0.sampleSize,
      wM: x0 => x0.unregister(),
      wN: (x0,x1) => { x0.disabled = x1 },
      wO: (x0,x1) => { x0.continuous = x1 },
      wP: (x0,x1) => { x0.smoothingTimeConstant = x1 },
      wQ: (x0,x1) => x0.item(x1),
      wR: (x0,x1) => x0.debug(x1),
      wS: x0 => x0.loader,
      x: x0 => x0.random(),
      xB: Function.prototype.call.bind(DataView.prototype.setInt32),
      xC: x0 => x0.visualViewport,
      xD: x0 => x0.languages,
      xE: x0 => x0.deltaX,
      xF: x0 => x0.first(),
      xG: (d, digits) => d.toFixed(digits),
      xH: (x0,x1) => x0.vibrate(x1),
      xI: (x0,x1) => x0.get(x1),
      xJ: (o, a) => o === a,
      xK: x0 => x0.enabled,
      xL: x0 => x0.sampleRate,
      xM: x0 => x0.serviceWorker,
      xN: (x0,x1) => x0.getItem(x1),
      xO: (x0,x1) => { x0.interimResults = x1 },
      xP: (x0,x1) => { x0.fftSize = x1 },
      xQ: x0 => x0.length,
      xR: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      xS: () => globalThis._flutter,
      y: () => globalThis.Math,
      yB: Function.prototype.call.bind(DataView.prototype.setUint32),
      yC: x0 => x0.devicePixelRatio,
      yD: (x0,x1) => x0.observe(x1),
      yE: x0 => x0.wheelDeltaY,
      yF: x0 => x0.next(),
      yG: x0 => x0.maxHeight,
      yH: x0 => x0.content,
      yI: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      yJ: x0 => x0.getSenders(),
      yK: x0 => x0.label,
      yL: (x0,x1) => { x0.enabled = x1 },
      yM: (x0,x1) => ({method: x0,cache: x1}),
      yN: x0 => x0.localStorage,
      yO: (x0,x1) => { x0.onresult = x1 },
      yP: (x0,x1) => { x0.onerror = x1 },
      yQ: x0 => x0.files,
      yR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      z: (x0,x1) => x0.prepend(x1),
      zB: Function.prototype.call.bind(DataView.prototype.setInt16),
      zC: x0 => x0.height,
      zD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      zE: x0 => x0.wheelDeltaX,
      zF: x0 => x0.current(),
      zG: x0 => x0.maxWidth,
      zH: x0 => x0.document,
      zI: (x0,x1) => x0.forEach(x1),
      zJ: x0 => x0.transport,
      zK: x0 => x0.kind,
      zL: (x0,x1) => x0.replaceTrack(x1),
      zM: (x0,x1,x2) => x0.fetch(x1,x2),
      zN: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      zO: (x0,x1) => x0.item(x1),
      zP: x0 => x0.message,
      zQ: x0 => x0.target,
      zR: (x0,x1) => ({createScript: x0,createScriptURL: x1}),

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    const jsStringPolyfill = {
      "charCodeAt": (s, i) => s.charCodeAt(i),
      "compare": (s1, s2) => {
        if (s1 < s2) return -1;
        if (s1 > s2) return 1;
        return 0;
      },
      "concat": (s1, s2) => s1 + s2,
      "equals": (s1, s2) => s1 === s2,
      "fromCharCode": (i) => String.fromCharCode(i),
      "length": (s) => s.length,
      "substring": (s, a, b) => s.substring(a, b),
      "fromCharCodeArray": (a, start, end) => {
        if (end <= start) return '';

        const read = dartInstance.exports.$wasmI16ArrayGet;
        let result = '';
        let index = start;
        const chunkLength = Math.min(end - index, 500);
        let array = new Array(chunkLength);
        while (index < end) {
          const newChunkLength = Math.min(end - index, 500);
          for (let i = 0; i < newChunkLength; i++) {
            array[i] = read(a, index++);
          }
          if (newChunkLength < chunkLength) {
            array = array.slice(0, newChunkLength);
          }
          result += String.fromCharCode(...array);
        }
        return result;
      },
      "intoCharCodeArray": (s, a, start) => {
        if (s === '') return 0;

        const write = dartInstance.exports.$wasmI16ArraySet;
        for (var i = 0; i < s.length; ++i) {
          write(a, start++, s.charCodeAt(i));
        }
        return s.length;
      },
      "test": (s) => typeof s == "string",
    };


    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
      "wasm:js-string": jsStringPolyfill,
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
