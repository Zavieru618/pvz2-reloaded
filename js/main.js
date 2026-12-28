let ajustarPanelMusicaConFooter = () => {};

function mostrar(id, elemento) {
    const menuLinks = document.getElementById('menu-links');
    if (menuLinks) {
        menuLinks.classList.remove('abierto');
    }

    const objetivo = document.getElementById(id);
    if (!objetivo || !objetivo.classList.contains('seccion')) {
        return false;
    }

    document.querySelectorAll('.seccion').forEach(s => {
        s.style.display = 'none';
    });
    objetivo.style.display = 'flex';

    document.querySelectorAll('nav a').forEach(a => a.classList.remove('active'));
    const enlaceActivo = elemento || document.querySelector(`nav a[href="#${id}"]`);
    if (enlaceActivo) {
        enlaceActivo.classList.add('active');
    }

    history.replaceState(null, '', `#${id}`);
    window.scrollTo({ top: 0, behavior: 'auto' });
    window.requestAnimationFrame(() => ajustarPanelMusicaConFooter());
    window.dispatchEvent(new CustomEvent('seccion-cambiada', { detail: id }));
    return false;
}

function toggleMenu() {
    const menuLinks = document.getElementById('menu-links');
    if (menuLinks) {
        menuLinks.classList.toggle('abierto');
    }
}

