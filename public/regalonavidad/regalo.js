(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var escena = $('escena'), portada = $('portada'), caja = $('caja'), tapa = $('tapa'), fx = $('fx'), luz = $('luz'),
    rayos = $('rayos'), tarjeta = $('tarjeta'), dorso = $('dorso'), boton = $('abrir');
  var calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var abierto = false;

  /* ---------- Encaje: la tapa y el recorte siguen a la caja ---------- */
  var R = {};
  function medir() {
    if (abierto) return;
    var e = escena.getBoundingClientRect();
    R = { x: caja.offsetLeft, y: caja.offsetTop, w: caja.offsetWidth, h: caja.offsetHeight, W: e.width, H: e.height, ex: e.left };
    tapa.style.cssText += ';left:' + R.x + 'px;top:' + R.y + 'px;width:' + R.w + 'px;height:' + R.h + 'px';
    rayos.style.left = px(420) + 'px'; rayos.style.top = py(200) + 'px';
    // Lo que sale de la caja queda oculto por el borde delantero (la V que forman las dos caras)
    var v = function (x, y) { return px(x) + 'px ' + py(y) + 'px'; }, pie = px(321) + 'px 150%';
    
    fx.style.clipPath = 'polygon(' + ['-50% -50%', '150% -50%', '150% ' + py(215) + 'px', v(768, 215), v(321, 353), v(68, 179), '-50% ' + py(179) + 'px'].join() + ')';
    // La luz, en cambio, rodea toda la silueta de la caja
    luz.style.clipPath = 'polygon(' + ['-50% -50%', '150% -50%', '150% 150%', pie, v(321, 626), v(760, 500), v(768, 215),
      v(321, 353), v(68, 179), v(74, 460), v(321, 626), pie, '-50% 150%'].join() + ')';
  }
  // Coordenadas de la ilustración (840 x 645) a píxeles de la escena
  function px(x) { return R.x + x / 840 * R.w; }
  function py(y) { return R.y + y / 645 * R.h; }
  medir();
  addEventListener('resize', medir);
  addEventListener('load', medir);
  if (document.fonts) document.fonts.ready.then(medir);

  function terminar() {
    fx.style.clipPath = 'none';
    fx.classList.add('abierta');
    portada.style.visibility = tapa.style.visibility = dorso.style.visibility = 'hidden';
    tarjeta.focus({ preventScroll: true });
  }

  if (!window.gsap || calma) {
    var abrirSimple = function () {
      if (abierto) return;
      abierto = true;
      fx.style.clipPath = 'none';
      tarjeta.style.visibility = 'visible';
      if (tarjeta.animate) tarjeta.animate([{ opacity: 0 }, { opacity: 1 }], 600);
      setTimeout(terminar, 600);
    };
    boton.addEventListener('click', abrirSimple);
    caja.addEventListener('click', abrirSimple);
    return;
  }

  /* ---------- Nieve dorada ---------- */
  var TAU = Math.PI * 2, azar = function (a, b) { return a + Math.random() * (b - a); };

  function lienzo(id) {
    var c = $(id), o = { c: c, g: c.getContext('2d'), copos: [] };
    o.ajustar = function () {
      var d = Math.min(devicePixelRatio || 1, 2);
      o.w = c.clientWidth; o.h = c.clientHeight;
      c.width = o.w * d; c.height = o.h * d; o.g.setTransform(d, 0, 0, d, 0, 0);
    };
    o.ajustar(); addEventListener('resize', o.ajustar);
    return o;
  }
  function sprite(t, pintar) {
    var c = document.createElement('canvas'); c.width = c.height = t;
    var g = c.getContext('2d'); g.translate(t / 2, t / 2); pintar(g, t / 2); return c;
  }
  function halo(paradas) {
    return sprite(64, function (g, r) {
      var d = g.createRadialGradient(0, 0, 0, 0, 0, r);
      paradas.forEach(function (p) { d.addColorStop(p[0], p[1]); });
      g.fillStyle = d; g.fillRect(-r, -r, 2 * r, 2 * r);
    });
  }
  function cristal(tipo, color) {
    return sprite(64, function (g, r) {
      g.strokeStyle = color; g.lineWidth = 2.3; g.lineCap = 'round';
      for (var i = 0; i < 6; i++) {
        g.save(); g.rotate(i * TAU / 6);
        g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r * .9);
        (tipo ? [[.34, .2], [.56, .26], [.76, .15]] : [[.45, .3], [.7, .19]]).forEach(function (b) {
          g.moveTo(-r * b[1], -r * (b[0] + b[1] * .7)); g.lineTo(0, -r * b[0]); g.lineTo(r * b[1], -r * (b[0] + b[1] * .7));
        });
        if (tipo) { g.moveTo(0, -r * .2); g.lineTo(r * .173, -r * .1); }
        g.stroke(); g.restore();
      }
    });
  }
  var S = {
    polvo: halo([[0, 'rgba(255,248,225,1)'], [.22, 'rgba(236,184,98,.95)'], [.5, 'rgba(214,150,62,.32)'], [1, 'rgba(214,150,62,0)']]),
    bokeh: halo([[0, 'rgba(238,190,112,.34)'], [.72, 'rgba(238,190,112,.4)'], [.86, 'rgba(255,226,170,.5)'], [1, 'rgba(238,190,112,0)']]),
    copoA: cristal(0, '#c58a3c'), copoB: cristal(1, '#cf9a50'),
    estrella: sprite(96, function (g, r) {
      var d = g.createRadialGradient(0, 0, 0, 0, 0, r);
      d.addColorStop(0, '#fffdf3'); d.addColorStop(.25, '#ffdf9a'); d.addColorStop(1, 'rgba(232,170,76,.0)');
      g.fillStyle = d; g.beginPath();
      for (var i = 0; i < 8; i++) { var a = i * TAU / 8, q = i % 2 ? r * .1 : r; g.lineTo(Math.sin(a) * q, -Math.cos(a) * q); }
      g.fill();
    })
  };
  var atras = lienzo('nieve-fondo'), frente = lienzo('nieve-frente'), chispas = [];

  function copo(o, cerca, arriba) {
    var p = Math.random(), tipo = p < (cerca ? .12 : .24) ? 'copo' : p < (cerca ? .32 : .36) ? 'bokeh' : 'polvo';
    var t = tipo === 'copo' ? azar(10, cerca ? 24 : 17) : tipo === 'bokeh' ? azar(14, cerca ? 46 : 28) : azar(4, 10);
    return {
      s: tipo === 'copo' ? (Math.random() < .5 ? S.copoA : S.copoB) : S[tipo], t: t,
      x: azar(0, o.w), y: arriba ? -t : azar(0, o.h), v: azar(13, 26) + t * (tipo === 'bokeh' ? .3 : .9),
      a: tipo === 'copo' ? azar(.5, .85) : tipo === 'bokeh' ? azar(.25, .6) : azar(.6, 1),
      f: azar(0, TAU), vai: azar(6, 20), r: azar(0, TAU), vr: azar(-.5, .5), brilla: tipo === 'polvo'
    };
  }
  var area = Math.min(1.8, frente.w * frente.h / 330000);
  for (var i = 0; i < 44; i++) atras.copos.push(copo(atras, false));
  for (i = 0; i < 15 * area; i++) frente.copos.push(copo(frente, true));

  function dibujar(g, s, x, y, t, giro, alfa) {
    if (alfa <= 0) return;
    g.globalAlpha = Math.min(1, alfa);
    if (giro) { g.save(); g.translate(x, y); g.rotate(giro); g.drawImage(s, -t / 2, -t / 2, t, t); g.restore(); }
    else g.drawImage(s, x - t / 2, y - t / 2, t, t);
  }
  function nevar(o, cerca, T, dt) {
    o.g.clearRect(0, 0, o.w, o.h);
    o.copos.forEach(function (c, i) {
      c.y += c.v * dt; c.r += c.vr * dt;
      if (c.y > o.h + c.t) c = o.copos[i] = copo(o, cerca, true);
      var alfa = c.a * (c.brilla ? .55 + .45 * Math.sin(T * 2.2 + c.f) : 1);
      dibujar(o.g, c.s, c.x + Math.sin(T * .6 + c.f) * c.vai, c.y, c.t, c.vr ? c.r : 0, alfa);
    });
  }

  // Estallido desde un punto de la escena; con vuelta = true sale en todas direcciones
  function estallar(n, fuerza, x, y, vuelta) {
    var k = Math.min(R.H, 1000) / 844;
    for (var i = 0; i < n; i++) {
      var ang = vuelta ? azar(0, TAU) : -Math.PI / 2 + azar(-1, 1) * azar(.1, 1.15), v = azar(180, 900) * fuerza * k, q = Math.random();
      chispas.push({
        s: q < .1 ? S.copoA : q < .17 ? S.copoB : q < .52 ? S.estrella : S.polvo,
        t: q < .17 ? azar(12, 26) : q < .52 ? azar(10, 26) : azar(5, 14),
        x: R.ex + x + azar(-.2, .2) * R.w, y: y + azar(-10, 14), vx: Math.cos(ang) * v, vy: Math.sin(ang) * v,
        r: azar(0, TAU), vr: azar(-2.5, 2.5), vida: 0, dura: azar(1.8, 4.6), f: azar(0, TAU)
      });
    }
  }
  // Dos estelas de luz que suben en espiral alrededor de la tarjeta
  var estela = { p: 0, antes: 0 };
  function espiral(x, base, alto, radio) {
    for (var q = estela.antes; q < estela.p; q += .006) {
      for (var b = 0; b < 2; b++) {
        var a = q * TAU * 2.1 + b * Math.PI, z = Math.sin(a), delante = z > -.15;
        chispas.push({
          s: Math.random() < .3 ? S.estrella : S.polvo, t: azar(5, 13) * (delante ? 1.25 : .7),
          x: R.ex + x + Math.cos(a) * radio * (1 - q * .25) + azar(-4, 4), y: base - alto * q + z * radio * .2 + azar(-4, 4),
          vx: azar(-8, 8), vy: azar(-14, 6), r: azar(0, TAU), vr: azar(-2, 2), vida: 0, dura: azar(.7, 1.7), f: azar(0, TAU)
        });
      }
    }
    estela.antes = q;
  }
  function volar(T, dt) {
    var g = frente.g, roce = Math.exp(-2.1 * dt);
    chispas = chispas.filter(function (c) {
      c.vida += dt; c.vx *= roce; c.vy = c.vy * roce + 95 * dt; c.r += c.vr * dt;
      c.x += (c.vx + Math.sin(T * 1.6 + c.f) * 14) * dt; c.y += c.vy * dt;
      var p = c.vida / c.dura;
      dibujar(g, c.s, c.x, c.y, c.t, c.r, Math.min(1, c.vida * 12) * (1 - p * p) * (.7 + .3 * Math.sin(T * 9 + c.f)));
      return p < 1;
    });
    g.globalAlpha = 1;
  }
  gsap.ticker.add(function (T, ms) {
    var dt = Math.min(ms, 50) / 1000;
    if (!abierto || portada.style.visibility !== 'hidden') nevar(atras, false, T, dt);
    nevar(frente, true, T, dt); volar(T, dt);
  });

  /* ---------- En espera: un reflejo recorre el lazo y la caja da un toque ---------- */
  var par = [caja, tapa];
  gsap.set(par, { transformOrigin: '50% 88%' });
  var espera = gsap.timeline({ repeat: -1, repeatDelay: 2.4, delay: 1 })
    .fromTo('#reflejo i', { xPercent: -160, rotation: 16 }, { xPercent: 520, duration: 1.5, ease: 'power1.inOut' })
    .to(par, { keyframes: { rotation: [0, -1.3, 1.1, -.8, .5, 0] }, duration: .75, ease: 'none' }, 1.1);

  /* ---------- Apertura ---------- */
  function abrir() {
    if (abierto) return;
    medir(); abierto = true; boton.disabled = true; boton.style.animation = 'none';
    espera.kill(); gsap.set('#reflejo', { autoAlpha: 0 });
    // De la caja sale una tarjeta compacta: la parte de la tarjeta que va del logo al subtítulo
    var alto = Math.min(R.H, Math.round($('cabecera').offsetTop + $('cabecera').parentNode.offsetTop + $('cabecera').offsetHeight + R.W * .085));
    var corte = R.H - alto, dos = [dorso, tarjeta];
    var esc = .5 * R.w / R.W, h = alto * esc, cx = px(420), grande = Math.min(.84, R.H * .8 / alto);
    var dentro = py(356) + h / 2, fuera = Math.max(py(262) - h / 2, h / 2 + R.H * .03), centro = R.H * .47;
    var aY = function (c) { return c - alto / 2; };
    var resto = tarjeta.querySelectorAll('li, .cierre');

    dorso.style.height = alto + 'px';
    gsap.set(dos, { transformOrigin: '50% ' + alto / 2 + 'px', transformPerspective: 1400, x: cx - R.W / 2, y: aY(dentro), scale: esc });
    gsap.set(dorso, { rotationY: -20, rotation: -5 });
    var hoja = { corte: corte, radio: 34 };
    var recortar = function () { tarjeta.style.clipPath = 'inset(0 0 ' + hoja.corte + 'px 0 round ' + hoja.radio + 'px)'; };
    recortar();
    gsap.set('#marco', { opacity: 1, height: alto });
    gsap.set(resto, { opacity: 0, y: 18 });

    gsap.timeline({ onComplete: terminar })
      // la sala se atenúa y la luz empieza a escaparse por la rendija
      .to([boton, '.deseo', '.titular'], { autoAlpha: 0, y: function (i) { return i === 2 ? -16 : 16; }, duration: .45, ease: 'power2.in', stagger: .05 }, 0)
      .to('.penumbra', { opacity: 1, duration: 1.1, ease: 'power2.inOut' }, .1)
      .set(document.body, { backgroundColor: '#8a5a34' }, 0)
      .to('.ambiente', { opacity: 0, duration: 1.1, ease: 'power2.inOut' }, .1)
      .to(par, { rotation: 0, scaleX: 1.025, scaleY: .965, duration: .45, ease: 'power2.inOut' }, .1)
      .to('.rendija', { opacity: 1, duration: .8, ease: 'power2.in' }, .4)
      .to(par, { keyframes: { x: [0, -2.5, 2.5, -3, 3, -3.5, 3.5, -3, 2, 0] }, duration: .8, ease: 'none' }, .5)
      .to(tapa, { keyframes: { y: [0, -.022 * R.w, 0, -.045 * R.w, 0] }, duration: .7, ease: 'sine.inOut' }, .6)
      .addLabel('zas', 1.35)
      // la tapa sale volando con el lazo puesto
      .set('.brillo-interior', { opacity: 1 }, 'zas')
      .call(estallar, [Math.round(70 * area) + 40, 1, cx, py(230)], 'zas')
      .to(par, { scaleX: 1, scaleY: 1, duration: .5, ease: 'elastic.out(1,.45)' }, 'zas')
      .to(tapa, { y: -(R.y + R.h * 1.15), duration: 1.25, ease: 'power2.out' }, 'zas')
      .to(tapa, { x: R.W * .2, rotation: 24, duration: 1.25, ease: 'sine.in' }, 'zas')
      .to('.rendija', { opacity: 0, duration: .1 }, 'zas')
      .fromTo(rayos, { opacity: 0, scale: .25, rotation: -14 }, { opacity: 1, scale: 1, duration: .7, ease: 'power3.out' }, 'zas')
      .to(rayos, { rotation: 48, duration: 7, ease: 'none' }, 'zas')
      // la tarjeta sube cerrada y sellada, envuelta en una espiral de luz
      .set(dorso, { visibility: 'visible' }, 'zas+=.4')
      .to(dorso, { y: aY(fuera), duration: 1.6, ease: 'power2.out' }, 'zas+=.4')
      .to(dorso, { rotationY: 10, rotation: 2, duration: 1.6, ease: 'sine.inOut' }, 'zas+=.4')
      .to(estela, { p: 1, duration: 1.7, ease: 'power1.out', onUpdate: function () { espiral(cx, py(250), py(250) - fuera + h * .75, R.w * .36); } }, 'zas+=.35')
      .fromTo('.brillo-dorso', { xPercent: -130, x: 0 }, { xPercent: 130, duration: 1.1, ease: 'power1.inOut' }, 'zas+=1.3')
      // se acerca al centro mientras la caja se retira
      .addLabel('acerca', 'zas+=2')
      .call(function () { fx.style.clipPath = 'none'; }, null, 'acerca')
      .to(dorso, { x: 0, y: aY(centro), scale: grande * .94, rotationY: 0, rotation: 0, duration: .95, ease: 'power2.inOut' }, 'acerca')
      .to(caja, { y: 70, scale: .88, autoAlpha: 0, duration: .55, ease: 'power2.in' }, 'acerca+=.05')
      .to(rayos, { top: centro, left: '50%', duration: .8, ease: 'power2.inOut' }, 'acerca+=.05')
      .call(function () { luz.style.clipPath = 'none'; }, null, 'acerca+=.4')
      // gira y descubre el regalo
      .addLabel('gira', 'acerca+=1.05')
      .to(dorso, { rotationY: 90, scale: grande, duration: .42, ease: 'power2.in' }, 'gira')
      .set(dorso, { visibility: 'hidden' }, 'gira+=.42')
      .set(tarjeta, { visibility: 'visible', x: 0, y: aY(centro), scale: grande, rotationY: -90 }, 'gira+=.42')
      .call(estallar, [Math.round(60 * area) + 20, .8, R.W / 2, centro, true], 'gira+=.42')
      .to(tarjeta, { rotationY: 0, duration: .95, ease: 'back.out(1.5)' }, 'gira+=.42')
      .fromTo(rayos, { scale: 1 }, { scale: 1.3, duration: .5, ease: 'power2.out', yoyo: true, repeat: 1, immediateRender: false }, 'gira+=.35')
      .fromTo('#destello', { xPercent: -130, x: 0 }, { xPercent: 130, duration: 1.2, ease: 'power1.inOut' }, 'gira+=.9')
      // y se despliega hasta llenar la pantalla
      .addLabel('abre', 'gira+=2')
      .to(tarjeta, { y: 0, scale: 1, duration: 1.1, ease: 'power3.inOut' }, 'abre')
      .to(hoja, { corte: 0, radio: 0, duration: 1.1, ease: 'power3.inOut', onUpdate: recortar }, 'abre')
      .to('#marco', { height: R.H, borderRadius: 0, duration: 1.1, ease: 'power3.inOut' }, 'abre')
      .to('#marco', { opacity: 0, duration: .4 }, 'abre+=.75')
      .to('.ambiente', { opacity: 1, duration: .9 }, 'abre+=.2')
      .to(rayos, { opacity: 0, duration: .7 }, 'abre+=.2')
      .to(resto, { opacity: 1, y: 0, duration: .6, ease: 'power2.out', stagger: .09 }, 'abre+=.6')
      .call(estallar, [Math.round(26 * area), .8, R.W / 2, R.H * .5], 'abre+=.5')
      .set(tarjeta, { clearProps: 'transform,transformOrigin,clipPath,willChange' });
  }
  boton.addEventListener('click', abrir);
  caja.addEventListener('click', abrir);
})();
