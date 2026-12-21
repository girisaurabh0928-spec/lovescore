 (() => {
  'use strict';
  const $ = id => document.getElementById(id);

  // [name, symbol, element], starting at Capricorn
  const SIGNS = [
    ['Capricorn','♑','earth'], ['Aquarius','♒','air'], ['Pisces','♓','water'],
    ['Aries','♈','fire'], ['Taurus','♉','earth'], ['Gemini','♊','air'],
    ['Cancer','♋','water'], ['Leo','♌','fire'], ['Virgo','♍','earth'],
    ['Libra','♎','air'], ['Scorpio','♏','water'], ['Sagittarius','♐','fire']
  ];
  // First day of the next sign in each month, Jan to Dec
  const CUTS = [20,19,21,20,21,21,23,23,23,23,22,22];

  const QUIZ = [
    ['What’s your texting vibe?', ['Instant replies, no games', 'Memes at 2 a.m.', 'Voice notes only', 'Three to five business days']],
    ['Pick your ideal date', ['Coffee and a long walk', 'Concert night', 'Cooking at home', 'Spontaneous road trip']],
    ['Your secret red flag?', ['I reread old chats', 'I get jealous quietly', 'I vanish when busy', 'I’m always “5 minutes away”']]
  ];

  const TYPES = ['The Slow-Burn Soulmates', 'The Chaos Duo', 'The Golden Hour Couple', 'The Magnetic Opposites', 'The Comfort Crush', 'The Main Character Pair'];
  const GREEN = ['You make each other laugh on bad days.', 'Honesty comes easily between you.', 'You hype each other’s goals.', 'Silence never feels awkward.', 'You both remember the little things.'];
  const RED = ['Both waiting for the other to text first.', 'Stealing fries and denying it.', '“I’m fine” becomes a full series.', 'Competitive over tiny games.', 'Plans made, then naps happen.'];
  const FORECAST = ['Spring 2027 favors a bold first move.', 'Summer 2027 brings a memory worth keeping.', '2027 rewards one honest conversation.', 'Late 2027 turns flirting into something clearer.', 'A surprise plan in 2027 changes the mood.'];

  let me, crush, step = 0;

  function zodiac(value) {
    if (!value) return null;
    const [, m, d] = value.split('-').map(Number);
    return SIGNS[d < CUTS[m - 1] ? m - 1 : m % 12];
  }

  function hash(text) {
    let h = 2166136261;
    for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 16777619);
    return h >>> 0;
  }

  function show(name) {
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === 's-' + name));
    $('adLarge').hidden = !(name === 'scan' || name === 'result');
    $('sheet').hidden = true;
    scrollTo(0, 0);
  }

  // Step 1: inputs and live badges
  [['d1','z1'], ['d2','z2']].forEach(([input, badge]) => {
    const today = new Date();
    $(input).max = new Date(today - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    $(input).min = '1900-01-01';
    ['input', 'change'].forEach(type => $(input).addEventListener(type, () => {
      const z = zodiac($(input).value);
      $(badge).textContent = z ? `${z[1]} ${z[0]}` : 'Sign';
    }));
  });

  $('form').addEventListener('submit', e => {
    e.preventDefault();
    const read = (n, d) => ({ name: $(n).value.trim(), date: $(d).value, sign: zodiac($(d).value) });
    me = read('n1', 'd1');
    crush = read('n2', 'd2');
    const valid = p => p.name && p.sign && p.date >= $('d1').min && p.date <= $('d1').max;
    if (!valid(me) || !valid(crush)) {
      $('error').textContent = 'Add both names and two real birthdays to continue.';
      return;
    }
    $('error').textContent = '';
    step = 0;
    renderQuestion();
    show('quiz');
  });

  // Step 2: quiz
  function renderQuestion() {
    const [title, options] = QUIZ[step];
    const box = $('question');
    $('count').textContent = `${step + 1} of ${QUIZ.length}`;
    $('bar').style.width = `${(step + 1) / QUIZ.length * 100}%`;
    box.innerHTML = '';
    const heading = document.createElement('h2');
    heading.textContent = title;
    box.append(heading);

    let locked = false;
    options.forEach(text => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'option glass';
      button.textContent = text;
      button.onclick = () => {
        if (locked) return;
        locked = true;
        button.classList.add('picked');
        const current = step;
        setTimeout(() => {
          if (step !== current || !box.contains(button)) return;
          if (++step < QUIZ.length) renderQuestion();
          else scan();
        }, 300);
      };
      box.append(button);
    });
    // Restart the slide animation
    box.style.animation = 'none';
    void box.offsetWidth;
    box.style.animation = '';
  }

  $('back').onclick = () => {
    if (step === 0) { $('question').innerHTML = ''; show('input'); }
    else { step--; renderQuestion(); }
  };

  // Step 3: scanner
  function scan() {
    show('scan');
    setTimeout(result, 3000);
  }

  // Step 4: result (same pair gives the same result, in either order)
  function result() {
    const key = [me, crush].map(p => `${p.name.toLowerCase()}|${p.sign[0]}`).sort().join('+');
    const score = 66 + hash(key) % 34;
    const pick = (list, salt) => list[hash(salt + key) % list.length];

    const elements = [me.sign[2], crush.sign[2]].sort().join('+');
    const chemistry = me.sign[2] === crush.sign[2] ? 'Same element. You just get each other.'
      : ['air+fire', 'earth+water'].includes(elements) ? 'Natural sparks. You bring out each other’s best.'
      : 'Different energies that keep things interesting.';

    $('pair').textContent = `${me.name} ${me.sign[1]} + ${crush.name} ${crush.sign[1]}`;
    $('type').textContent = pick(TYPES, 'type');
    $('widgets').innerHTML = [
      ['⚡ Core Chemistry', chemistry],
      ['💚 Biggest Green Flag', pick(GREEN, 'green')],
      ['🚩 Playful Red Flag', pick(RED, 'red')],
      ['🔮 2027 Forecast', pick(FORECAST, 'year')]
    ].map(([t, text]) => `<div class="widget"><h3>${t}</h3><p>${text}</p></div>`).join('');

    $('arc').style.strokeDashoffset = 100;
    $('score').textContent = score + '%';
    show('result');
    setTimeout(() => $('arc').style.strokeDashoffset = 100 - score, 100);
    navigator.vibrate?.(20);
  }

  // Viral loop
  function shareUrl() {
    const url = new URL(location.href);
    url.hash = '';
    url.search = '';
    url.searchParams.set('p1', me.name);
    return url.href;
  }

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    }
  }

  $('share').onclick = async () => {
    const link = shareUrl();
    const ok = await copy(link);
    $('sheetTitle').textContent = ok ? 'Link copied. Send it to your crush 👀' : 'Press and hold the link to copy it';
    $('sheetLink').textContent = link;
    $('native').hidden = !navigator.share;
    $('sheet').hidden = false;
  };

  $('native').onclick = () =>
    navigator.share({ title: 'AURA', text: 'Test our compatibility 👀', url: shareUrl() }).catch(() => {});
  $('close').onclick = () => $('sheet').hidden = true;

  $('again').onclick = () => {
    $('n2').value = $('d2').value = '';
    $('z2').textContent = 'Sign';
    show('input');
  };

  if (window.AURA_FROM) {
    $('banner').textContent = `${window.AURA_FROM} checked your compatibility — test yours!`;
    $('banner').hidden = false;
    $('n2').value = window.AURA_FROM;
  }
})();