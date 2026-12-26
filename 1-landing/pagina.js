(() => {
  const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pesos = n => '$' + n.toLocaleString('es-MX');
  // Productos inventados
  const P = [['avena','Crema de avena',189],['arroz','Jabón de arroz',89],['romero','Shampoo romero',215],['pepino','Suero de pepino',320],['menta','Gel de menta',165],['miel','Bálsamo de miel',95],['rosas','Bruma de rosas',178],['coco','Aceite de coco',240]]
    .map(([id, nombre, precio]) => ({ id, nombre, precio }));
  const lamina = p => `<img src="img/${p.id}.webp" width="960" height="1200" alt=""><div class="laminita__pie"><span>${p.nombre}</span><span>${pesos(p.precio)}</span></div>`;

  /* ---------- Portada: las laminitas sueltas se vuelven un catálogo ---------- */
  const monton = $('.monton'), rejilla = $('.telefono__rejilla'), escena = $('.portada__escena');
  rejilla.innerHTML = '<i></i>'.repeat(6);
  // orden de abajo hacia arriba: [producto, celda o null, computador x y giro, celular x y giro]
  const M = [
    [7,null, 58,99,-14, 8,96,-12],[4,null, 97,99,10, 96,100,12],[2,null, 101,47,8, 102,60,9],[1,null, 71,7,-8, 58,55,7],
    [5,5, 90,14,11, 88,62,-10],[6,4, 60,26,-9, 14,72,-9],[7,3, 78,96,6, 60,97,5],[2,2, 66,72,-7, 30,88,7],
    [1,null, 92,76,-9, 90,88,-6],[4,1, 77,25,5, 38,68,4],[3,null, 88,48,7, 70,80,-5],[0,0, 73,51,-5, 48,78,-3]
  ];
  const cartas = M.map(([i]) => { const d = document.createElement('div'); d.className = 'laminita'; d.innerHTML = lamina(P[i]); monton.append(d); return d; });
  const chica = () => innerWidth <= 820;
  const suelta = i => { const m = M[i], k = chica() ? 5 : 2, c = cartas[i]; const H = escena.clientHeight, alto = c.offsetHeight, x = escena.clientWidth * m[k] / 100 - c.offsetWidth / 2;
    // en el celular el montón empieza debajo del botón, sin taparlo
    if (chica()) { const base = $('.portada__accion').offsetTop + $('.portada__accion').offsetHeight + 18; return { x, y: base + (m[k + 1] - 55) / 45 * Math.max(40, H - base - alto * .45), rotation: m[k + 2] }; }
    return { x, y: H * m[k + 1] / 100 - alto / 2, rotation: m[k + 2] }; };
  const enCelda = i => {
    const n = M[i][1] ?? i % 6, t = $('.telefono'), celda = rejilla.children[n], c = cartas[i];
    // sin transformaciones: offset* no las cuenta
    let x = 0, y = 0, e = celda; while (e && e !== escena) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    const s = celda.offsetWidth / c.offsetWidth; return { x, y, scale: s, rotation: 0 };
  };
  if (window.gsap && !quieto) {
    gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
    const poner = () => cartas.forEach((c, i) => gsap.set(c, { ...suelta(i), scale: 1, transformOrigin: '0 0' }));
    poner();
    // llegan una por una, como llegan al chat
    gsap.from(cartas, { autoAlpha: 0, duration: .5, ease: 'power3.out', stagger: .07, delay: .15 });
    gsap.from(cartas.map(c => c.firstChild), { scale: 1.25, duration: .9, ease: 'power3.out', stagger: .07, delay: .15 });
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.portada', start: 'top top', end: () => '+=' + innerHeight * (chica() ? 1.5 : 1.8), pin: escena, scrub: .5, invalidateOnRefresh: true } });
    tl.to('.portada__a', { autoAlpha: 0, y: -50, duration: .22, ease: 'power2.in' }, .04)
      .fromTo('.telefono', { autoAlpha: 1, y: () => escena.clientHeight }, { y: 0, duration: .55, ease: 'power3.out' }, .06);
    cartas.forEach((c, i) => {
      const t = .12 + (cartas.length - i) * .022;
      tl.fromTo(c, { x: () => suelta(i).x, y: () => suelta(i).y, rotation: () => suelta(i).rotation, scale: 1 }, { x: () => enCelda(i).x, y: () => enCelda(i).y, rotation: 0, scale: () => enCelda(i).scale, duration: .42, ease: 'power2.inOut', immediateRender: false }, t);
      tl.to(c, { boxShadow: '0 0 0 0 rgb(28 35 80 / 0), 0 0 0 0 rgb(28 35 80 / 0)', duration: .05 }, t + .38);
      if (M[i][1] === null) tl.to(c, { autoAlpha: 0, duration: .06 }, t + .36);
    });
    tl.fromTo('.portada__b', { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: .24, ease: 'power2.out' }, .34)
      .fromTo('.portada__mensaje', { autoAlpha: 0, scale: .8, y: 20 }, { autoAlpha: 1, scale: 1, y: 0, transformOrigin: '0 100%', duration: .18, ease: 'power3.out' }, .66)
      .to({}, { duration: .16 });
    ScrollTrigger.create({ trigger: '#pasos', start: 'top 82%', end: 'top 34%', scrub: .5, onUpdate: e => $$('#pasos li').forEach((l, i) => l.style.setProperty('--p', Math.min(1, Math.max(0, e.progress * 4 - i)))) });
    $$('#pasos li').forEach(l => l.style.setProperty('--p', 0));
    ScrollTrigger.create({ trigger: '.noche', start: 'top 60px', end: 'bottom 60px', onToggle: e => $('#barra').classList.toggle('en-noche', e.isActive) });
  } else {
    const poner = () => cartas.forEach((c, i) => { const s = suelta(i); c.style.transform = `translate(${s.x}px,${s.y}px) rotate(${s.rotation}deg)`; }); poner(); addEventListener('resize', poner);
  }
  const barra = $('#barra'), fin = $('#pedido');
  const mirar = () => barra.classList.toggle('baja', fin.getBoundingClientRect().top < 70); addEventListener('scroll', mirar, { passive: true }); mirar();

  /* ---------- Aparición única ---------- */
  const ojo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('ya'); ojo.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('.llega').forEach(e => ojo.observe(e));

  /* ---------- Un número que rueda hasta su valor ---------- */
  const rodar = (el, a, forma) => {
    const de = +el.dataset.v || 0; el.dataset.v = a; cancelAnimationFrame(el._r); if (quieto || de === a) return void (el.textContent = forma(a));
    const t0 = performance.now(), paso = t => { const k = Math.min(1, (t - t0) / 520), s = 1 - (1 - k) ** 4; el.textContent = forma(Math.round(de + (a - de) * s)); if (k < 1) el._r = requestAnimationFrame(paso); }; el._r = requestAnimationFrame(paso);
  };

  /* ---------- Arma un pedido ---------- */
  const lista = $('#rejilla'), msj = $('#mensaje'), enviar = $('#enviar'), estado = $('#chat-estado'), resp = $('#respuesta'); let pedido = new Map(), enviado = false, anterior = 0;
  lista.innerHTML = P.map((p, i) => `<li><button type="button" data-i="${i}" data-n="0" aria-label="Agregar ${p.nombre}, ${pesos(p.precio)}"><div class="laminita">${lamina(p).replace('<img', '<img loading="lazy"')}<span class="cuenta">0</span></div></button></li>`).join('');
  const hora = '<svg viewBox="0 0 19 12" aria-hidden="true"><path d="M1 6.5 4.5 10 11 2M8.5 9l1 1L17 2"/></svg>';
  const pintar = nuevo => {
    const total = [...pedido].reduce((s, [i, n]) => s + P[i].precio * n, 0);
    msj.innerHTML = pedido.size
      ? `Hola, Lucía. Este es mi pedido:<ul>${[...pedido].map(([i, n]) => `<li class="${i === nuevo ? 'nueva' : ''}"><span>${n} ${P[i].nombre}</span><span>${pesos(P[i].precio * n)}</span></li>`).join('')}</ul><div class="total"><span>Total</span><b></b></div><span class="mensaje__hora">${enviado ? '10:31 ' + hora : 'sin enviar'}</span>`
      : 'El pedido de Carmen se escribe aquí.';
    const b = $('.total b', msj); if (b) { b.dataset.v = anterior; rodar(b, total, pesos); } anterior = total;
    $$('button', lista).forEach(b => { const n = pedido.get(+b.dataset.i) || 0; b.dataset.n = n; if (n) $('.cuenta', b).textContent = n; });
    enviar.disabled = !pedido.size; enviar.textContent = enviado ? 'Armar otro pedido' : 'Enviar pedido'; resp.hidden = !enviado;
    estado.textContent = enviado ? 'pedido listo para surtir' : pedido.size ? 'armando su pedido' : 'viendo tu catálogo';
  };
  lista.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; if (enviado) { pedido.clear(); enviado = false; anterior = 0; }
    const i = +b.dataset.i; pedido.set(i, (pedido.get(i) || 0) + 1);
    const img = $('img', b), a = img.getBoundingClientRect(), z = msj.getBoundingClientRect();
    if (!quieto && z.top < innerHeight) { const c = img.cloneNode(); c.className = 'vuela'; Object.assign(c.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' }); document.body.append(c);
      c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${z.left + 40 - a.left - a.width / 2}px,${Math.min(z.bottom, innerHeight) - 60 - a.top - a.height / 2}px) scale(.12) rotate(-8deg)`, opacity: 1, offset: .92 }, { transform: `translate(${z.left + 40 - a.left - a.width / 2}px,${Math.min(z.bottom, innerHeight) - 60 - a.top - a.height / 2}px) scale(.08)`, opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = () => c.remove(); }
    pintar(i);
  });
  enviar.addEventListener('click', () => { if (enviado) { pedido.clear(); enviado = false; anterior = 0; } else enviado = true; pintar(); if (enviado && !quieto) resp.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 450, fill: 'backwards', easing: 'cubic-bezier(.16,1,.3,1)' }); });
  pedido.set(0, 1).set(1, 1); pintar();

  /* ---------- Tu link ---------- */
  const nombre = $('#nombre'); nombre.addEventListener('focus', () => setTimeout(() => nombre.select())); nombre.addEventListener('input', () => { nombre.value = nombre.value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9-]/g, ''); });

  /* ---------- Planes: un solo precio a la vista. Datos de catalogo.shelo.mx, 24-dic-2026 ---------- */
  const F = ['Visitas al mes', 'Campañas de WhatsApp al mes', 'Preguntas al asistente al mes', 'Reels de producto', 'Catálogo en PDF', 'México, EE. UU. y Colombia'];
  const PL = [['Básico', 215, ['250', '15', '25', '25', 'No', 'Sí']], ['Premium', 265, ['500', '30', '100', 'Todos', 'Sí', 'Sí']], ['VIP', 349, ['Sin límite', 'Sin límite', 'Sin límite, con voz', 'Sin límite', 'Sí', 'Sí']]];
  const seg = $('#plan'), marca = $('.segmentado__marca', seg), ops = $$('button', seg), ficha = $('#ficha'), precio = $('#precio'), anual = $('#anual'); let cual = 1; precio.dataset.v = 265;
  ficha.innerHTML = F.map((f, i) => `<div><dt>${f}</dt><dd>${PL[1][2][i]}</dd></div>`).join('');
  const mover = () => { const b = ops[cual]; marca.style.width = b.offsetWidth + 'px'; marca.style.transform = `translateX(${b.offsetLeft}px)`; };
  const elegir = i => { cual = i; const [n, mes, v] = PL[i], a = anual.checked; ops.forEach((b, k) => { b.setAttribute('aria-checked', k === i); b.tabIndex = k === i ? 0 : -1; }); mover();
    precio.classList.toggle('largo', a); rodar(precio, a ? mes * 10 : mes, x => x.toLocaleString('es-MX')); $('#plan-nombre').textContent = n; $('#plan-periodo').textContent = a ? 'MXN al año' : 'MXN al mes';
    $$('dd', ficha).forEach((d, k) => { if (d.textContent !== v[k]) { d.textContent = v[k]; d.classList.remove('cambia'); void d.offsetWidth; d.classList.add('cambia'); } }); };
  ops.forEach((b, i) => b.addEventListener('click', () => elegir(i)));
  seg.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); elegir((cual + d + 3) % 3); ops[cual].focus(); } });
  anual.addEventListener('change', () => elegir(cual)); elegir(1);
  document.fonts.ready.then(() => { mover(); window.ScrollTrigger && ScrollTrigger.refresh(); }); addEventListener('resize', mover);
})();
