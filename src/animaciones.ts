const quieto = !document.documentElement.classList.contains('anima');

// Dar vuelta la polaroid
document.querySelectorAll<HTMLButtonElement>('[data-polaroid]').forEach((foto) => {
  foto.addEventListener('click', () => {
    const dorso = foto.getAttribute('aria-pressed') !== 'true';
    foto.setAttribute('aria-pressed', String(dorso));
    foto.querySelector('.dorso')!.setAttribute('aria-hidden', String(!dorso));
  });
});

// Doble toque = me gusta, como en Instagram
document.querySelectorAll<HTMLElement>('[data-me-gusta]').forEach((celu) => {
  let ultimo = 0;
  celu.addEventListener('click', (e) => {
    if (e.timeStamp - ultimo < 400) {
      celu.classList.remove('gusta');
      void celu.offsetWidth; // reinicia la animación
      celu.classList.add('gusta');
      ultimo = 0;
    } else ultimo = e.timeStamp;
  });
});

if (!quieto) {
  const alVer = (el: Element, accion: () => void, umbral = 0.35) =>
    new IntersectionObserver(([entrada], obs) => {
      if (!entrada?.isIntersecting) return;
      obs.disconnect();
      accion();
    }, { threshold: umbral }).observe(el);

  document.querySelectorAll('[data-ver]').forEach((el) => alVer(el, () => el.classList.add('visto'), 0.2));

  // Los números cuentan hasta llegar
  document.querySelectorAll<HTMLElement>('[data-contar]').forEach((el) => {
    const meta = Number(el.dataset['contar']);
    alVer(el, () => {
      const inicio = performance.now();
      const paso = (ahora: number) => {
        const t = Math.min((ahora - inicio) / 1300, 1);
        el.textContent = `+${Math.round(meta * (1 - (1 - t) ** 3))}`;
        if (t < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    }, 0.6);
  });

  // Las cintas y el sello se mueven con el scroll
  const bandas = [...document.querySelectorAll<HTMLElement>('[data-banda]')];
  const sello = document.querySelector<HTMLElement>('.sello svg');
  const frase = document.querySelector<HTMLElement>('[data-frase]');
  const palabras = [...(frase?.querySelectorAll('span') ?? [])];
  let pendiente = false;
  const mover = () => {
    pendiente = false;
    bandas.forEach((banda, i) => {
      const avance = 1 - banda.getBoundingClientRect().top / innerHeight; // 0 al entrar, 1 al salir
      const limitado = Math.max(0, Math.min(1, avance));
      banda.style.setProperty('--avance', `${-(i % 2 ? 1 - limitado : limitado) * 340}px`);
    });
    if (frase) {
      const caja = frase.getBoundingClientRect();
      const p = (innerHeight * 0.85 - caja.top) / (innerHeight * 0.35 + caja.height);
      palabras.forEach((w, i) => w.classList.toggle('leida', p * palabras.length > i));
    }
    if (sello) sello.style.rotate = `${scrollY * 0.18}deg`;
  };
  addEventListener('scroll', () => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(mover);
  }, { passive: true });
  mover();
}

// Menú: toma fondo al bajar
const menu = document.querySelector('header')!;
const alBajar = () => menu.classList.toggle('abajo', scrollY > 40);
addEventListener('scroll', alBajar, { passive: true });
alBajar();

// Así trabajo: el paso que está en el centro manda en el celular
const proceso = document.querySelector<HTMLElement>('[data-proceso]');
if (proceso) {
  const celuArriba = matchMedia('(max-width: 860px)').matches;
  const obs = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (e.isIntersecting) proceso.dataset['paso'] = (e.target as HTMLElement).dataset['i'];
    });
  }, { rootMargin: celuArriba ? '-70% 0px -29% 0px' : '-50% 0px -49% 0px' });
  proceso.querySelectorAll('[data-i]').forEach((li) => obs.observe(li));
}

// Marcas: el fondo toma el color de la que estás mirando
const marcas = document.querySelector<HTMLElement>('[data-marcas]');
if (marcas) {
  const items = [...marcas.querySelectorAll<HTMLElement>('[data-tono]')];
  const elegir = (item?: HTMLElement) => {
    marcas.style.backgroundColor = item?.dataset['tono'] ?? '';
    items.forEach((i) => i.classList.toggle('activa', i === item));
  };
  if (matchMedia('(hover: hover) and (min-width: 861px)').matches) {
    items.forEach((i) => {
      i.addEventListener('pointerenter', () => elegir(i));
      i.addEventListener('focusin', () => elegir(i));
    });
    marcas.addEventListener('pointerleave', () => elegir());
  } else {
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => { if (e.isIntersecting) elegir(e.target as HTMLElement); });
    }, { threshold: 0.75 });
    items.forEach((i) => obs.observe(i));
  }
}

// Portada: pausa y profundidad con el mouse
const portada = document.querySelector<HTMLElement>('[data-portada]');
const pausa = document.querySelector<HTMLButtonElement>('[data-pausa]');
if (quieto && pausa) pausa.textContent = '✦ Activar movimiento';
pausa?.addEventListener('click', () => {
  if (quieto) {
    try { localStorage.setItem('movimiento', 'si'); } catch { /* sin almacenamiento: alcanza con el link */ }
    const url = new URL(location.href);
    url.searchParams.set('animar', '');
    url.hash = '';
    location.href = url.href;
    return;
  }
  const quieta = portada!.classList.toggle('quieta');
  pausa.textContent = quieta ? 'Reanudar movimiento' : 'Pausar movimiento';
});
if (!quieto && portada) {
  portada.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || portada.classList.contains('quieta')) return;
    portada.style.setProperty('--mx', String((e.clientX / innerWidth - 0.5) * 2));
    portada.style.setProperty('--my', String((e.clientY / innerHeight - 0.5) * 2));
  });
}
