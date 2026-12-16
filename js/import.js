(() => {
  const vendor = new URL('../vendor/', document.currentScript.src);
  async function pages(file) {
    const data = await file.arrayBuffer();
    if (/\.docx$/i.test(file.name)) {
      if (!window.mammoth) await import(new URL('mammoth.browser.min.js', vendor));
      return [(await window.mammoth.extractRawText({ arrayBuffer: data })).value];
    }
    if (!/\.pdf$/i.test(file.name)) throw new Error('Поддерживаются PDF и DOCX');
    const pdf = await import(new URL('pdf.min.mjs', vendor));
    pdf.GlobalWorkerOptions.workerSrc = new URL('pdf.worker.min.mjs', vendor).href;
    const task = pdf.getDocument({ data, isEvalSupported: false });
    try {
      const doc = await task.promise;
      const result = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const { items } = await page.getTextContent();
        let text = '', y;
        for (const item of items) {
          if (!item.str) continue;
          const top = item.transform[5];
          if (Math.abs(top - y) > 3) text += '\n';
          text += item.str + (item.hasEOL ? '\n' : ' ');
          y = top;
        }
        result.push(text);
      }
      return result;
    } finally {
      await task.destroy();
    }
  }

  const labels = {
    contact: /родител|представител|мам[аы]|пап[аы]|опекун|телефон|контакт|кто заполняет|мать|отец|родство/,
    birth: /рождени|^д\.?\s*р\.?$/,
    surname: /^фамилия( ребёнка| ребенка)?$/,
    name: /^(имя|фио|ф\.и\.о\.|фамилия и имя|фамилия,? имя|как зовут)/,
    diagnosis: /диагноз|заключени|пмпк/,
    goals: /запрос|цел[ьи]|ожидани|нужна помощь|хотите|хотим|задачи/,
    understands: /понима|инструкци|простые просьбы/,
    wants: /общени|коммуникаци|просит|желани|показывает|чего-то хочет|просьб/,
    allergy: /аллерг|неперенос|не переносит/,
    meds: /лекарств|препарат|приступ|медикамент|здоровь|судорог/,
    calm: /успока|спокойств|помогает|волнуется/,
    hard: /не любит|тяжело|трудн|сложн|расстро|боится|триггер|раздраж|страхи|пугает|сенсорн/,
    likes: /любит|любим|интерес|увлечени|нравится|поощрени/
  };
  const months = 'янв фев мар апр май июн июл авг сен окт ноя дек'.split(' ');
  function birth(text) {
    const match = text.toLowerCase().replace('мая', 'май').match(/(?:^|[^\d])(\d{1,2}|[а-яё]+)[./\s-]+((?:19|20)\d{2})(?!\d)/);
    if (!match) return;
    const m = Number(match[1]) || months.indexOf(match[1].slice(0, 3)) + 1;
    if (m >= 1 && m <= 12) return { m, y: Number(match[2]) };
  }

  window.readForms = async files => {
    const questions = new Map();
    for (const step of RY.CORE) {
      for (const q of step.questions) questions.set(q.id, { type: q.type, section: step.title });
    }
    const found = new Map();
    for (const file of files) {
      const texts = await pages(file);
      const contact = { name: '', role: '', phone: '' };
      const sources = [];
      let contactWhere;
      function add(q, value, quote, where) {
        if (!value || !questions.has(q)) return;
        const { type, section } = questions.get(q);
        if (type === 'multi') value = { v: [], note: value };
        if (type === 'single') value = { note: value };
        if (!found.has(q)) found.set(q, { q, value, quote, where, section });
      }
      texts.forEach((text, page) => {
        const lines = text.split(/[\r\n]+/).map(s => s.trim()).filter(Boolean);
        const where = file.name + (/\.pdf$/i.test(file.name) ? ', стр. ' + (page + 1) : '');
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i].replace(/^\d+[.)]\s*/, '');
          const parts = line.split(/\s*(?:[:?]|[–—]|\s-\s|\t)\s*/);
          const label = parts[0].toLowerCase();
          const q = Object.keys(labels).find(key => labels[key].test(label));
          if (!q) continue;
          let answer = line.slice(parts[0].length).replace(/^[\s:?–—-]+/, '').trim();
          let quote = lines[i];
          if (!answer && lines[i + 1] && !/[:?]/.test(lines[i + 1])) {
            answer = lines[++i];
            quote += ' ' + answer;
          }
          if (!answer || /^_+$/.test(answer)) continue;
          if (q === 'contact') {
            const phone = answer.match(/(?:\+?[78][\s()-]*)?(?:\d[\s()-]*){9}\d/);
            if (phone) contact.phone = phone[0];
            const role = /мама|мать|мамы|папа|отец|папы|опекун|бабушка|дедушка/i;
            const word = (quote.match(role) || [''])[0].toLowerCase();
            if (word) contact.role = word.startsWith('м') ? 'mom' : /^(п|отец)/.test(word) ? 'dad' : word === 'опекун' ? 'guardian' : 'other';
            const name = answer.replace(phone?.[0] || '', '').replace(role, '').replace(/^[\s,;()-]+|[\s,;()-]+$/g, '');
            if (/[а-яёa-z]/i.test(name)) contact.name = name;
            sources.push(quote);
            contactWhere ||= where;
          } else if (q === 'name') {
            const words = answer.split(/\s+/);
            const surnameFirst = /^ф/.test(label) && words.length > 1;
            add('name', words[surnameFirst ? 1 : 0], quote, where);
            if (surnameFirst || words.length === 2) add('surname', words[surnameFirst ? 0 : 1], quote, where);
          } else {
            add(q, q === 'birth' ? birth(answer) : answer, quote, where);
          }
        }
      });
      if (contact.name || contact.phone) add('contact', contact, sources.join(' · '), contactWhere);
    }
    return [...found.values()];
  };
})();
