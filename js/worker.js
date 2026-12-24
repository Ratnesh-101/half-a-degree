importScripts('engine.js');
onmessage = (e) => postMessage({ key: e.data.key, r: Axon.run(e.data.o) });
