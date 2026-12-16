(() => {
  let active, worker;
  const workerUrl = new URL('speech-worker.mjs', document.currentScript.src);
  function finish(session, message) {
    clearTimeout(session.timer);
    session.stream?.getTracks().forEach(track => track.stop());
    if (session !== active) return;
    active = null;
    session.button.disabled = false;
    session.label.textContent = 'Продиктовать';
    session.status.textContent = message;
  }
  window.cancelSpeech = () => {
    if (!active) return;
    const session = active;
    finish(session, '');
    if (session.busy) { worker?.terminate(); worker = null; }
  };
  async function recognize(session, blob) {
    if (session !== active) return;
    clearTimeout(session.timer);
    session.stream.getTracks().forEach(track => track.stop());
    session.busy = true;
    session.label.textContent = 'Отменить';
    session.status.textContent = 'GigaAM распознаёт речь на устройстве. При первой загрузке понадобится интернет.';
    try {
      const decoder = new OfflineAudioContext(1, 1, 16000);
      const audio = await decoder.decodeAudioData(await blob.arrayBuffer());
      if (active !== session) return;
      const samples = audio.getChannelData(0);
      worker ??= new Worker(workerUrl, {type:'module'});
      const fail = () => {
        worker?.terminate(); worker = null;
        finish(session, 'Не удалось загрузить или запустить модель. Проверьте интернет и память устройства. Можно написать ответ вручную.');
      };
      worker.onerror = fail;
      session.timer = setTimeout(fail, 180000);
      worker.onmessage = ({data}) => {
        if (active !== session) return;
        if (data.error) return fail();
        if (!data.text) return finish(session, 'Речь не распознана. Попробуйте ещё раз ближе к микрофону.');
        const input = session.input;
        const text = [input.value.trim(), data.text].filter(Boolean).join(' ');
        if (text.length > input.maxLength) return finish(session, 'Не хватило места. Скопируйте нужную часть записи: ' + data.text);
        input.value = text;
        input.dispatchEvent(new Event('input', {bubbles:true}));
        finish(session, 'Проверьте текст и при необходимости исправьте его.');
        input.focus();
      };
      worker.postMessage(samples);
    } catch { finish(session, 'Не удалось прочитать звук. Попробуйте ещё раз или напишите ответ.'); }
  }
  document.addEventListener('click', async e => {
    const button = e.target.closest('[data-dictate]');
    if (!button) return;
    if (active) {
      if (active.button !== button) { active.button.focus(); return; }
      if (active.recorder?.state === 'recording') active.recorder.stop();
      else window.cancelSpeech();
      return;
    }
    const status = button.nextElementSibling;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder || !window.OfflineAudioContext) {
      status.textContent = 'Нужен браузер с поддержкой микрофона и соединение HTTPS. Можно написать ответ.';
      return;
    }
    if (!worker && !confirm('Диктовка работает на устройстве. Для первого ответа загрузится GigaAM (около 250 МБ). Голос не отправляется в сеть. Продолжить?')) return;
    const session = active = {button,status,label:button.querySelector('span'),input:document.getElementById(button.dataset.dictate)};
    session.label.textContent = 'Отменить';
    status.textContent = 'Разрешите доступ к микрофону.';
    try {
      const stream = session.stream = await navigator.mediaDevices.getUserMedia({audio:true});
      if (session !== active) { stream.getTracks().forEach(t => t.stop()); return; }
      const recorder = session.recorder = new MediaRecorder(stream);
      const chunks = [];
      recorder.ondataavailable = e => chunks.push(e.data);
      recorder.onstop = () => recognize(session,new Blob(chunks,{type:recorder.mimeType}));
      recorder.onerror = () => finish(session,'Запись прервалась. Попробуйте ещё раз.');
      recorder.start();
      session.label.textContent = 'Остановить запись';
      status.textContent = 'Говорите. Запись остановится через 25 секунд.';
      session.timer = setTimeout(() => { if (recorder.state === 'recording') recorder.stop(); },25000);
    } catch { finish(session,'Нет доступа к микрофону. Разрешите его в браузере или напишите ответ.'); }
  });
  window.addEventListener('pagehide', window.cancelSpeech);
})();
