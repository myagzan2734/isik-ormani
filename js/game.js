/* Pıtı'nın Işık Ormanı — oyun motoru */
(() => {
  'use strict';
  const C = window.CONTENT, A = window.ART, T = C.T;
  const $ = (s) => document.querySelector(s);
  const TOTAL = C.LEVELS.length;

  /* ---------------- kayıt (yalnızca bu cihazda) ---------------- */
  const KEY = 'isikOrmani.v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const P = Object.assign({ done: [], gallery: [], seenIntro: false }, load());
  // Bozuk ya da eski kayıt oyunu açılmaz hâle getirmesin
  P.done = Array.isArray(P.done) ? [...new Set(P.done)].filter((n) => Number.isInteger(n) && n >= 1 && n <= TOTAL) : [];
  P.gallery = Array.isArray(P.gallery) ? P.gallery.filter((g) => g && A.PICS[g.pic] && Array.isArray(g.fills)) : [];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { /* depolama kapalı */ } };
  const isDone = (n) => P.done.includes(n);
  const nextLevel = () => { for (let n = 1; n <= TOTAL; n++) if (!isDone(n)) return n; return null; };
  const unlocked = (n) => n === 1 || isDone(n) || isDone(n - 1);

  let runId = 0, soundOn = true, checkedIn = false, backFn = null;

  /* ---------------- gökyüzü ---------------- */
  (function sky() {
    const sky = document.querySelector('.sky');
    for (let i = 0; i < 45; i++) {
      const d = document.createElement('i'); d.className = 'star';
      d.style.left = Math.random() * 100 + '%'; d.style.top = Math.random() * 62 + '%';
      d.style.animationDelay = Math.random() * 3 + 's';
      const z = Math.random() < 0.2 ? 4 : 2; d.style.width = d.style.height = z + 'px';
      sky.appendChild(d);
    }
    for (let i = 0; i < 14; i++) {
      const fl = document.createElement('i'); fl.className = 'fly';
      fl.style.left = Math.random() * 100 + '%'; fl.style.top = 45 + Math.random() * 50 + '%';
      fl.style.animationDelay = Math.random() * 9 + 's'; fl.style.animationDuration = 7 + Math.random() * 6 + 's';
      sky.appendChild(fl);
    }
  })();
  const setLit = () => document.documentElement.style.setProperty('--lit', Math.round(P.done.length / TOTAL * 12));
  const updatePills = () => { $('#lanternCount').textContent = `${P.done.length}/${TOTAL}`; setLit(); };

  /* ---------------- ses efektleri ---------------- */
  let ac = null;
  function audio() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } }
    if (ac && ac.state !== 'running') ac.resume(); // iOS'ta arama sonrası 'interrupted' olabilir
    return ac;
  }
  function tone(fr, d = 0.35, type = 'sine', vol = 0.15, when = 0) {
    if (!soundOn || document.hidden) return; const a = audio(); if (!a) return;
    const t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = fr;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + 0.05);
  }
  const sfx = {
    yay() { [523, 659, 784, 1047].forEach((fr, i) => tone(fr, 0.32, 'triangle', 0.12, i * 0.09)); },
    soft() { tone(392, 0.22, 'sine', 0.09); tone(330, 0.3, 'sine', 0.08, 0.14); },
    pop() { tone(880, 0.12, 'triangle', 0.1); },
    twinkle() { [1319, 1568, 2093, 2637].forEach((fr, i) => tone(fr, 0.3, 'sine', 0.05, i * 0.08)); },
  };

  /* ---------------- seslendirme: cihazın kendi Türkçe sesi ----------------
   * Uygulama hiçbir ses kaydı içermez; cümleleri telefonun/tabletin kendi
   * konuşma motoru okur. Kadın sesi varsa o seçilir, büyükler panelinden değiştirilebilir.
   * Mağaza uygulamasında (Capacitor) cihaz sesine @capacitor-community/text-to-speech
   * eklentisiyle ulaşılır; çünkü Android'in uygulama içi tarayıcısında konuşma özelliği yoktur. */
  const CAP = window.Capacitor;
  const NATIVE = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
  const NTTS = NATIVE && CAP.Plugins ? CAP.Plugins.TextToSpeech : null;
  const PLATFORM = NATIVE && CAP.getPlatform ? CAP.getPlatform() : 'web';
  const HAS_WEB_TTS = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  const HAS_TTS = !!NTTS || HAS_WEB_TTS;
  const RATE = NTTS ? 0.9 : 0.86, PITCH = 1.12; // biraz yavaş ve hafif ince: yumuşak, sakin bir anlatım
  const FEMALE = /yelda|emel|filiz|seda|female|kadın|woman|google türkçe|google turkish/i;
  const MALE = /\b(ahmet|tolga|cem|male|erkek|man)\b/i;
  const bubble = $('#bubble'), pitiEl = $('#piti');
  let lastLine = '', speakTok = 0, voices = [], nativeTok = 0, nativeTr = true, nativeLoading = null, nativeTries = 0;
  const trSort = (list) => list.filter((v) => /^tr/i.test(v.lang)).sort((a, b) => score(b) - score(a));
  function loadVoices() {
    if (NTTS) {
      if (nativeLoading) return;
      nativeLoading = (async () => {
        let bound = false;
        try {
          // Android'de ses motoru uygulama açıldıktan biraz sonra hazır olur; hazır değilken bu çağrı hata verir
          const r = await NTTS.getSupportedVoices();
          // eklenti sesi listedeki sırasıyla (index) seçer; bu yüzden sırayı saklıyoruz
          voices = trSort((r.voices || []).map((v, i) => Object.assign({}, v, { index: i })));
          const s = await NTTS.isLanguageSupported({ lang: 'tr-TR' });
          nativeTr = !!s.supported || voices.length > 0;
          bound = true;
        } catch (e) { /* motor henüz hazır değil */ }
        nativeLoading = null;
        if (!bound && nativeTries++ < 20) setTimeout(loadVoices, 1000); // hazır olana kadar tekrar dene
        if (window.__onVoices) window.__onVoices();
      })();
      return;
    }
    if (!HAS_WEB_TTS) return;
    // kadın sesleri ve cihaz içi (internetsiz) sesler öne
    voices = trSort(speechSynthesis.getVoices());
  }
  function score(v) { return (FEMALE.test(v.name) ? 4 : 0) - (MALE.test(v.name) ? 4 : 0) + (v.localService ? 1 : 0); }
  function currentVoice() {
    if (!voices.length && !NTTS) loadVoices();
    return voices.find((v) => v.voiceURI === P.voiceURI) || voices[0] || null;
  }
  loadVoices();
  if (!NTTS && HAS_WEB_TTS && speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', loadVoices);

  // Uzun metni cümlelere böler: bazı tarayıcılar uzun konuşmayı yarıda keser
  const sentences = (t) => (t.match(/[^.!?…]+[.!?…]*[”"']?/g) || [t]).map((s) => s.trim()).filter(Boolean);
  function speakNative(text, onEnd) {
    if (!nativeTr) return false; // cihazda Türkçe ses yok: yazı ekranda kalır
    const v = currentVoice(), my = ++nativeTok;
    (async () => {
      try {
        for (const part of sentences(text)) {
          if (my !== nativeTok) return;
          const opt = { text: part, lang: (v && v.lang) || 'tr-TR', rate: RATE, pitch: PITCH, volume: 1, category: 'playback' };
          if (v) opt.voice = v.index;
          await NTTS.speak(opt);
        }
      } catch (e) { /* durduruldu ya da hata: yine de devam */ }
      if (my === nativeTok && onEnd) onEnd();
    })();
    return true;
  }
  function speakTTS(text, onEnd) {
    if (NTTS) return speakNative(text, onEnd);
    const v = currentVoice();
    if (!HAS_WEB_TTS || !v) return false;
    try {
      speechSynthesis.cancel();
      const parts = sentences(text);
      parts.forEach((p, i) => {
        const u = new SpeechSynthesisUtterance(p);
        u.voice = v; u.lang = v.lang || 'tr-TR'; u.rate = RATE; u.pitch = PITCH;
        if (i === parts.length - 1 && onEnd) { u.onend = onEnd; u.onerror = onEnd; }
        speechSynthesis.speak(u);
      });
      return true;
    } catch (e) { return false; }
  }
  const stopTTS = () => {
    try {
      if (NTTS) { nativeTok++; NTTS.stop().catch(() => {}); }
      else if (HAS_WEB_TTS) speechSynthesis.cancel();
    } catch (e) { /* yok */ }
  };

  function say(text, cb) {
    text = C.norm(text);
    lastLine = text; bubble.textContent = text;
    const tok = ++speakTok; let fired = false;
    const fin = () => { if (fired || tok !== speakTok) return; fired = true; pitiEl.classList.remove('talk'); if (cb) cb(); };
    pitiEl.classList.add('talk');
    const spoke = soundOn && !document.hidden && speakTTS(text, fin); // arka plandayken konuşma
    if (!spoke) stopTTS();
    // Güvenlik: konuşma bitti haberi gelmezse oyun yine devam etsin
    setTimeout(fin, spoke ? 3000 + text.length * 110 : 900 + text.length * 45);
  }
  function replay() { sfx.pop(); if (soundOn) speakTTS(lastLine); }
  $('#replayBtn').addEventListener('click', replay);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopTTS(); });

  /* ---------------- yardımcılar ---------------- */
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.random() * a.length | 0];
  function sparkle(x, y, n = 8) {
    for (let i = 0; i < n; i++) {
      const s = document.createElement('div'); s.className = 'sparkle';
      s.textContent = ['✨', '⭐', '💛'][i % 3];
      s.style.left = x - 14 + 'px'; s.style.top = y - 14 + 'px';
      s.style.setProperty('--dx', Math.random() * 160 - 80 + 'px'); s.style.animationDelay = i * 40 + 'ms';
      document.body.appendChild(s); setTimeout(() => s.remove(), 1600);
    }
  }
  const sparkleAt = (el, n) => { const r = el.getBoundingClientRect(); sparkle(r.left + r.width / 2, r.top + r.height / 2, n); };
  function choiceButtons(container, items) {
    container.innerHTML = '';
    const btns = items.map((it) => {
      const b = document.createElement('button'); b.className = 'choice';
      b.innerHTML = `<span class="ic">${it.icon}</span><span class="lb">${it.label}</span>`;
      b.addEventListener('click', () => { if (b.disabled) return; it.onPick(b, btns); });
      container.appendChild(b); return b;
    });
    return btns;
  }
  const lockAll = (btns) => btns.forEach((b) => { b.disabled = true; });

  const scenes = [...document.querySelectorAll('.scene')];
  function show(id, back) {
    runId++;
    scenes.forEach((s) => { s.hidden = s.id !== id; });
    backFn = back || null;
    $('#backBtn').hidden = !backFn;
    $('#stage').scrollTop = 0;
  }
  $('#backBtn').addEventListener('click', () => { if (backFn) { sfx.pop(); backFn(); } });

  /* ---------------- ana sayfa ---------------- */
  $('#heroPiti').innerHTML = A.piti();
  $('#piti').innerHTML = A.piti();
  $('#bookIc').innerHTML = A.icon('color');
  $('#finalBadge').innerHTML = A.piti();
  function goHome() {
    show('s-home'); stopTTS();
    speakTok++; // yarım kalan cümlenin devamı (ör. haritaya geçiş) çalışmasın
    pitiEl.classList.remove('talk');
    lastLine = bubble.textContent = 'Merhaba! Ben Pıtı.';
  }
  $('#playBtn').addEventListener('click', () => { audio(); loadVoices(); sfx.twinkle(); if (!checkedIn) checkin(); else goMap(); });
  $('#bookBtn').addEventListener('click', () => { audio(); loadVoices(); sfx.pop(); openBook(true); });

  function checkin() {
    show('s-checkin', goHome);
    const opts = [['mutlu', 'Mutlu'], ['heyecanli', 'Heyecanlı'], ['uzgun', 'Üzgün'], ['kizgin', 'Kızgın'], ['korkmus', 'Korkmuş']];
    const btns = choiceButtons($('#checkinChoices'), opts.map(([k, t]) => ({ icon: A.face(k), label: t, onPick: (b) => {
      lockAll(btns); b.classList.add('yes'); sfx.pop(); sparkleAt(b, 6); checkedIn = true;
      say(T.checkinR[k], () => goMap());
    } })));
    say(T.checkinQ);
  }

  /* ---------------- harita ---------------- */
  const ZIG = ['flex-start', 'center', 'flex-end', 'center', 'flex-start'];
  function goMap() {
    show('s-map', goHome); updatePills();
    const nx = nextLevel();
    const map = $('#map'); map.innerHTML = '';
    let currentEl = null;
    C.CHAPTERS.forEach((ch, c) => {
      const sec = document.createElement('section');
      sec.className = 'chapter' + (unlocked(c * 5 + 1) ? '' : ' locked');
      sec.style.setProperty('--tint', ch.tint);
      sec.innerHTML = `<div class="ch-head"><span>${c + 1}. Bölüm</span><b>${ch.name}</b></div><div class="trail"></div>`;
      const trail = sec.querySelector('.trail');
      C.LEVELS.filter((L) => L.chapter === c).forEach((L) => {
        const row = document.createElement('div'); row.className = 'node-row';
        row.style.justifyContent = ZIG[L.pos]; row.style.padding = '0 8%';
        const b = document.createElement('button');
        const done = isDone(L.n), cur = L.n === nx, open = unlocked(L.n);
        b.className = 'node' + (done ? ' done' : cur ? ' current' : open ? '' : ' locked');
        b.disabled = !open;
        b.setAttribute('aria-label', `${L.n}. fener, ${C.TYPES[L.type]}${done ? ', yandı' : ''}`);
        b.innerHTML = `${L.n}<span class="badge-ic">${A.icon(L.type)}</span>${cur ? `<span class="here">${A.piti()}</span>` : ''}`;
        b.addEventListener('click', () => { sfx.pop(); startLevel(L.n); });
        row.appendChild(b); trail.appendChild(row);
        if (cur) currentEl = b;
      });
      map.appendChild(sec);
    });
    requestAnimationFrame(() => { if (currentEl) currentEl.scrollIntoView({ block: 'center' }); });
    if (!P.seenIntro) { P.seenIntro = true; save(); say(T.mapFirst); }
    else if (nx === null) say(T.mapAllDone);
    else if (C.LEVELS[nx - 1].pos === 0) say(C.CHAPTERS[C.LEVELS[nx - 1].chapter].welcome);
    else say(T.mapPick);
  }

  let curLevel = null;
  function startLevel(n) {
    curLevel = C.LEVELS[n - 1];
    const c = curLevel.chapter;
    ({ emotion: runEmotion, breath: runBreath, memory: runMemory, share: runShare, color: () => openColor(c, { mode: 'level' }) })[curLevel.type](c);
  }

  function finishLevel(who, mood = 'mutlu') {
    const L = curLevel, fresh = !isDone(L.n);
    if (fresh) { P.done.push(L.n); save(); }
    updatePills();
    show('s-reward');
    $('#rewardFriend').innerHTML = who === 'piti' ? A.piti('char') : A.character(who, mood);
    sfx.yay(); setTimeout(sfx.twinkle, 400);
    sparkleAt($('.reward-lantern'), 14);
    const my = runId;
    say(pick(T.reward), () => {
      if (my !== runId) return;
      if (fresh && L.pos === 4) chapterEnd(L.chapter);
      else goMap();
    });
  }

  function chapterEnd(c) {
    show('s-chapter', goMap);
    const nb = $('#chapterNextBtn'); nb.hidden = true;
    const btns = choiceButtons($('#chapterChoices'), Object.keys(C.TYPES).map((k) => ({ icon: A.icon(k), label: C.TYPES[k], onPick: (b) => {
      lockAll(btns); b.classList.add('yes'); sfx.twinkle(); sparkleAt(b, 6);
      if (c === C.CHAPTERS.length - 1) say(T.chapterR[k], finale);
      else say(T.chapterR[k], () => say(T.chapterNext, () => { nb.hidden = false; }));
    } })));
    say(T.chapterQ);
  }
  $('#chapterNextBtn').addEventListener('click', () => { sfx.twinkle(); goMap(); });
  function finale() {
    show('s-final', goMap); updatePills();
    sfx.yay(); setTimeout(sfx.twinkle, 500);
    setTimeout(() => sparkleAt($('#finalBadge'), 20), 200);
    say(T.final);
  }
  $('#finalMapBtn').addEventListener('click', () => { sfx.pop(); goMap(); });

  /* ---------------- 1) Duygu Ağacı ---------------- */
  function sameGroup(a, b) { return C.EMO_GROUPS.some((g) => g.includes(a) && g.includes(b)); }
  function runEmotion(c) {
    show('s-emotion', goMap);
    const my = runId, cfg = C.EMO_CH[c];
    const wrap = $('#emoFriendWrap'), friend = $('#emoFriend');
    let k = 0, lastWho = 'tavsan';
    const draw = (who, mood, cheer) => { friend.innerHTML = A.character(who, mood); friend.classList.toggle('cheer', !!cheer); };
    next();
    function next() {
      if (my !== runId) return;
      wrap.querySelectorAll('.heart').forEach((e) => e.remove());
      if (k >= cfg.scen.length) return finishLevel(lastWho);
      const sc = C.SCEN[cfg.scen[k++]]; lastWho = sc.who; feel(sc);
    }
    function feel(sc) {
      const name = C.CHARS[sc.who].name;
      draw(sc.who, cfg.faces ? sc.emo : 'neutral');
      $('#emoQ').textContent = `${name} nasıl hissediyor?`;
      // Çeldiriciler ne doğru cevaba ne de birbirine benzesin
      const others = [];
      for (const e of shuffle(cfg.pool)) {
        if (others.length >= cfg.opts - 1) break;
        if (e === sc.emo || sameGroup(e, sc.emo) || others.some((o) => sameGroup(o, e))) continue;
        others.push(e);
      }
      let missed = 0;
      $('#emoChoices').classList.toggle('four', cfg.opts === 4);
      const btns = choiceButtons($('#emoChoices'), shuffle([sc.emo, ...others]).map((e) => ({ icon: A.face(e), label: C.EMO[e], onPick: (b) => {
        if (e === sc.emo) {
          lockAll(btns); b.classList.add('yes'); sfx.yay(); sparkleAt(b, 8);
          draw(sc.who, sc.emo);
          say(sc.yes, () => my === runId && help(sc));
        } else {
          b.classList.add('nope'); b.disabled = true; sfx.soft(); missed++;
          draw(sc.who, sc.emo);
          say(missed === 1 ? sc.hint : T.emoMiss2);
        }
      } })));
      say(T.emoAsk(sc, cfg.faces));
    }
    function help(sc) {
      $('#emoQ').textContent = 'Ne yapalım?';
      const btns = choiceButtons($('#emoChoices'), shuffle(sc.helps).map((hp) => ({ icon: hp.i, label: hp.t, onPick: (b) => {
        if (hp.ok) {
          lockAll(btns); b.classList.add('yes'); sfx.yay(); sparkleAt(friend, 10);
          draw(sc.who, 'mutlu', true);
          const hr = document.createElement('div'); hr.className = 'heart'; hr.textContent = '💛'; wrap.appendChild(hr);
          say(T.emoKind(hp), () => setTimeout(next, 300));
        } else {
          b.classList.add('nope'); b.disabled = true; sfx.soft(); say(hp.r);
        }
      } })));
      say(sc.q);
    }
  }

  /* ---------------- 2) Nefes Balonu ---------------- */
  const BALLOON = ['#ff8fa3', '#7ec8ff', '#9be59b', '#ffb86b', '#c9a3ff'];
  function runBreath(c) {
    show('s-breath', goMap);
    const my = runId, b = C.BREATH[c];
    const balloon = $('#balloon'), label = $('#breathLabel'), num = $('#breathN'), dots = $('#breathDots'), fr = $('#breathFriend');
    let done = 0, state = 'idle', prog = 0, valid = false, last = performance.now(), finished = false;
    const moodFor = () => { const q = done / b.cycles; return q < 0.34 ? b.mood : q < 0.67 ? 'neutral' : 'sakin'; };
    const drawF = (mood, cheer) => { fr.innerHTML = A.character(b.who, mood); fr.classList.toggle('cheer', !!cheer); };
    drawF(b.mood);
    balloon.style.setProperty('--bal', BALLOON[c % BALLOON.length]);
    num.textContent = ''; label.textContent = 'Balona bas ve basılı tut';
    dots.innerHTML = Array.from({ length: b.cycles }, () => '<i class="dot"></i>').join('');
    balloon.style.transform = 'scale(1)';
    say(T.breathIntro(b, c));

    const down = (e) => {
      if (my !== runId || finished) return;
      e.preventDefault();
      if (state !== 'in') {
        state = 'in'; valid = false; label.textContent = 'Burnundan nefes al…';
        tone(392, 0.6, 'sine', 0.05); tone(494, 0.6, 'sine', 0.04, 0.25); say(T.breathIn);
      }
    };
    const up = () => {
      if (my !== runId || state !== 'in') return;
      valid = prog >= 0.72; state = 'out';
      if (valid) { label.textContent = 'Yavaşça üfle…'; tone(494, 0.8, 'sine', 0.04); tone(392, 0.9, 'sine', 0.04, 0.35); say(T.breathOut); }
      else { label.textContent = 'Biraz daha uzun tut'; say(T.breathShort); }
    };
    balloon.onpointerdown = down;
    balloon.onkeydown = (e) => { if (e.key === ' ' || e.key === 'Enter') down(e); };
    balloon.onkeyup = (e) => { if (e.key === ' ' || e.key === 'Enter') up(); };
    balloon.oncontextmenu = (e) => e.preventDefault();
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    const cleanup = () => { window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };

    function frame(now) {
      if (my !== runId) { cleanup(); return; }
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (state === 'in') prog = Math.min(1, prog + dt / b.hold);
      if (state === 'out') prog = Math.max(0, prog - dt / (b.hold + 0.5));
      balloon.style.transform = `scale(${1 + prog * 0.85})`;
      num.textContent = state === 'in' ? Math.min(Math.ceil(b.hold), Math.floor(prog * b.hold) + 1) : '';
      if (state === 'out' && prog === 0) {
        state = 'idle';
        if (valid) {
          done++; dots.children[done - 1].classList.add('on'); sfx.pop(); sparkleAt(dots.children[done - 1], 4);
          if (done >= b.cycles) {
            finished = true; cleanup();
            drawF(b.endMood || 'mutlu', true); label.textContent = 'Sakinleşti';
            say(b.end, () => finishLevel(b.who, b.endMood || 'mutlu'));
            return;
          }
          drawF(moodFor());
          label.textContent = 'Balona bas ve basılı tut';
          say(done === b.cycles - 1 ? T.breathLast : T.breathAgain);
        } else label.textContent = 'Balona bas ve basılı tut';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame((t) => { last = t; frame(t); });
  }

  /* ---------------- 3) Işık Şarkısı ---------------- */
  const MUSH = [{ c: '#ff6b6b', f: 523, n: 'kırmızı' }, { c: '#ffd23f', f: 659, n: 'sarı' }, { c: '#5fd38d', f: 784, n: 'yeşil' },
    { c: '#5aa9ff', f: 1047, n: 'mavi' }, { c: '#c084ff', f: 1319, n: 'mor' }];
  function runMemory(c) {
    show('s-memory', goMap);
    const my = runId, cfg = C.MEMORY[c], lens = cfg.lens;
    const box = $('#mushrooms'), q = $('#memQ'), prog = $('#memProg');
    $('#memFriend').innerHTML = A.character('baykus', 'mutlu');
    let round = 0, seq = [], pos = 0, miss = 0, locked = true;
    box.innerHTML = ''; box.style.setProperty('--cols', cfg.n);
    const els = MUSH.slice(0, cfg.n).map((m, i) => {
      const b = document.createElement('button'); b.className = 'mush'; b.style.setProperty('--c', m.c);
      b.setAttribute('aria-label', m.n + ' mantar');
      b.innerHTML = '<span class="cap"></span><span class="stem"></span>';
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(i); });
      b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(i); } });
      box.appendChild(b); return b;
    });
    const flash = (i, ms = 420) => { els[i].classList.add('on'); tone(MUSH[i].f, 0.45, 'triangle', 0.13); setTimeout(() => els[i].classList.remove('on'), ms); };
    const drawProg = () => { prog.innerHTML = seq.map((_, j) => `<i class="${j < pos ? 'on' : ''}"></i>`).join(''); };
    const clearHint = () => els.forEach((e) => e.classList.remove('hint'));
    const intro = c === 0 ? T.memIntroFirst : (C.MEMORY[c - 1].n < cfg.n ? T.memIntroMore : T.memIntro);
    q.textContent = 'İyi dinle, iyi bak';
    say(intro, () => my === runId && newSeq());

    function newSeq() {
      const len = lens[round]; seq = [];
      while (seq.length < len) { const k = Math.random() * cfg.n | 0; if (seq.length && seq[seq.length - 1] === k) continue; seq.push(k); }
      miss = 0; play();
    }
    function play() {
      locked = true; clearHint(); pos = 0; drawProg(); q.textContent = 'İyi dinle, iyi bak';
      seq.forEach((k, j) => setTimeout(() => { if (my === runId) flash(k); }, 700 + j * 800));
      setTimeout(() => {
        if (my !== runId) return;
        locked = false; q.textContent = 'Şimdi sıra sende!'; say(T.memYour);
        if (miss >= 2) els[seq[0]].classList.add('hint');
      }, 700 + seq.length * 800);
    }
    function tap(i) {
      if (my !== runId) return;
      flash(i, 300);
      if (locked) return;
      clearHint();
      if (i === seq[pos]) {
        pos++; drawProg();
        if (pos === seq.length) {
          locked = true; round++; sfx.yay(); sparkleAt(box, 10); q.textContent = 'Harika!';
          if (round >= lens.length) say(T.memDone, () => finishLevel('baykus'));
          else say(lens[round] > lens[round - 1] ? T.memLonger : T.memAnother, () => my === runId && newSeq());
        } else if (miss >= 2) els[seq[pos]].classList.add('hint');
      } else {
        locked = true; miss++; sfx.soft(); q.textContent = 'Bir daha dinleyelim';
        say(miss >= 2 ? T.memMiss2 : T.memMiss1, () => my === runId && play());
      }
    }
  }

  /* ---------------- 4) Paylaşım Sofrası ---------------- */
  function runShare(c) {
    show('s-share', goMap);
    const my = runId, cfg = C.SHARE[c], N = cfg.friends.length;
    let basket = cfg.n, counts = Array(N).fill(0), finished = false;
    const basketEl = $('#basket'), platesEl = $('#plates');
    platesEl.className = 'plates' + (N === 4 ? ' four' : '');
    platesEl.innerHTML = '';
    const plates = cfg.friends.map((who, idx) => {
      const p = document.createElement('div'); p.className = 'plate';
      p.innerHTML = `<div class="who"></div><button class="dish" aria-label="${C.CHARS[who].name} tabağına koy"></button><div class="cnt">0</div>`;
      p.querySelector('.dish').addEventListener('click', (e) => { if (e.target.closest('.berry')) return; add(idx); });
      platesEl.appendChild(p); return p;
    });
    render();
    say(T.shareIntro(cfg, c));

    function add(idx) {
      if (my !== runId || finished) return;
      if (basket === 0) { sfx.soft(); say(T.shareEmpty); return; }
      basket--; counts[idx]++; tone(620 + counts[idx] * 50, 0.15, 'triangle', 0.11);
      render();
      // Son parça konduğunda sonuç hemen belli olur; hızlı fazladan dokunuş kutlamayı kesmesin
      const fair = basket === 0 && counts.every((x) => x === counts[0]);
      if (fair) finished = true;
      say(C.SAYI[counts[idx]], fair ? celebrate : check);
    }
    function remove(idx) {
      if (my !== runId || finished || counts[idx] === 0) return;
      counts[idx]--; basket++; tone(440, 0.15, 'sine', 0.09);
      render(); if (counts[idx] > 0) say(C.SAYI[counts[idx]]);
    }
    function render() {
      basketEl.innerHTML = basket ? Array.from({ length: basket }, () => A.item(cfg.item)).join('') : '<span class="empty">Sepet boş</span>';
      const max = Math.max(...counts), allEq = counts.every((x) => x === counts[0]);
      plates.forEach((p, idx) => {
        const mood = counts[idx] < max ? 'uzgun' : max === 0 ? 'neutral' : 'mutlu';
        p.querySelector('.who').innerHTML = A.character(cfg.friends[idx], mood);
        const dish = p.querySelector('.dish'); dish.innerHTML = '';
        for (let k = 0; k < counts[idx]; k++) {
          const b = document.createElement('span'); b.className = 'berry'; b.innerHTML = A.item(cfg.item);
          b.setAttribute('role', 'button'); b.setAttribute('aria-label', 'Geri al');
          b.addEventListener('click', (e) => { e.stopPropagation(); remove(idx); });
          dish.appendChild(b);
        }
        p.querySelector('.cnt').textContent = counts[idx];
        p.classList.toggle('fair', basket === 0 && allEq);
      });
    }
    function check() {
      if (my !== runId || finished || basket !== 0) return;
      sfx.soft(); say(T.shareUnfair);
    }
    function celebrate() {
      if (my !== runId) return;
      sfx.yay(); sparkleAt(platesEl, 14);
      say(T.shareDone(cfg), () => my === runId && finishLevel(cfg.friends[0]));
    }
  }

  /* ---------------- 5) Boyama ---------------- */
  let colorIdx = 0;
  function openColor(pi, opts) {
    const fromBook = opts.mode === 'book';
    show('s-color', fromBook ? () => openBook(false) : goMap);
    const my = runId, pic = A.PICS[pi];
    const fills = opts.fills ? opts.fills.slice() : pic.regions.map(() => '#ffffff');
    const hist = [];
    let finished = false; // "Bitti"den sonra dokunuşlar kutlamayı kesmesin
    const canvas = $('#canvas'), doneBtn = $('#colorDoneBtn');
    canvas.innerHTML = A.picture(pi, fills);
    const colored = () => fills.filter((x) => x !== '#ffffff').length;
    const refresh = () => { doneBtn.hidden = colored() < Math.min(3, fills.length); };
    refresh();

    const pal = $('#palette'); pal.innerHTML = '';
    C.COLORS.forEach((col, i) => {
      const b = document.createElement('button'); b.className = 'sw' + (i === colorIdx ? ' on' : '');
      b.style.setProperty('--c', col.c); b.setAttribute('aria-label', col.n);
      b.addEventListener('click', () => { if (finished) return; colorIdx = i; pal.querySelectorAll('.sw').forEach((s, k) => s.classList.toggle('on', k === i)); tone(700 + i * 40, 0.12, 'triangle', 0.08); say(col.n); });
      pal.appendChild(b);
    });
    canvas.onclick = (e) => {
      const r = e.target.closest('.rg'); if (!r || finished || my !== runId) return;
      const i = +r.dataset.i, col = C.COLORS[colorIdx].c;
      if (fills[i] === col) return;
      hist.push([i, fills[i]]); fills[i] = col; r.setAttribute('fill', col);
      tone(520 + (i % 6) * 60, 0.14, 'sine', 0.08); refresh();
    };
    $('#undoBtn').onclick = () => {
      if (finished) return;
      const h = hist.pop(); if (!h) return;
      fills[h[0]] = h[1]; canvas.querySelector(`.rg[data-i="${h[0]}"]`).setAttribute('fill', h[1]); sfx.pop(); refresh();
    };
    doneBtn.onclick = () => {
      if (my !== runId || finished) return;
      finished = true; doneBtn.hidden = true;
      const id = opts.galleryId || Date.now();
      P.gallery = P.gallery.filter((g) => g.id !== id);
      P.gallery.unshift({ id, pic: pi, fills: fills.slice() });
      P.gallery = P.gallery.slice(0, 40); save();
      sfx.yay(); sparkleAt(canvas, 14);
      say(T.colorDone, () => { if (my !== runId) return; if (fromBook) openBook(false); else finishLevel('piti'); });
    };
    say(C.PICS[pi].prompt);
  }

  function openBook(intro) {
    show('s-book', goHome);
    const grid = $('#bookPics'); grid.innerHTML = '';
    A.PICS.forEach((_, i) => {
      const b = document.createElement('button'); b.className = 'book-card';
      b.innerHTML = `${A.picture(i)}<span>${C.PICS[i].title}</span>`;
      b.addEventListener('click', () => { sfx.pop(); openColor(i, { mode: 'book' }); });
      grid.appendChild(b);
    });
    const gal = $('#bookGallery'); gal.innerHTML = '';
    $('#galleryH').hidden = !P.gallery.length;
    P.gallery.forEach((g) => {
      const b = document.createElement('button'); b.className = 'book-card';
      b.setAttribute('aria-label', C.PICS[g.pic].title + ' resmim');
      b.innerHTML = A.picture(g.pic, g.fills);
      b.addEventListener('click', () => { sfx.pop(); openColor(g.pic, { mode: 'book', fills: g.fills, galleryId: g.id }); });
      gal.appendChild(b);
    });
    if (intro) say(T.bookIntro);
  }

  /* ---------------- ses aç/kapa ---------------- */
  $('#soundBtn').addEventListener('click', () => {
    soundOn = !soundOn;
    $('#waves').style.display = soundOn ? '' : 'none';
    $('#soundBtn').setAttribute('aria-label', soundOn ? 'Sesi kapat' : 'Sesi aç');
    if (!soundOn) { stopTTS(); }
  });

  /* ---------------- ebeveyn kapısı + panel ---------------- */
  const gate = $('#gate'), panel = $('#parentPanel');
  $('#parentBtn').addEventListener('click', () => {
    const a = 11 + (Math.random() * 18 | 0), b = 6 + (Math.random() * 9 | 0), ans = a + b;
    $('#gateQ').textContent = `${a} + ${b} = ?`;
    const opts = shuffle([ans, ans + 10, ans - 3, ans + 2].filter((v, i, arr) => arr.indexOf(v) === i));
    const box = $('#gateOpts'); box.innerHTML = '';
    opts.forEach((v) => {
      const btn = document.createElement('button'); btn.textContent = v;
      btn.addEventListener('click', () => { gate.hidden = true; if (v === ans) openPanel(); });
      box.appendChild(btn);
    });
    gate.hidden = false;
  });
  $('#gateClose').addEventListener('click', () => { gate.hidden = true; });
  function openPanel() {
    $('#ppProgress').textContent = `Yanan fener: ${P.done.length} / ${TOTAL}. Kayıtlı resim: ${P.gallery.length}.`;
    $('#resetConfirm').hidden = true; $('#resetBtn').hidden = false;
    fillVoices();
    panel.hidden = false; $('#closeParent').focus();
  }
  function fillVoices() {
    loadVoices();
    const sel = $('#voiceSel'), note = $('#voiceNote'), cur = currentVoice();
    sel.innerHTML = voices.map((v) => `<option value="${v.voiceURI.replace(/"/g, '&quot;')}">${v.name}${FEMALE.test(v.name) ? ' (kadın)' : ''}</option>`).join('');
    if (cur) sel.value = cur.voiceURI;
    sel.disabled = !voices.length;
    $('#voiceTest').disabled = NTTS ? !nativeTr : !voices.length;
    const noTr = NTTS ? !nativeTr : !voices.length;
    $('#voiceInstall').hidden = !(PLATFORM === 'android' && noTr);
    note.textContent = !HAS_TTS
      ? 'Bu tarayıcı konuşma özelliğini desteklemiyor. Yazılar ekranda görünür; çocuğa siz okuyabilirsiniz.'
      : noTr
        ? 'Bu cihazda Türkçe ses bulunamadı. iPhone/iPad: Ayarlar → Erişilebilirlik → Seslendirilen İçerik → Sesler → Türkçe. Android: Ayarlar → Metin okuma çıkışı → Türkçe ses verisini yükleyin.'
        : 'Ses listesi cihaza göre değişir. “(kadın)” yazmayan seslerin cinsiyetini cihaz bildirmiyor olabilir; Dinle düğmesiyle deneyebilirsiniz.';
  }
  window.__onVoices = () => { if (!panel.hidden) fillVoices(); };
  $('#voiceInstall').addEventListener('click', () => { if (NTTS) NTTS.openInstall().catch(() => {}); });
  $('#voiceSel').addEventListener('change', (e) => { P.voiceURI = e.target.value; save(); speakTTS('Merhaba! Ben Pıtı.'); });
  $('#voiceTest').addEventListener('click', () => { speakTTS('Merhaba! Ben Pıtı, küçük bir ateşböceğiyim.'); });
  if (!NTTS && HAS_WEB_TTS && speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', () => { if (!panel.hidden) fillVoices(); });
  $('#closeParent').addEventListener('click', () => { panel.hidden = true; });
  $('#resetBtn').addEventListener('click', () => { $('#resetBtn').hidden = true; $('#resetConfirm').hidden = false; });
  $('#resetNo').addEventListener('click', () => { $('#resetBtn').hidden = false; $('#resetConfirm').hidden = true; });
  $('#resetYes').addEventListener('click', () => {
    P.done = []; P.gallery = []; P.seenIntro = false; save(); updatePills();
    panel.hidden = true; goHome();
  });
  [gate, panel].forEach((o) => o.addEventListener('click', (e) => { if (e.target === o) o.hidden = true; }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { gate.hidden = true; panel.hidden = true; } });

  /* Android geri tuşu (MainActivity çağırır): oyun içinde bir adım geri gider.
   * false dönerse ana sayfadayız demektir; uygulama arka plana alınır. */
  window.__back = () => {
    if (!gate.hidden || !panel.hidden) { gate.hidden = true; panel.hidden = true; return true; }
    if (backFn) { sfx.pop(); backFn(); return true; }
    return $('#s-home').hidden; // ödül ekranında geri tuşu bir şey yapmaz
  };

  updatePills();
  // geliştirme ve test için
  window.__game = { P, startLevel, goMap, openBook, say };
})();