function formatearTiempo(segundos) {
    if (!Number.isFinite(segundos) || segundos < 0) return '0:00';
    const mins = Math.floor(segundos / 60);
    const secs = Math.floor(segundos % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function iniciarReproductor() {
    const musica = document.getElementById('musica');
    const panelMusica = document.getElementById('panel-musica');
    const footer = document.querySelector('footer');
    const discoMusica = document.getElementById('disco-musica');
    const btnMusica = document.getElementById('btn-musica');
    const btnMin = document.getElementById('btn-musica-min');
    const iconoMin = document.getElementById('icono-musica-min');
    const iconoMusica = document.getElementById('icono-musica');
    const estadoMusica = document.getElementById('estado-musica');
    const barraProgreso = document.getElementById('barra-progreso');
    const tiempoActual = document.getElementById('tiempo-actual');
    const tiempoTotal = document.getElementById('tiempo-total');
    const barraVolumen = document.getElementById('barra-volumen');
    const btnMute = document.getElementById('btn-mute');
    const iconoVolumen = document.getElementById('icono-volumen');

    if (!musica || !panelMusica) return;

    let volumenGuardado = 0.3;
    try {
        const saved = parseFloat(localStorage.getItem('pvz2r_volumen'));
        if (Number.isFinite(saved) && saved >= 0 && saved <= 1) {
            volumenGuardado = saved;
        }
    } catch {
        // Ignorar errores de almacenamiento
    }
    musica.volume = volumenGuardado;

    let ultimoVolumenActivo = volumenGuardado > 0 ? volumenGuardado : 0.3;
    let buscandoProgreso = false;
    let usuarioCambioMin = false;

    const setMinimizado = (minimizado) => {
        panelMusica.classList.toggle('minimizado', minimizado);
        if (btnMin) {
            btnMin.setAttribute('aria-expanded', String(!minimizado));
            btnMin.setAttribute('aria-label', minimizado ? 'Expandir reproductor' : 'Minimizar reproductor');
            btnMin.title = minimizado ? 'Expandir reproductor' : 'Minimizar reproductor';
        }
        if (iconoMin) {
            iconoMin.className = minimizado ? 'fas fa-chevron-up' : 'fas fa-chevron-down';
        }
        window.requestAnimationFrame(() => ajustarPanelMusicaConFooter());
    };

    ajustarPanelMusicaConFooter = () => {
        if (!panelMusica || !footer) return;
        const esMovil = window.matchMedia('(max-width: 768px)').matches;
        if (!esMovil) {
            panelMusica.style.bottom = '20px';
            panelMusica.style.left = 'auto';
            panelMusica.style.right = '20px';
            panelMusica.style.transform = 'none';
            return;
        }
        const footerRect = footer.getBoundingClientRect();
        const solape = window.innerHeight - footerRect.top + 10;
        const extra = Math.max(0, solape);
        panelMusica.style.bottom = `${12 + extra}px`;
        panelMusica.style.left = 'auto';
        panelMusica.style.right = '12px';
        panelMusica.style.transform = 'none';
    };

    const actualizarUIReproduccion = (reproduciendo, estadoTexto) => {
        panelMusica.classList.toggle('reproduciendo', reproduciendo);
        if (discoMusica) discoMusica.classList.toggle('girando', reproduciendo);
        if (iconoMusica) iconoMusica.className = reproduciendo ? 'fas fa-pause' : 'fas fa-play';
        if (estadoMusica) {
            estadoMusica.textContent = estadoTexto || (reproduciendo ? 'Sonando ahora' : 'Pausada');
        }
    };

    const actualizarUIVolumen = () => {
        const vol = musica.muted ? 0 : musica.volume;
        if (barraVolumen) {
            barraVolumen.value = String(vol);
            barraVolumen.style.setProperty('--volumen', `${Math.round(vol * 100)}%`);
        }
        if (iconoVolumen) {
            if (vol === 0) {
                iconoVolumen.className = 'fas fa-volume-xmark';
            } else if (vol < 0.5) {
                iconoVolumen.className = 'fas fa-volume-low';
            } else {
                iconoVolumen.className = 'fas fa-volume-high';
            }
        }
    };

    const actualizarUIProgreso = () => {
        const duracion = musica.duration;
        const actual = musica.currentTime;
        if (tiempoActual) {
            tiempoActual.textContent = formatearTiempo(actual);
        }
        if (tiempoTotal) {
            tiempoTotal.textContent = formatearTiempo(duracion);
        }
        if (barraProgreso && !buscandoProgreso) {
            const porcentaje = Number.isFinite(duracion) && duracion > 0 ? (actual / duracion) * 100 : 0;
            barraProgreso.value = String(porcentaje);
            barraProgreso.style.setProperty('--progreso', `${porcentaje.toFixed(2)}%`);
        }
    };

    if (btnMusica) {
        btnMusica.addEventListener('click', async () => {
            if (musica.paused) {
                try {
                    await musica.play();
                    actualizarUIReproduccion(true);
                } catch {
                    actualizarUIReproduccion(false, 'Toca de nuevo');
                }
            } else {
                musica.pause();
                actualizarUIReproduccion(false);
            }
        });
    }

    if (btnMin) {
        btnMin.addEventListener('click', () => {
            usuarioCambioMin = true;
            setMinimizado(!panelMusica.classList.contains('minimizado'));
        });
    }

    if (discoMusica) {
        discoMusica.addEventListener('click', () => {
            if (panelMusica.classList.contains('minimizado')) {
                usuarioCambioMin = true;
                setMinimizado(false);
            }
        });
    }

    if (barraProgreso) {
        barraProgreso.addEventListener('input', () => {
            buscandoProgreso = true;
            const porcentaje = parseFloat(barraProgreso.value) || 0;
            barraProgreso.style.setProperty('--progreso', `${porcentaje}%`);
            if (Number.isFinite(musica.duration) && musica.duration > 0 && tiempoActual) {
                tiempoActual.textContent = formatearTiempo((porcentaje / 100) * musica.duration);
            }
        });

        barraProgreso.addEventListener('change', () => {
            if (Number.isFinite(musica.duration) && musica.duration > 0) {
                const porcentaje = parseFloat(barraProgreso.value) || 0;
                musica.currentTime = (porcentaje / 100) * musica.duration;
            }
            buscandoProgreso = false;
            actualizarUIProgreso();
        });
    }

    if (barraVolumen) {
        barraVolumen.addEventListener('input', () => {
            const nuevoVol = Math.min(1, Math.max(0, parseFloat(barraVolumen.value) || 0));
            musica.muted = nuevoVol === 0;
            musica.volume = nuevoVol;
            if (nuevoVol > 0) ultimoVolumenActivo = nuevoVol;
            try {
                localStorage.setItem('pvz2r_volumen', String(nuevoVol));
            } catch {
                // Ignorar errores de almacenamiento
            }
            actualizarUIVolumen();
        });
    }

    if (btnMute) {
        btnMute.addEventListener('click', () => {
            if (musica.muted || musica.volume === 0) {
                musica.muted = false;
                musica.volume = ultimoVolumenActivo > 0 ? ultimoVolumenActivo : 0.3;
            } else {
                ultimoVolumenActivo = musica.volume;
                musica.muted = true;
            }
            actualizarUIVolumen();
        });
    }

    musica.addEventListener('loadedmetadata', actualizarUIProgreso);
    musica.addEventListener('timeupdate', actualizarUIProgreso);
    musica.addEventListener('waiting', () => {
        if (!musica.paused) actualizarUIReproduccion(true, 'Cargando...');
    });
    musica.addEventListener('playing', () => actualizarUIReproduccion(true));
    musica.addEventListener('play', () => actualizarUIReproduccion(true));
    musica.addEventListener('pause', () => actualizarUIReproduccion(false));
    musica.addEventListener('error', () => actualizarUIReproduccion(false, 'No disponible'));

    actualizarUIVolumen();
    actualizarUIProgreso();
    actualizarUIReproduccion(!musica.paused);
    setMinimizado(window.matchMedia('(max-width: 768px)').matches);
    ajustarPanelMusicaConFooter();

    window.addEventListener('scroll', ajustarPanelMusicaConFooter, { passive: true });
    window.addEventListener('resize', () => {
        if (!usuarioCambioMin) {
            setMinimizado(window.matchMedia('(max-width: 768px)').matches);
        }
        ajustarPanelMusicaConFooter();
    });
}

function iniciarParticulasCursor() {
    const canvas = document.getElementById('cursor-particles');
    if (!canvas) return;

    const esEscritorio = () => window.innerWidth > 768;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const paleta = [
        'rgba(200, 150, 255,', // Lavanda brillante
        'rgba(123, 47, 247,',  // Morado principal
        'rgba(160, 85, 255,',  // Violeta neón
        'rgba(235, 185, 65,'   // Dorado del tema
    ];

    let ancho = 0;
    let alto = 0;
    let dpr = 1;
    let rafId = null;
    let tick = 0;

    const cursor = { x: -100, y: -100, activo: false };
    const seguidor = { x: -100, y: -100, alpha: 0 };
    const particulas = [];
    let ultimoSpawnX = -100;
    let ultimoSpawnY = -100;

    const redimensionar = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        ancho = window.innerWidth;
        alto = window.innerHeight;
        canvas.width = Math.floor(ancho * dpr);
        canvas.height = Math.floor(alto * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        if (!esEscritorio()) {
            particulas.length = 0;
            cursor.activo = false;
            seguidor.alpha = 0;
            ctx.clearRect(0, 0, ancho, alto);
        }
    };

    const crearParticula = (x, y, vx, vy) => {
        if (particulas.length >= 50) particulas.shift();
        const esDorada = Math.random() < 0.28;
        const color = esDorada ? paleta[3] : paleta[Math.floor(Math.random() * 3)];
        particulas.push({
            x,
            y,
            vx: vx * 0.12 + (Math.random() - 0.5) * 1.1,
            vy: vy * 0.12 + (Math.random() - 0.5) * 1.1 - 0.2,
            radio: Math.random() * 2.8 + 2.2,
            vida: 1,
            decaimiento: Math.random() * 0.018 + 0.018,
            color
        });
    };

    const animar = () => {
        tick += 0.08;
        ctx.clearRect(0, 0, ancho, alto);

        if (cursor.activo) {
            seguidor.x += (cursor.x - seguidor.x) * 0.15;
            seguidor.y += (cursor.y - seguidor.y) * 0.15;
            seguidor.alpha += (1 - seguidor.alpha) * 0.2;
        } else {
            seguidor.alpha *= 0.88;
        }

        for (let i = particulas.length - 1; i >= 0; i--) {
            const p = particulas[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vx *= 0.96;
            p.vy *= 0.96;
            p.vida -= p.decaimiento;

            if (p.vida <= 0) {
                particulas.splice(i, 1);
                continue;
            }

            const radioActual = p.radio * (0.35 + p.vida * 0.65);
            ctx.beginPath();
            ctx.fillStyle = `${p.color} ${(p.vida * 0.85).toFixed(3)})`;
            ctx.arc(p.x, p.y, radioActual, 0, Math.PI * 2);
            ctx.fill();
        }

        if (seguidor.alpha > 0.02) {
            const pulso = 1 + Math.sin(tick) * 0.08;
            const radioHalo = 26 * pulso;

            const halo = ctx.createRadialGradient(
                seguidor.x, seguidor.y, 0,
                seguidor.x, seguidor.y, radioHalo
            );
            halo.addColorStop(0, `rgba(235, 200, 255, ${(0.85 * seguidor.alpha).toFixed(3)})`);
            halo.addColorStop(0.35, `rgba(123, 47, 247, ${(0.55 * seguidor.alpha).toFixed(3)})`);
            halo.addColorStop(0.7, `rgba(160, 120, 0, ${(0.22 * seguidor.alpha).toFixed(3)})`);
            halo.addColorStop(1, 'rgba(123, 47, 247, 0)');

            ctx.beginPath();
            ctx.fillStyle = halo;
            ctx.arc(seguidor.x, seguidor.y, radioHalo, 0, Math.PI * 2);
            ctx.fill();

            ctx.beginPath();
            ctx.fillStyle = `rgba(255, 244, 214, ${(0.95 * seguidor.alpha).toFixed(3)})`;
            ctx.arc(seguidor.x, seguidor.y, 4.2, 0, Math.PI * 2);
            ctx.fill();
        }

        const distanciaSeguidor = Math.hypot(cursor.x - seguidor.x, cursor.y - seguidor.y);
        const sigueActivo = particulas.length > 0 || (cursor.activo && (distanciaSeguidor > 0.3 || seguidor.alpha < 0.98)) || (!cursor.activo && seguidor.alpha > 0.02);

        if (sigueActivo) {
            rafId = window.requestAnimationFrame(animar);
        } else {
            rafId = null;
        }
    };

    const asegurarAnimacion = () => {
        if (!rafId) {
            rafId = window.requestAnimationFrame(animar);
        }
    };

    redimensionar();
    window.addEventListener('resize', redimensionar);

    const manejarMovimiento = (e) => {
        if (e.pointerType === 'touch' || !esEscritorio()) return;

        if (!cursor.activo) {
            seguidor.x = e.clientX;
            seguidor.y = e.clientY;
            ultimoSpawnX = e.clientX;
            ultimoSpawnY = e.clientY;
        }

        const dx = e.clientX - cursor.x;
        const dy = e.clientY - cursor.y;
        cursor.x = e.clientX;
        cursor.y = e.clientY;
        cursor.activo = true;

        const distDesdeSpawn = Math.hypot(e.clientX - ultimoSpawnX, e.clientY - ultimoSpawnY);
        if (distDesdeSpawn >= 4) {
            crearParticula(seguidor.x, seguidor.y, dx, dy);
            ultimoSpawnX = e.clientX;
            ultimoSpawnY = e.clientY;
        }

        asegurarAnimacion();
    };

    window.addEventListener('pointermove', manejarMovimiento, { passive: true });
    window.addEventListener('mousemove', manejarMovimiento, { passive: true });

    document.addEventListener('mouseleave', () => {
        cursor.activo = false;
        asegurarAnimacion();
    });

    window.addEventListener('blur', () => {
        cursor.activo = false;
        asegurarAnimacion();
    });
}

window.addEventListener('DOMContentLoaded', () => {
    const hash = window.location.hash.replace('#', '');
    if (hash && document.getElementById(hash)?.classList.contains('seccion')) {
        const enlace = document.querySelector(`nav a[href="#${hash}"], nav a[onclick*="${hash}"]`);
        mostrar(hash, enlace);
    }

    iniciarReproductor();
    iniciarParticulasCursor();

    document.addEventListener('click', (e) => {
        const menuLinks = document.getElementById('menu-links');
        const nav = document.querySelector('nav');
        if (menuLinks?.classList.contains('abierto') && nav && !nav.contains(e.target)) {
            menuLinks.classList.remove('abierto');
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.getElementById('menu-links')?.classList.remove('abierto');
        }
    });

    iniciarMartilloYBotones();
    iniciarImagenParticulas({ canvasId: 'rafflessia-canvas', src: 'img/Rafflessia.webp', espejo: true });
    iniciarImagenParticulas({ canvasId: 'zombie-canvas', src: 'img/Abysmal_ASS.webp', espejo: true, paso: 3, desarmable: true });
});

function iniciarMartilloYBotones() {
    const martillo = document.getElementById('cursor-hammer');
    const esEscritorio = () => window.innerWidth > 768;

    let posX = -200;
    let posY = -200;
    let visible = false;
    let golpeando = false;
    let timerGolpe = null;

    const renderizarMartillo = () => {
        if (!martillo) return;
        if (!esEscritorio() || !visible) {
            martillo.style.opacity = '0';
            document.body.classList.remove('martillo-activo');
            return;
        }
        document.body.classList.add('martillo-activo');
        martillo.style.opacity = '1';
        const angulo = golpeando ? -38 : 0;
        const escala = golpeando ? 0.92 : 1;
        martillo.style.transform = `translate3d(${posX}px, ${posY}px, 0) translate(-28%, -62%) rotate(${angulo}deg) scale(${escala})`;
    };

    const golpearMartillo = () => {
        if (!martillo || !esEscritorio() || !visible) return;
        golpeando = true;
        renderizarMartillo();
        window.clearTimeout(timerGolpe);
        timerGolpe = window.setTimeout(() => {
            golpeando = false;
            renderizarMartillo();
        }, 160);
    };

    const mostrarPow = (x, y) => {
        const pow = document.createElement('img');
        pow.src = 'img/PowEsp.webp';
        pow.alt = '';
        pow.className = 'pow-burst';
        pow.setAttribute('aria-hidden', 'true');
        pow.style.left = `${x}px`;
        pow.style.top = `${y}px`;
        document.body.appendChild(pow);

        const limpiar = () => pow.remove();
        pow.addEventListener('animationend', limpiar, { once: true });
        window.setTimeout(limpiar, 550);
    };

    if (martillo) {
        const mover = (e) => {
            if (e.pointerType === 'touch' || !esEscritorio()) {
                visible = false;
                renderizarMartillo();
                return;
            }
            posX = e.clientX;
            posY = e.clientY;
            visible = true;
            renderizarMartillo();
        };

        window.addEventListener('pointermove', mover, { passive: true });
        window.addEventListener('mousemove', mover, { passive: true });

        window.addEventListener('pointerdown', (e) => {
            if (e.pointerType === 'touch' || !esEscritorio()) return;
            posX = e.clientX;
            posY = e.clientY;
            visible = true;
            golpearMartillo();
        }, { passive: true });

        document.addEventListener('mouseleave', () => {
            visible = false;
            renderizarMartillo();
        });

        window.addEventListener('blur', () => {
            visible = false;
            renderizarMartillo();
        });

        window.addEventListener('resize', renderizarMartillo);
    }

    // Pow con cada tap en móvil (ignora scroll y toques largos)
    let inicioToque = null;
    let ultimoTap = 0;

    window.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'touch' || !e.isPrimary) return;
        inicioToque = { x: e.clientX, y: e.clientY, t: Date.now() };
    }, { passive: true });

    window.addEventListener('pointerup', (e) => {
        if (e.pointerType !== 'touch' || !e.isPrimary || !inicioToque) return;
        const distancia = Math.hypot(e.clientX - inicioToque.x, e.clientY - inicioToque.y);
        const duracion = Date.now() - inicioToque.t;
        inicioToque = null;
        if (distancia > 10 || duracion > 500) return;
        ultimoTap = Date.now();
        mostrarPow(e.clientX, e.clientY);
    }, { passive: true });

    window.addEventListener('pointercancel', () => {
        inicioToque = null;
    }, { passive: true });

    const selectorBotones = 'button, nav a, .trailer-link, summary, .credito-links a, footer a, .tarjeta a';
    document.addEventListener('click', (e) => {
        const boton = e.target.closest(selectorBotones);
        if (!boton) return;
        if (Date.now() - ultimoTap < 700) return; // el tap ya mostró su pow

        let x = e.clientX;
        let y = e.clientY;
        if (!x && !y) {
            const rect = boton.getBoundingClientRect();
            x = rect.left + rect.width / 2;
            y = rect.top + rect.height / 2;
        }
        mostrarPow(x, y);
        if (esEscritorio() && visible) {
            golpearMartillo();
        }
    });
}

