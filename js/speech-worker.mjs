import {configureOrtWeb, loadLocalModel} from '../vendor/asr.mjs';

configureOrtWeb({numThreads: 1, wasmPaths: new URL('../vendor/', import.meta.url).href});
const base = 'https://huggingface.co/istupakov/gigaam-v3-onnx/resolve/43e39974f390df55532fc2a82ff597fc96137c0a/';
let model;
self.onmessage = async ({data}) => {
  try {
    // Короткие ответы обрабатываем одним CTC-графом без трёх дополнительных моделей RNNT.
    model ??= await loadLocalModel(base, {
      quantization: 'int8',
      fetch: (url, options) => /_rnnt|_e2e_|v3_ctc\.onnx/.test(url)
        ? Promise.resolve(new Response(null, {status: 404}))
        : fetch(url, options)
    });
    const result = await model.transcribeSamples(data, 16000);
    postMessage({text: result.text.trim()});
  } catch (error) {
    console.error('GigaAM', error.message);
    postMessage({error: true});
  }
};
