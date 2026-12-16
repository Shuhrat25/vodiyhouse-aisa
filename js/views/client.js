/* ==========================================================================
   Client Luxury Architectural Showcase (Vodiy House · AISA v2.0)
   - Live Day / Evening Photorealistic Ambient Crossfade
   - Full-Bleed HUD (THE AURELLE + SAMAR inspired, authentic Fergana/Uzbekistan)
   - Unified Top Floor + Roof Crown Highlight
   - Smooth Camera Zoom Fly-In Transitions (Map -> Facade -> 3D Floor -> Interior)
   ========================================================================== */

window.ClientPortal = (() => {
  let step = 'home'; // 'home' | 'map' | 'building3d' | 'floor' | 'apartment'
  let mapSearch = '';
  let selectedBuildingId = null;
  let selectedFloor = null;
  let hoveredFloor = 10;
  let selectedAptId = null;
  let activeRoomIdx = 0;
  let downPct = 30;
  let months = 24;
  let isTransitioning = false;

  function goTo(newStep) {
    step = newStep;
    isTransitioning = false;
    if (step === 'home' || step === 'map') {
      selectedBuildingId = null;
      selectedFloor = null;
      selectedAptId = null;
    } else if (step === 'building3d') {
      selectedFloor = null;
      selectedAptId = null;
    } else if (step === 'floor') {
      selectedAptId = null;
    }
  }

  // Smooth Camera Zoom Fly-In helper (SAMAR style)
  function flyIntoTarget(layerEl, originXPercent, originYPercent, onComplete) {
    if (!layerEl || isTransitioning) {
      if (!isTransitioning) onComplete();
      return;
    }
    isTransitioning = true;
    layerEl.style.transformOrigin = `${originXPercent}% ${originYPercent}%`;
    requestAnimationFrame(() => {
      layerEl.classList.add('flying-in');
      setTimeout(() => {
        isTransitioning = false;
        onComplete();
      }, 480);
    });
  }

  function render(container, app) {
    const state = AisaStore.getState();
    const building = state.buildings.find(b => b.id === selectedBuildingId) || null;
    const foundApt = selectedAptId ? AisaStore.findApartment(selectedAptId) : null;

    if (step === 'home') return renderHome(container, state, app);
    if (step === 'map') return renderMap(container, state, app);
    if (step === 'building3d' && building) return renderBuildingFacade(container, building, state, app);
    if (step === 'floor' && building && selectedFloor) return renderFloorCutaway(container, building, selectedFloor, app);
    if (step === 'apartment' && foundApt) return renderApartmentSuite(container, foundApt.building, foundApt.apartment, state, app);

    step = 'home';
    renderHome(container, state, app);
  }

  function renderBreadcrumbs(building, floor, apt) {
    return `
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
        <button class="btn btn-glass btn-sm" data-crumb="home">🏛️ Vodiy House</button>
        <span style="color:#64748b;">/</span>
        <button class="btn ${step === 'map' ? 'btn-gold' : 'btn-glass'} btn-sm" data-crumb="map">🗺️ Генплан с воздуха</button>
        ${building ? `
          <span style="color:#64748b;">/</span>
          <button class="btn ${step === 'building3d' ? 'btn-gold' : 'btn-glass'} btn-sm" data-crumb="building3d">🏢 Дом №${building.number}</button>
        ` : ''}
        ${floor ? `
          <span style="color:#64748b;">/</span>
          <button class="btn ${step === 'floor' ? 'btn-gold' : 'btn-glass'} btn-sm" data-crumb="floor">📐 Этаж ${floor}</button>
        ` : ''}
        ${apt ? `
          <span style="color:#64748b;">/</span>
          <button class="btn btn-gold btn-sm" data-crumb="apartment">🔑 Кв. №${apt.number}</button>
        ` : ''}
      </div>
    `;
  }

  function bindBreadcrumbs(container, app) {
    container.querySelectorAll('[data-crumb]').forEach(btn => {
      btn.addEventListener('click', () => {
        goTo(btn.dataset.crumb);
        app.rerender();
      });
    });
  }

  // =========================================================================
  // SCREEN 1: IMMERSIVE LUXURY HERO + RESIDENCES (DAY / EVENING REACTIVE)
  // =========================================================================
  function renderHome(container, state, app) {
    const isDay = state.lighting === 'day';
    const totalApts = state.buildings.reduce((s, b) => s + b.apartments.length, 0);
    const freeApts = state.buildings.reduce((s, b) => s + b.apartments.filter(a => a.status === 'available').length, 0);

    container.innerHTML = `
      <div class="showcase-wrap">
        <section class="luxury-hero">
          <div class="luxury-hero-bg">
            <img src="assets/building_day.jpg" alt="Vodiy House День" class="day-night-img ${isDay ? '' : 'hidden-layer'}">
            <img src="assets/building_night.jpg" alt="Vodiy House Вечер" class="day-night-img ${isDay ? 'hidden-layer' : ''}">
          </div>
          <div class="luxury-hero-scrim"></div>

          <div class="luxury-hero-content">
            <div>
              <div class="editorial-eyebrow">✦ ФЕРГАНА · ПРЕМИАЛЬНЫЕ КВАРТАЛЫ НОВОГО ПОКОЛЕНИЯ</div>
              <h1 class="editorial-h1">
                Архитектура <em>новой жизни</em><br>в сердце Ферганы
              </h1>
              <p class="hero-lead">
                Натуральный травертин, тенистые аллеи чинар, закрытые дворы без машин и панорамный вид на горы. Выберите корпус на аэросъёмке, проведите по этажам здания и войдите внутрь своей будущей квартиры онлайн.
              </p>
              <div style="margin-top:28px;display:flex;gap:12px;flex-wrap:wrap;">
                <button class="btn btn-gold btn-xl" id="hero-open-map">🗺️ Выбрать квартиру на генплане →</button>
                <button class="btn btn-glass btn-lg" id="hero-toggle-light">
                  ${isDay ? '🌙 Посмотреть вечернюю подсветку' : '☀️ Посмотреть при дневном свете'}
                </button>
                <button class="btn btn-glass btn-lg" id="hero-open-tg">✈ Telegram-подбор</button>
              </div>
            </div>

            <div class="hero-glass-metrics">
              <div class="metric-glass-tile">
                <strong>${state.buildings.length} корпуса</strong>
                <span>Современных 10-этажных домов в лучших локациях Ферганы</span>
              </div>
              <div class="metric-glass-tile">
                <strong>${freeApts} / ${totalApts}</strong>
                <span>Свободных резиденций с онлайн-ценами и 3D-планами</span>
              </div>
              <div class="metric-glass-tile">
                <strong>0% · 36 мес</strong>
                <span>Беспроцентная рассрочка напрямую от застройщика</span>
              </div>
              <div class="metric-glass-tile">
                <strong>3.20 м</strong>
                <span>Высота потолков и панорамное энергосберегающее остекление</span>
              </div>
            </div>
          </div>
        </section>

        <section class="showcase-section">
          <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;">
            <div>
              <div class="editorial-eyebrow">КОЛЛЕКЦИЯ КОРПУСОВ VODIY HOUSE</div>
              <h2 class="serif-title" style="font-size:36px;color:#fff;">Выберите свой дом в Фергане</h2>
            </div>
            <button class="btn btn-gold" id="sec-open-map">Открыть интерактивный генплан с воздуха →</button>
          </div>

          <div class="residence-cards-grid">
            ${state.buildings.map(b => {
              const avail = b.apartments.filter(a => a.status === 'available').length;
              const minP = Math.min(...b.apartments.filter(a => a.status === 'available').map(a => a.price), b.apartments[0]?.price || 380000000);
              return `
                <div class="residence-luxury-card" data-card-b="${b.id}">
                  <div class="thumb">
                    <img src="${isDay ? 'assets/building_day.jpg' : 'assets/building_night.jpg'}" alt="${b.name}">
                    <span class="badge badge-gold" style="position:absolute;top:12px;left:12px;background:rgba(8,14,23,0.82);">Дом №${b.number}</span>
                    <span class="badge badge-emerald" style="position:absolute;top:12px;right:12px;background:rgba(6,95,70,0.9);color:#fff;">${avail} свободно</span>
                  </div>
                  <div class="body">
                    <h4 style="font-size:16.5px;color:#fff;">${b.name}</h4>
                    <div style="font-size:12.5px;color:#94a3b8;">📍 ${b.address}</div>
                    <p style="font-size:12.5px;color:#cbd5e1;line-height:1.5;flex:1;">${b.districtDesc}</p>
                    <div style="display:flex;justify-content:space-between;align-items:center;padding-top:12px;border-top:1px solid rgba(255,255,255,0.1);margin-top:6px;">
                      <strong style="color:var(--gold-bright);font-size:15px;">от ${Visuals.fmtMln(minP)}</strong>
                      <span style="font-size:12.5px;font-weight:700;color:#fff;">Выбрать этаж →</span>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </section>
      </div>
    `;

    container.querySelector('#hero-open-map').onclick = () => { step = 'map'; app.rerender(); };
    container.querySelector('#sec-open-map').onclick = () => { step = 'map'; app.rerender(); };
    container.querySelector('#hero-toggle-light').onclick = () => {
      AisaStore.setLighting(isDay ? 'night' : 'day');
    };
    container.querySelector('#hero-open-tg').onclick = () => app.switchMode('tgbot');

    container.querySelectorAll('[data-card-b]').forEach(card => {
      card.addEventListener('click', () => {
        selectedBuildingId = card.dataset.cardB;
        hoveredFloor = 10;
        step = 'building3d';
        window.scrollTo({ top: 0, behavior: 'smooth' });
        app.rerender();
      });
    });
  }

  // =========================================================================
  // SCREEN 2: PHOTOREALISTIC AERIAL MASTERPLAN (DAY / EVENING + ZOOM FLY-IN)
  // =========================================================================
  function renderMap(container, state, app) {
    const activeB = state.buildings[0];

    container.innerHTML = `
      <div class="cinematic-viewport">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          ${renderBreadcrumbs(null, null, null)}
          <div class="glass-search-bar">
            <span>🔍</span>
            <input id="aerial-search-inp" placeholder="Поиск по улице или дому (Сайилгох, Киргили, Дом 1)..." value="${mapSearch}">
            ${mapSearch ? `<button class="btn btn-dark-ghost btn-sm" id="aerial-clear" style="padding:3px 9px;">✕</button>` : ''}
          </div>
        </div>

        <div class="stage-with-dock">
          <div class="photo-stage-frame">
            ${Visuals.renderAerialMasterplan(state.buildings, state.lighting, mapSearch, activeB?.id)}

            <div class="hud-top-left">
              <span class="badge badge-gold" style="background:rgba(8,14,23,0.84);padding:7px 13px;font-size:12px;">
                🦅 Генплан с высоты птичьего полёта · Нажмите на любой дом
              </span>
            </div>
          </div>

          <aside class="glass-panel hud-side-dock" id="aerial-hover-card"></aside>
        </div>
      </div>
    `;

    bindBreadcrumbs(container, app);

    const hoverCard = container.querySelector('#aerial-hover-card');
    const updateBuildingCard = (b, zoomX = 50, zoomY = 50) => {
      if (!b) return;
      const avail = b.apartments.filter(a => a.status === 'available').length;
      const minP = Math.min(...b.apartments.filter(a => a.status === 'available').map(a => a.price), b.apartments[0]?.price || 380000000);
      hoverCard.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="badge badge-gold">ДОМ №${b.number}</span>
          <span class="badge badge-emerald">${avail} свободно</span>
        </div>
        <h3 class="serif-title" style="font-size:26px;line-height:1.15;color:#fff;">${b.name}</h3>
        <div style="font-size:12.5px;color:#cbd5e1;">📍 ${b.address} · Сдача: ${b.delivery}</div>
        <p style="font-size:12.5px;color:#94a3b8;line-height:1.5;">${b.districtDesc}</p>
        <div style="padding-top:10px;border-top:1px solid rgba(255,255,255,0.12);display:flex;justify-content:space-between;align-items:baseline;">
          <span style="font-size:12px;color:#94a3b8;">Стоимость от</span>
          <strong style="font-size:19px;color:var(--gold-bright);">${Visuals.fmtMln(minP)}</strong>
        </div>
        <button class="btn btn-gold" id="hud-fly-building" style="width:100%;margin-top:4px;">
          🏢 Приблизить Дом №${b.number} →
        </button>
      `;
      hoverCard.querySelector('#hud-fly-building').onclick = () => triggerBuildingFlyIn(b.id, zoomX, zoomY);
    };

    const triggerBuildingFlyIn = (bId, zx, zy) => {
      const layer = container.querySelector('#aerial-zoom-layer');
      flyIntoTarget(layer, zx, zy, () => {
        selectedBuildingId = bId;
        hoveredFloor = 10;
        step = 'building3d';
        app.rerender();
      });
    };

    updateBuildingCard(activeB, 29.6, 27.7);

    container.querySelectorAll('[data-aerial-house]').forEach(g => {
      const b = state.buildings.find(x => x.id === g.getAttribute('data-aerial-house'));
      const zx = Number(g.getAttribute('data-zoom-x')) || 50;
      const zy = Number(g.getAttribute('data-zoom-y')) || 50;
      g.addEventListener('mouseenter', () => {
        container.querySelectorAll('[data-aerial-house]').forEach(el => el.classList.toggle('active', el === g));
        updateBuildingCard(b, zx, zy);
      });
      g.addEventListener('click', () => triggerBuildingFlyIn(b.id, zx, zy));
    });

    const inp = container.querySelector('#aerial-search-inp');
    inp.addEventListener('input', (e) => {
      mapSearch = e.target.value;
      app.rerender();
      const el = document.querySelector('#aerial-search-inp');
      if (el) { el.focus(); el.setSelectionRange(mapSearch.length, mapSearch.length); }
    });
    const clr = container.querySelector('#aerial-clear');
    if (clr) clr.onclick = () => { mapSearch = ''; app.rerender(); };
  }

  // =========================================================================
  // SCREEN 3: PHOTOREALISTIC 10-STORY FACADE (UNIFIED TOP FLOOR + ROOF CROWN!)
  // =========================================================================
  function renderBuildingFacade(container, building, state, app) {
    if (hoveredFloor > building.floorsCount) hoveredFloor = building.floorsCount;

    container.innerHTML = `
      <div class="cinematic-viewport">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          ${renderBreadcrumbs(building, null, null)}
          <div style="display:flex;gap:8px;align-items:center;">
            <span style="font-size:12.5px;color:#cbd5e1;">📍 ${building.address}</span>
            <button class="btn btn-glass btn-sm" id="b-back-map">← Назад к генплану</button>
          </div>
        </div>

        <div class="stage-with-dock">
          <div class="photo-stage-frame">
            ${Visuals.renderPhotorealBuilding(building, state.lighting, hoveredFloor)}

            <div class="hud-top-left">
              <span class="badge badge-gold" style="background:rgba(8,14,23,0.84);padding:7px 14px;font-size:12px;">
                ✨ Наведите на этаж (${building.floorsCount}-й этаж выделяется вместе с крышей)
              </span>
            </div>
          </div>

          <aside class="glass-panel hud-side-dock" id="facade-floor-card"></aside>
        </div>
      </div>
    `;

    bindBreadcrumbs(container, app);
    container.querySelector('#b-back-map').onclick = () => { goTo('map'); app.rerender(); };

    const floorCard = container.querySelector('#facade-floor-card');
    const dot = container.querySelector('#floor-connector-dot');
    const line = container.querySelector('#floor-connector-line');

    const updateFloorHUD = (fNum) => {
      hoveredFloor = fNum;
      const geom = Visuals.getFloorGeometry(fNum, building.floorsCount);
      if (dot && line) {
        dot.setAttribute('cy', geom.cy);
        line.setAttribute('y1', geom.cy);
      }

      container.querySelectorAll('[data-floor-band]').forEach(g => {
        const gf = Number(g.getAttribute('data-floor-band'));
        const active = gf === fNum;
        g.classList.toggle('active', active);
        const rect = g.querySelector('rect');
        const txt = g.querySelector('text');
        if (rect && txt) {
          rect.setAttribute('fill', active ? '#f2c96b' : 'rgba(8,14,23,0.74)');
          txt.setAttribute('fill', active ? '#09101a' : '#f8fafc');
        }
      });

      const fApts = building.apartments.filter(a => a.floor === fNum);
      const free = fApts.filter(a => a.status === 'available');
      const res = fApts.filter(a => a.status === 'reserved').length;
      const sold = fApts.filter(a => a.status === 'sold').length;
      const minP = free.length ? Math.min(...free.map(a => a.price)) : null;

      floorCard.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:baseline;">
          <span class="editorial-eyebrow" style="margin:0;">ДОМ №${building.number} · ${fNum === building.floorsCount ? 'ВЕРХНИЙ ЭТАЖ' : 'УРОВЕНЬ'}</span>
          <span class="badge badge-emerald">${free.length} из 5 свободно</span>
        </div>
        <div style="display:flex;align-items:baseline;gap:12px;">
          <span class="serif-title" style="font-size:48px;line-height:0.95;color:var(--gold-bright);">${String(fNum).padStart(2, '0')}</span>
          <span style="font-size:15px;color:#e2e8f0;font-weight:600;">этаж ${fNum === building.floorsCount ? '(с панорамным карнизом)' : ''}</span>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;font-size:11.5px;">
          <span class="badge badge-emerald">Свободно: ${free.length}</span>
          <span class="badge badge-amber">Бронь: ${res}</span>
          <span class="badge badge-danger">Куплено: ${sold}</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          ${fApts.map(a => `
            <div style="display:flex;justify-content:space-between;font-size:12px;padding:6px 10px;border-radius:9px;background:rgba(255,255,255,0.06);">
              <span>Кв. №${a.number} · ${a.rooms}к · ${a.area} м²</span>
              <strong style="color:${a.status === 'available' ? '#34d399' : a.status === 'reserved' ? '#fbbf24' : '#f87171'};">
                ${a.status === 'available' ? Visuals.fmtMln(a.price) : a.status === 'reserved' ? 'Бронь' : 'Уже куплена'}
              </strong>
            </div>
          `).join('')}
        </div>
        ${minP ? `<div style="font-size:12.5px;color:#cbd5e1;">Цены на этаже: <strong style="color:var(--gold-bright);font-size:15px;">от ${Visuals.fmtMln(minP)}</strong></div>` : ''}
        <button class="btn btn-gold" id="btn-fly-floor" style="width:100%;">
          📐 Влететь на ${fNum}-й этаж (3D-план) →
        </button>
      `;

      floorCard.querySelector('#btn-fly-floor').onclick = () => triggerFloorFlyIn(fNum, geom.zoomY);
    };

    const triggerFloorFlyIn = (fNum, zoomY) => {
      const layer = container.querySelector('#building-zoom-layer');
      flyIntoTarget(layer, 50, zoomY, () => {
        selectedFloor = fNum;
        step = 'floor';
        app.rerender();
      });
    };

    updateFloorHUD(hoveredFloor);

    container.querySelectorAll('[data-floor-band]').forEach(g => {
      const f = Number(g.getAttribute('data-floor-band'));
      const zy = Number(g.getAttribute('data-zoom-y')) || 50;
      g.addEventListener('mouseenter', () => updateFloorHUD(f));
      g.addEventListener('click', () => triggerFloorFlyIn(f, zy));
    });
  }

  // =========================================================================
  // SCREEN 4: PHOTOREALISTIC 3D FURNISHED CUTAWAY FLOOR PLAN (5 APARTMENTS)
  // =========================================================================
  function renderFloorCutaway(container, building, floorNum, app) {
    const fApts = building.apartments.filter(a => a.floor === floorNum).sort((a, b) => a.indexOnFloor - b.indexOnFloor);
    const defaultApt = fApts.find(a => a.status === 'available') || fApts[0];

    container.innerHTML = `
      <div class="cinematic-viewport">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          ${renderBreadcrumbs(building, floorNum, null)}
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <button class="btn btn-glass btn-sm" id="fl-prev" ${floorNum <= 1 ? 'disabled' : ''}>← ${floorNum - 1} эт.</button>
            <span class="badge badge-gold" style="padding:7px 14px;">Этаж ${floorNum} из ${building.floorsCount}</span>
            <button class="btn btn-glass btn-sm" id="fl-next" ${floorNum >= building.floorsCount ? 'disabled' : ''}>${floorNum + 1} эт. →</button>
            <button class="btn btn-glass btn-sm" id="fl-back-b">🏢 К фасаду дома</button>
          </div>
        </div>

        <div class="stage-with-dock">
          <div class="photo-stage-frame">
            ${Visuals.renderPhotorealFloorCutaway(building, floorNum, defaultApt?.id)}

            <div class="hud-top-left">
              <span class="badge badge-gold" style="background:rgba(8,14,23,0.85);padding:7px 14px;font-size:12px;">
                🛋️ 3D-разрез ${floorNum}-го этажа · Нажмите на квартиру для осмотра комнат
              </span>
            </div>
          </div>

          <aside class="glass-panel hud-side-dock" id="cutaway-apt-card"></aside>
        </div>
      </div>
    `;

    bindBreadcrumbs(container, app);
    container.querySelector('#fl-back-b').onclick = () => { goTo('building3d'); app.rerender(); };
    const prev = container.querySelector('#fl-prev');
    const next = container.querySelector('#fl-next');
    if (prev) prev.onclick = () => { selectedFloor = Math.max(1, floorNum - 1); app.rerender(); };
    if (next) next.onclick = () => { selectedFloor = Math.min(building.floorsCount, floorNum + 1); app.rerender(); };

    const aptCard = container.querySelector('#cutaway-apt-card');
    const showAptCard = (apt, zx = 50, zy = 50) => {
      if (!apt) return;
      const isAvail = apt.status === 'available';
      const isRes = apt.status === 'reserved';
      aptCard.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="badge badge-gold">КВАРТИРА №${apt.number}</span>
          <span class="badge ${isAvail ? 'badge-emerald' : isRes ? 'badge-amber' : 'badge-danger'}">
            ${isAvail ? 'Свободна' : isRes ? 'В брони' : 'Уже куплена'}
          </span>
        </div>
        <h3 class="serif-title" style="font-size:30px;color:#fff;line-height:1.1;">
          ${apt.rooms}-комнатная · ${apt.area} м²
        </h3>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:12px;">
          <div style="background:rgba(255,255,255,0.06);padding:8px 10px;border-radius:10px;">Жилая: <strong>${apt.livingArea} м²</strong></div>
          <div style="background:rgba(255,255,255,0.06);padding:8px 10px;border-radius:10px;">Кухня: <strong>${apt.kitchenArea} м²</strong></div>
          <div style="background:rgba(255,255,255,0.06);padding:8px 10px;border-radius:10px;">Потолки: <strong>${apt.ceilingHeight} м</strong></div>
          <div style="background:rgba(255,255,255,0.06);padding:8px 10px;border-radius:10px;">Этаж: <strong>${apt.floor} / ${building.floorsCount}</strong></div>
        </div>
        <div style="padding-top:10px;border-top:1px solid rgba(255,255,255,0.12);">
          <div style="font-size:11.5px;color:#94a3b8;">Стоимость резиденции</div>
          <strong style="font-size:21px;color:${apt.status === 'sold' ? '#f87171' : 'var(--gold-bright)'};">
            ${apt.status === 'sold' ? 'Уже куплена' : AisaStore.fmtSum(apt.price)}
          </strong>
        </div>
        <button class="btn btn-gold" id="btn-enter-apt" style="width:100%;">
          🚪 Войти внутрь квартиры →
        </button>
      `;
      aptCard.querySelector('#btn-enter-apt').onclick = () => triggerAptFlyIn(apt.id, zx, zy);
    };

    const triggerAptFlyIn = (aptId, zx, zy) => {
      const layer = container.querySelector('#floor-zoom-layer');
      flyIntoTarget(layer, zx, zy, () => {
        selectedAptId = aptId;
        activeRoomIdx = 0;
        step = 'apartment';
        window.scrollTo({ top: 0, behavior: 'smooth' });
        app.rerender();
      });
    };

    showAptCard(defaultApt, 42.5, 32.5);

    container.querySelectorAll('[data-cutaway-apt]').forEach(g => {
      const id = g.getAttribute('data-cutaway-apt');
      const apt = fApts.find(x => x.id === id);
      const zx = Number(g.getAttribute('data-zoom-x')) || 50;
      const zy = Number(g.getAttribute('data-zoom-y')) || 50;
      g.addEventListener('mouseenter', () => {
        container.querySelectorAll('[data-cutaway-apt]').forEach(el => el.classList.toggle('active', el === g));
        showAptCard(apt, zx, zy);
      });
      g.addEventListener('click', () => triggerAptFlyIn(id, zx, zy));
    });
  }

  // =========================================================================
  // SCREEN 5: PHOTOREALISTIC INTERIOR WALKTHROUGH + FERGANA DISTRICT + BUY
  // =========================================================================
  function renderApartmentSuite(container, building, apt, state, app) {
    if (activeRoomIdx >= apt.photos.length) activeRoomIdx = 0;
    const activePhoto = apt.photos[activeRoomIdx] || apt.photos[0];
    const downPayment = Math.round(apt.price * (downPct / 100));
    const monthly = Math.round((apt.price - downPayment) / months);
    const isSold = apt.status === 'sold';
    const isRes = apt.status === 'reserved';

    container.innerHTML = `
      <div class="cinematic-viewport">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          ${renderBreadcrumbs(building, apt.floor, apt)}
          <button class="btn btn-glass btn-sm" id="suite-back-floor">← Назад к 3D-плану ${apt.floor} этажа</button>
        </div>

        <!-- Full-Bleed Interior Walkthrough Stage (SAMAR + THE AURELLE HUD) -->
        <div class="room-tour-hero">
          <img src="${activePhoto.url}" alt="${activePhoto.caption}" id="suite-main-img">
          <div class="room-tour-scrim"></div>

          <div class="hud-top-left">
            <span class="badge badge-gold" style="background:rgba(8,14,23,0.82);padding:6px 13px;">
              ДОМ №${building.number} · ЭТАЖ ${apt.floor} · КВ. №${apt.number}
            </span>
            <span class="badge ${isSold ? 'badge-danger' : isRes ? 'badge-amber' : 'badge-emerald'}" style="background:rgba(8,14,23,0.82);padding:6px 13px;">
              ${isSold ? '✕ Уже куплена' : isRes ? '⏳ Забронирована' : '✓ Свободна к покупке'}
            </span>
          </div>

          <div class="hud-top-right">
            <button class="btn btn-glass btn-sm" id="suite-fullscreen">🔍 На весь экран</button>
          </div>

          <div class="hud-bottom-left">
            <div class="editorial-eyebrow" style="margin-bottom:4px;">ИНТЕРЬЕРНЫЙ ТУР · ${apt.rooms}-КОМНАТНАЯ РЕЗИДЕНЦИЯ (${apt.area} М²)</div>
            <h2 class="serif-title" style="font-size:clamp(26px,3.4vw,42px);color:#fff;line-height:1.08;">
              ${activePhoto.caption}
            </h2>
          </div>

          <div class="room-switcher-bar desktop-room-bar">
            ${apt.photos.map((p, idx) => `
              <button class="btn ${idx === activeRoomIdx ? 'btn-gold' : 'btn-glass'} btn-sm" data-room-idx="${idx}">
                ${idx === 0 ? '🛋️ Гостиная' : idx === 1 ? '🍽️ Кухня' : idx === 2 ? '🛏️ Спальня' : `📐 План / Фото ${idx + 1}`}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="mobile-room-bar">
          ${apt.photos.map((p, idx) => `
            <button class="btn ${idx === activeRoomIdx ? 'btn-gold' : 'btn-glass'} btn-sm" data-room-idx="${idx}">
              ${idx === 0 ? '🛋️ Гостиная' : idx === 1 ? '🍽️ Кухня' : idx === 2 ? '🛏️ Спальня' : `📐 План`}
            </button>
          `).join('')}
        </div>

        <!-- Specs + District Infrastructure + Sticky Installment & Purchase -->
        <div class="dark-detail-grid" style="margin-top:6px;">
          <div style="display:flex;flex-direction:column;gap:20px;">
            <div class="dark-card">
              <div class="editorial-eyebrow">ХАРАКТЕРИСТИКИ РЕЗИДЕНЦИИ №${apt.number}</div>
              <h3 class="serif-title" style="font-size:30px;color:#fff;margin-bottom:14px;">Пространство, свет и комфорт</h3>
              <div class="grid-4" style="margin-bottom:16px;">
                <div style="background:rgba(255,255,255,0.05);padding:13px;border-radius:14px;border:1px solid rgba(255,255,255,0.08);">
                  <div style="font-size:11.5px;color:#94a3b8;">Общая площадь</div>
                  <strong style="font-size:18px;color:var(--gold-bright);">${apt.area} м²</strong>
                </div>
                <div style="background:rgba(255,255,255,0.05);padding:13px;border-radius:14px;border:1px solid rgba(255,255,255,0.08);">
                  <div style="font-size:11.5px;color:#94a3b8;">Жилая / Кухня</div>
                  <strong style="font-size:18px;color:#fff;">${apt.livingArea} / ${apt.kitchenArea} м²</strong>
                </div>
                <div style="background:rgba(255,255,255,0.05);padding:13px;border-radius:14px;border:1px solid rgba(255,255,255,0.08);">
                  <div style="font-size:11.5px;color:#94a3b8;">Высота потолков</div>
                  <strong style="font-size:18px;color:#fff;">${apt.ceilingHeight} м</strong>
                </div>
                <div style="background:rgba(255,255,255,0.05);padding:13px;border-radius:14px;border:1px solid rgba(255,255,255,0.08);">
                  <div style="font-size:11.5px;color:#94a3b8;">Цена за м²</div>
                  <strong style="font-size:16px;color:#fff;">${Visuals.fmtMln(apt.pricePerM2)}</strong>
                </div>
              </div>
              <p style="color:#cbd5e1;line-height:1.7;font-size:14.5px;">${apt.description}</p>
              <div style="margin-top:12px;font-size:13px;color:#94a3b8;">
                Отделка: <strong style="color:#fff;">${apt.finish}</strong> · Адрес: <strong style="color:#fff;">${building.address}</strong> · Сдача: <strong style="color:var(--gold-bright);">${building.delivery}</strong>
              </div>
            </div>

            <!-- District & Nearby Objects with Real Fergana Photos -->
            <div class="dark-card">
              <div class="editorial-eyebrow">ЛОКАЦИЯ И ОКРУЖЕНИЕ · ФЕРГАНА</div>
              <h3 class="serif-title" style="font-size:30px;color:#fff;margin-bottom:6px;">Всё важное — в нескольких минутах пешком</h3>
              <p style="color:#94a3b8;font-size:13.5px;margin-bottom:18px;">${building.districtDesc}</p>

              <div class="infra-grid">
                ${building.infrastructure.map((inf, idx) => `
                  <div class="infra-card">
                    <img src="${inf.photo}" alt="${inf.name}" data-suite-infra="${idx}">
                    <div class="infra-card-body">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
                        <span class="badge badge-gold">${inf.type}</span>
                        <span style="font-size:12px;font-weight:700;color:#34d399;">${inf.distance}</span>
                      </div>
                      <strong style="font-size:14.5px;color:#fff;display:block;margin-bottom:4px;">${inf.name}</strong>
                      <p style="font-size:12.5px;color:#94a3b8;line-height:1.5;">${inf.description}</p>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- Sticky Glass Purchase & Installment Card -->
          <div class="glass-panel" style="position:sticky;top:88px;padding:24px;display:flex;flex-direction:column;gap:16px;">
            <div>
              <div style="font-size:12px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.1em;">Стоимость квартиры №${apt.number}</div>
              <div class="serif-title" style="font-size:38px;color:${isSold ? '#f87171' : 'var(--gold-bright)'};line-height:1.1;margin-top:4px;">
                ${isSold ? 'Уже куплена' : AisaStore.fmtSum(apt.price)}
              </div>
            </div>

            ${!isSold ? `
              <div style="background:rgba(255,255,255,0.05);padding:16px;border-radius:16px;border:1px solid rgba(255,255,255,0.1);display:flex;flex-direction:column;gap:12px;">
                <strong style="font-size:13.5px;color:#fff;">🧮 Персональный расчёт рассрочки 0%</strong>
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:12.5px;color:#cbd5e1;margin-bottom:6px;">
                    <span>Первый взнос: <strong style="color:#fff;">${downPct}%</strong></span>
                    <strong style="color:var(--gold-bright);">${Visuals.fmtMln(downPayment)}</strong>
                  </div>
                  <input type="range" id="calc-down" min="20" max="70" step="10" value="${downPct}" style="width:100%;accent-color:#f2c96b;">
                </div>
                <div style="display:flex;gap:6px;">
                  ${[12, 24, 36].map(m => `
                    <button type="button" class="btn btn-sm ${months === m ? 'btn-gold' : 'btn-dark-ghost'}" style="flex:1;" data-calc-m="${m}">${m} мес</button>
                  `).join('')}
                </div>
                <div style="display:flex;justify-content:space-between;align-items:baseline;padding-top:10px;border-top:1px solid rgba(255,255,255,0.1);">
                  <span style="font-size:12.5px;color:#94a3b8;">Ежемесячно:</span>
                  <strong style="font-size:18px;color:#34d399;">${AisaStore.fmtSum(monthly)}</strong>
                </div>
              </div>

              <button class="btn btn-gold btn-xl" id="btn-buy-apt" style="width:100%;">
                🔑 ${isRes ? 'Оставить заявку в лист ожидания' : 'Купить / Забронировать онлайн'}
              </button>
            ` : `
              <div style="padding:14px;border-radius:14px;background:rgba(239,68,68,0.16);border:1px solid rgba(248,113,113,0.35);color:#fecaca;font-size:13px;text-align:center;">
                Эта резиденция уже продана. Выберите соседнюю свободную квартиру на этаже или запросите подбор у менеджера.
              </div>
            `}

            <button class="btn btn-glass btn-lg" id="btn-contact-seller" style="width:100%;">
              💬 Написать в отдел продаж
            </button>

            <a class="btn btn-dark-ghost" href="tel:+998905550101" style="width:100%;">
              📞 Позвонить: +998 90 555 01 01
            </a>
          </div>
        </div>
      </div>
    `;

    bindBreadcrumbs(container, app);
    container.querySelector('#suite-back-floor').onclick = () => { goTo('floor'); app.rerender(); };

    container.querySelectorAll('[data-room-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeRoomIdx = Number(btn.getAttribute('data-room-idx'));
        app.rerender();
      });
    });

    container.querySelector('#suite-fullscreen').onclick = () => app.openLightbox(apt.photos, activeRoomIdx);
    container.querySelectorAll('[data-suite-infra]').forEach(img => {
      const photos = building.infrastructure.map(i => ({ url: i.photo, caption: `${i.name} · ${i.distance}` }));
      img.addEventListener('click', () => app.openLightbox(photos, Number(img.getAttribute('data-suite-infra'))));
    });

    const calcDown = container.querySelector('#calc-down');
    if (calcDown) calcDown.addEventListener('input', (e) => { downPct = Number(e.target.value); app.rerender(); });
    container.querySelectorAll('[data-calc-m]').forEach(btn => {
      btn.addEventListener('click', () => { months = Number(btn.getAttribute('data-calc-m')); app.rerender(); });
    });

    const buyBtn = container.querySelector('#btn-buy-apt');
    if (buyBtn) buyBtn.onclick = () => openBuyModal(building, apt, state, app);
    container.querySelector('#btn-contact-seller').onclick = () => openSellerContactModal(building, apt, state, app);
  }

  function openBuyModal(building, apt, state, app) {
    const user = state.currentUser;
    const root = document.getElementById('modal-root');
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-dialog">
          <div class="modal-header">
            <h3>🔑 Бронирование резиденции №${apt.number}</h3>
            <button class="icon-btn" id="m-close">✕</button>
          </div>
          <form id="buy-apt-form">
            <div class="modal-body">
              <div style="padding:13px 15px;border-radius:14px;background:#fef9ee;border:1px solid #f0d79a;">
                <strong>${building.name} · Этаж ${apt.floor} · Кв. №${apt.number} (${apt.rooms}-комн, ${apt.area} м²)</strong>
                <div style="font-size:16px;font-weight:800;margin-top:4px;color:#9a6e18;">${AisaStore.fmtSum(apt.price)}</div>
              </div>
              <div class="form-group">
                <label class="form-label">Ваше ФИО *</label>
                <input class="input" id="buy-name" value="${user ? user.name : ''}" placeholder="Например: Абдуллох Каримов" required>
              </div>
              <div class="form-group">
                <label class="form-label">Номер телефона *</label>
                <input class="input" id="buy-phone" value="${user ? user.phone : ''}" placeholder="+998 90 123 45 67" required>
              </div>
              <div class="form-group">
                <label class="form-label">Условия оплаты</label>
                <select class="select" id="buy-pay">
                  <option>Рассрочка ${months} мес (первый взнос ${downPct}%)</option>
                  <option>100% оплата (спецскидка 5%)</option>
                  <option>Ипотека / Госсубсидия</option>
                </select>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" id="m-cancel">Отмена</button>
              <button type="submit" class="btn btn-gold">✓ Забронировать квартиру</button>
            </div>
          </form>
        </div>
      </div>
    `;
    const close = () => { root.innerHTML = ''; };
    root.querySelector('#m-close').onclick = close;
    root.querySelector('#m-cancel').onclick = close;
    root.querySelector('#buy-apt-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = root.querySelector('#buy-name').value.trim();
      const phone = root.querySelector('#buy-phone').value.trim();
      const pay = root.querySelector('#buy-pay').value;
      if (!state.currentUser) AisaStore.registerOrLogin({ name, phone, role: 'Клиент' });
      AisaStore.createPurchaseRequest({ aptId: apt.id, clientName: name, clientPhone: phone, paymentType: pay });
      close();
      app.toast('Резиденция забронирована!', `Кв. №${apt.number} закреплена за вами. Заявка передана в Отдел продаж.`, 'success');
    });
  }

  function openSellerContactModal(building, apt, state, app) {
    const user = state.currentUser;
    const root = document.getElementById('modal-root');
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-dialog">
          <div class="modal-header">
            <h3>💬 Консультация с отделом продаж</h3>
            <button class="icon-btn" id="m-close">✕</button>
          </div>
          <form id="seller-chat-form">
            <div class="modal-body">
              <div style="display:flex;gap:12px;align-items:center;padding:12px;border-radius:14px;background:#f8fafc;border:1px solid #e2e8f0;">
                <div class="brand-emblem" style="width:42px;height:42px;font-size:16px;">ДК</div>
                <div>
                  <strong>Дильноза Каримова · Персональный менеджер Vodiy House</strong>
                  <div style="font-size:12px;color:#059669;">● Онлайн · +998 91 404 22 10</div>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Ваше имя</label>
                <input class="input" id="sc-name" value="${user ? user.name : ''}" placeholder="Как к вам обращаться?" required>
              </div>
              <div class="form-group">
                <label class="form-label">Сообщение менеджеру</label>
                <textarea class="textarea" id="sc-text" required>Здравствуйте! Интересует Кв. №${apt.number} (${apt.rooms}-комн, ${apt.floor} этаж) в ${building.name}. Хочу узнать подробнее о рассрочке и записаться на показ.</textarea>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" id="m-cancel">Закрыть</button>
              <button type="submit" class="btn btn-obsidian">Отправить сообщение ➤</button>
            </div>
          </form>
        </div>
      </div>
    `;
    const close = () => { root.innerHTML = ''; };
    root.querySelector('#m-close').onclick = close;
    root.querySelector('#m-cancel').onclick = close;
    root.querySelector('#seller-chat-form').addEventListener('submit', (e) => {
      e.preventDefault();
      AisaStore.sendChatMessage('client', root.querySelector('#sc-name').value.trim(), root.querySelector('#sc-text').value.trim());
      close();
      app.toast('Сообщение доставлено!', 'Менеджер отдела продаж ответит вам в ближайшее время.', 'success');
    });
  }

  return { render, goTo };
})();