function iniciarImagenParticulas({ canvasId, src, espejo = false, paso: pasoEscritorio = 4, desarmable = false }) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.src = src;

    let ancho = 0;
    let alto = 0;
    let dpr = 1;
    let particulas = [];
    let rafId = null;

    const puntero = { x: -999, y: -999, activo: false };

    // Easter egg: ajustes
    const GOLPES_PARA_DESARMAR = 5;
    const MAX_ENTRE_GOLPES = 1500; // ms
    const TIEMPO_EN_EL_SUELO = 2600; // ms
    let golpes = 0;
    let ultimoGolpe = 0;
    let desarmado = false;
    let sueloY = 0;
    let limiteIzq = 3;

    const muestrearImagen = () => {
        if (!img.complete || img.naturalWidth === 0) return;

        const rect = canvas.getBoundingClientRect();
        ancho = rect.width || (window.innerWidth <= 768 ? 132 : 240);
        alto = rect.height || (window.innerWidth <= 768 ? 114 : 205);
        dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = Math.floor(ancho * dpr);
        canvas.height = Math.floor(alto * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const margen = ancho * 0.16;
        const areaW = ancho - margen * 2;
        const areaH = alto - margen * 2;
        const escala = Math.min(areaW / img.naturalWidth, areaH / img.naturalHeight);
        const drawW = Math.max(1, Math.round(img.naturalWidth * escala));
        const drawH = Math.max(1, Math.round(img.naturalHeight * escala));
        const offsetX = Math.round((ancho - drawW) / 2);
        const offsetY = Math.round((alto - drawH) / 2);

        const off = document.createElement('canvas');
        off.width = drawW;
        off.height = drawH;
        const offCtx = off.getContext('2d');
        if (!offCtx) return;
        if (espejo) {
            offCtx.translate(drawW, 0);
            offCtx.scale(-1, 1); // espejo horizontal
        }
        offCtx.drawImage(img, 0, 0, drawW, drawH);

        const data = offCtx.getImageData(0, 0, drawW, drawH).data;
        const paso = window.innerWidth <= 768 ? Math.min(3, pasoEscritorio) : pasoEscritorio;
        const radioPunto = paso / 2;

        particulas = [];
        for (let y = 0; y < drawH; y += paso) {
            for (let x = 0; x < drawW; x += paso) {
                const idx = (y * drawW + x) * 4;
                const a = data[idx + 3];
                if (a < 60) continue;

                const r = data[idx];
                const g = data[idx + 1];
                const b = data[idx + 2];
                const bx = offsetX + x;
                const by = offsetY + y;

                particulas.push({
                    baseX: bx,
                    baseY: by,
                    x: bx,
                    y: by,
                    vx: 0,
                    vy: 0,
                    radio: radioPunto,
                    color: `rgba(${r},${g},${b},${(a / 255).toFixed(2)})`
                });
            }
        }

        dibujarFrame();
    };

    const dibujarFrame = () => {
        ctx.clearRect(0, 0, ancho, alto);
        for (let i = 0; i < particulas.length; i++) {
            const p = particulas[i];
            ctx.beginPath();
            ctx.fillStyle = p.color;
            ctx.arc(p.x, p.y, p.radio, 0, Math.PI * 2);
            ctx.fill();
        }
    };

    const animar = () => {
        const radioRepulsion = window.innerWidth <= 768 ? 38 : 52;
        const fuerzaMax = window.innerWidth <= 768 ? 7.5 : 9.5;
        let enMovimiento = puntero.activo || desarmado;

        for (let i = 0; i < particulas.length; i++) {
            const p = particulas[i];

            if (desarmado) {
                const suelo = sueloY - (i % 7) * 3; // alturas distintas para el montón
                p.vy += 0.55;
                p.vx *= 0.98;
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < limiteIzq) {
                    p.x += (limiteIzq - p.x) * 0.15; // lo empuja dentro de la tarjeta
                    p.vx = Math.abs(p.vx) * 0.4;
                } else if (p.x > ancho - 3) {
                    p.x = ancho - 3;
                    p.vx *= -0.4;
                }
                if (p.y > suelo) {
                    p.y = suelo;
                    p.vy *= -0.25;
                    p.vx *= 0.75;
                }
                continue;
            }

            if (puntero.activo) {
                const dx = p.x - puntero.x;
                const dy = p.y - puntero.y;
                const dist = Math.hypot(dx, dy);

                if (dist < radioRepulsion && dist > 0.01) {
                    const fuerza = ((radioRepulsion - dist) / radioRepulsion) * fuerzaMax;
                    p.vx += (dx / dist) * fuerza;
                    p.vy += (dy / dist) * fuerza;
                }
            }

            p.vx += (p.baseX - p.x) * 0.09;
            p.vy += (p.baseY - p.y) * 0.09;
            p.vx *= 0.82;
            p.vy *= 0.82;

            p.x += p.vx;
            p.y += p.vy;

            if (
                !enMovimiento &&
                (Math.abs(p.baseX - p.x) > 0.25 ||
                    Math.abs(p.baseY - p.y) > 0.25 ||
                    Math.abs(p.vx) > 0.05 ||
                    Math.abs(p.vy) > 0.05)
            ) {
                enMovimiento = true;
            }
        }

        dibujarFrame();

        if (enMovimiento) {
            rafId = window.requestAnimationFrame(animar);
        } else {
            for (let i = 0; i < particulas.length; i++) {
                particulas[i].x = particulas[i].baseX;
                particulas[i].y = particulas[i].baseY;
                particulas[i].vx = 0;
                particulas[i].vy = 0;
            }
            dibujarFrame();
            rafId = null;
        }
    };

    const asegurarAnimacion = () => {
        if (!rafId && particulas.length > 0) {
            rafId = window.requestAnimationFrame(animar);
        }
    };

    const actualizarPunteroDesdeEvento = (clientX, clientY) => {
        const rect = canvas.getBoundingClientRect();
        puntero.x = clientX - rect.left;
        puntero.y = clientY - rect.top;
        puntero.activo = true;
        asegurarAnimacion();
    };

    const impulsarToque = (clientX, clientY) => {
        const rect = canvas.getBoundingClientRect();
        const tx = clientX - rect.left;
        const ty = clientY - rect.top;
        const radio = 46;
        for (let i = 0; i < particulas.length; i++) {
            const p = particulas[i];
            const dx = p.x - tx;
            const dy = p.y - ty;
            const dist = Math.hypot(dx, dy);
            if (dist < radio && dist > 0.01) {
                const impulso = ((radio - dist) / radio) * 12;
                p.vx += (dx / dist) * impulso;
                p.vy += (dy / dist) * impulso;
            }
        }
        asegurarAnimacion();
    };

    canvas.addEventListener('pointermove', (e) => {
        actualizarPunteroDesdeEvento(e.clientX, e.clientY);
    }, { passive: true });

    canvas.addEventListener('pointerleave', () => {
        puntero.activo = false;
        asegurarAnimacion();
    });

    canvas.addEventListener('pointerdown', (e) => {
        impulsarToque(e.clientX, e.clientY);
        if (e.pointerType === 'touch') {
            actualizarPunteroDesdeEvento(e.clientX, e.clientY);
        }
    }, { passive: true });

    canvas.addEventListener('pointerup', () => {
        puntero.activo = false;
        asegurarAnimacion();
    });

    canvas.addEventListener('pointercancel', () => {
        puntero.activo = false;
        asegurarAnimacion();
    });

    const desarmar = () => {
        // El suelo es el borde inferior de la tarjeta, no el del canvas
        if (canvas.parentElement) canvas.parentElement.style.animationPlayState = 'paused';
        const rc = canvas.getBoundingClientRect();
        const tarjeta = canvas.closest('.tarjeta');
        const rt = tarjeta ? tarjeta.getBoundingClientRect() : rc;
        sueloY = Math.min(alto, rt.bottom - rc.top) - 4;
        limiteIzq = Math.max(3, rt.left - rc.left + 6);
        desarmado = true;
        for (let i = 0; i < particulas.length; i++) {
            const p = particulas[i];
            p.vx = (Math.random() - 0.5) * 7;
            p.vy = -Math.random() * 5;
        }
        asegurarAnimacion();
        window.setTimeout(() => {
            desarmado = false; // el resorte los regresa a su lugar
            if (canvas.parentElement) canvas.parentElement.style.animationPlayState = '';
            asegurarAnimacion();
        }, TIEMPO_EN_EL_SUELO);
    };

    if (desarmable) {
        canvas.addEventListener('click', (e) => {
            if (desarmado) return;
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const leDio = particulas.some(p => Math.hypot(p.baseX - x, p.baseY - y) < 20);
            if (!leDio) return;

            const ahora = Date.now();
            golpes = ahora - ultimoGolpe > MAX_ENTRE_GOLPES ? 1 : golpes + 1;
            ultimoGolpe = ahora;

            if (golpes >= GOLPES_PARA_DESARMAR) {
                golpes = 0;
                desarmar();
            }
        });
    }

    img.addEventListener('load', muestrearImagen);
    if (img.complete) muestrearImagen();

    window.addEventListener('seccion-cambiada', (e) => {
        if (e.detail === 'Creditos') {
            window.requestAnimationFrame(muestrearImagen);
        }
    });

    window.addEventListener('resize', () => {
        const creditos = document.getElementById('Creditos');
        if (creditos && creditos.style.display !== 'none') {
            muestrearImagen();
        }
    });
}