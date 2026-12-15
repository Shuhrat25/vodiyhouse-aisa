/* ==========================================================================
   Client Portal (Vodiy House)
   Step 1: Company Landing ("Посмотреть квартиры")
   Step 2: Top-Down Map with Address Search & Numbered Houses
   Step 3: Interactive 3D Building (10 floors x 5 apts, floor hover highlight)
   Step 4: Top-Down Floor Plan (5 apts with prices / "Уже куплена", hover highlight)
   Step 5: Apartment Detail + Photos + District/Infrastructure + Buy & Contact Seller
   ========================================================================== */

window.ClientPortal = (() => {
  let step = 'home'; // 'home' | 'map' | 'building3d' | 'floor' | 'apartment'
  let mapSearch = '';
  let selectedBuildingId = null;
  let selectedFloor = null;
  let selectedAptId = null;
  let downPct = 30;
  let months = 24;

  function goTo(newStep) {
    step = newStep;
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

  function render(container, app) {
    const state = AisaStore.getState();
    const building = state.buildings.find(b => b.id === selectedBuildingId) || null;
    const foundApt = selectedAptId ? AisaStore.findApartment(selectedAptId) : null;

    if (step === 'home') return renderHome(container, state, app);
    if (step === 'map') return renderMap(container, state, app);
    if (step === 'building3d' && building) return renderBuilding3D(container, building, app);
    if (step === 'floor' && building && selectedFloor) return renderFloorPlan(container, building, selectedFloor, app);
    if (step === 'apartment' && foundApt) return renderApartmentDetail(container, foundApt.building, foundApt.apartment, state, app);

    step = 'home';
    renderHome(container, state, app);
  }

  function renderStepper(building, floor, apt) {
    return `
      <div class="drill-stepper">
        <button class="step-crumb done" data-step="home">🏛️ О компании</button>
        <span class="step-sep">›</span>
        <button class="step-crumb ${step === 'map' ? 'active' : 'done'}" data-step="map">🗺️ Карта домов (Вид сверху)</button>
        ${building ? `
          <span class="step-sep">›</span>
          <button class="step-crumb ${step === 'building3d' ? 'active' : 'done'}" data-step="building3d">🏢 Дом №${building.number} (3D)</button>
        ` : ''}
        ${floor ? `
          <span class="step-sep">›</span>
          <button class="step-crumb ${step === 'floor' ? 'active' : 'done'}" data-step="floor">📐 Этаж ${floor} (План)</button>
        ` : ''}
        ${apt ? `
          <span class="step-sep">›</span>
          <button class="step-crumb active" data-step="apartment">🔑 Кв. №${apt.number}</button>
        ` : ''}
      </div>
    `;
  }

  function bindStepper(container, app) {
    container.querySelectorAll('[data-step]').forEach(btn => {
      btn.addEventListener('click', () => {
        goTo(btn.dataset.step);
        app.rerender();
      });
    });
  }

  // STEP 1: COMPANY HOME
  function renderHome(container, state, app) {
    const totalApts = state.buildings.reduce((s, b) => s + b.apartments.length, 0);
    const freeApts = state.buildings.reduce((s, b) => s + b.apartments.filter(a => a.status === 'available').length, 0);

    container.innerHTML = `
      <section class="hero-banner">
        <div class="hero-left">
          <span class="badge badge-gold" style="background:rgba(227,184,89,0.2);color:#fef08a;">🏆 Агентство новостроек №1 в Фергане</span>
          <h1 class="hero-title">
            <span>Vodiy House</span> — ваш идеальный дом в Фергане с 3D-выбором квартир
          </h1>
          <p class="hero-text">
            Мы объединили лучшие жилые комплексы Ферганы в единой системе <strong>AISA</strong>: смотрите расположение домов на карте сверху, выбирайте этаж прямо на 3D-модели здания, сравнивайте планировки с актуальными ценами и бронируйте квартиру напрямую без переплат.
          </p>
          <div class="hero-cta">
            <button class="btn btn-gold btn-xl" id="cta-view-apts">🏢 Посмотреть квартиры на карте →</button>
            <button class="btn btn-dark-ghost btn-lg" id="cta-open-tg">✈ Поиск в Telegram-боте</button>
            ${!state.currentUser ? `<button class="btn btn-dark-ghost btn-lg" id="cta-open-auth">👤 Регистрация / Вход</button>` : ''}
          </div>
        </div>

        <div class="hero-stats">
          <div class="hero-stat-box">
            <strong>${state.buildings.length} ЖК</strong>
            <span>Актуальных жилых комплексов на карте Ферганы</span>
          </div>
          <div class="hero-stat-box">
            <strong>${freeApts} из ${totalApts}</strong>
            <span>Свободных квартир с точными ценами онлайн</span>
          </div>
          <div class="hero-stat-box">
            <strong>0% / 36 мес</strong>
            <span>Прямая рассрочка от застройщика без банков</span>
          </div>
          <div class="hero-stat-box">
            <strong>3D-тур</strong>
            <span>Выбор дома → этажа → планировки и фото района</span>
          </div>
        </div>
      </section>

      <div class="grid-3">
        <div class="card">
          <div class="card-body">
            <div style="font-size:28px;margin-bottom:8px;">🗺️</div>
            <h3>1. Карта и вид сверху</h3>
            <p style="color:var(--text-secondary);margin-top:6px;">Введите нужную улицу или район Ферганы — на карте сразу отобразятся все дома Vodiy House с номерами и ближайшей инфраструктурой.</p>
          </div>
        </div>
        <div class="card">
          <div class="card-body">
            <div style="font-size:28px;margin-bottom:8px;">🏢</div>
            <h3>2. Интерактивный 3D-дом</h3>
            <p style="color:var(--text-secondary);margin-top:6px;">Наводите мышью по этажам 10-этажного дома — каждый этаж подсвечивается и показывает количество свободных квартир и цены.</p>
          </div>
        </div>
        <div class="card">
          <div class="card-body">
            <div style="font-size:28px;margin-bottom:8px;">🔑</div>
            <h3>3. План этажа и покупка</h3>
            <p style="color:var(--text-secondary);margin-top:6px;">На виде сверху видно каждую из 5 квартир с ценой или статусом «Уже куплена». Внутри — фото квартиры, маршрутки, больницы и кнопка покупки.</p>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3>✨ Жилые комплексы Vodiy House</h3>
          <button class="btn btn-obsidian btn-sm" id="btn-all-on-map">Открыть все на карте →</button>
        </div>
        <div class="card-body">
          <div class="grid-2">
            ${state.buildings.map(b => {
              const avail = b.apartments.filter(a => a.status === 'available').length;
              const minP = Math.min(...b.apartments.filter(a => a.status === 'available').map(a => a.price), b.apartments[0]?.price || 380000000);
              return `
                <div style="border:1.5px solid var(--border);border-radius:16px;padding:18px;display:flex;flex-direction:column;gap:10px;cursor:pointer;transition:all 0.2s;" data-quick-building="${b.id}">
                  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
                    <div>
                      <span class="badge badge-gold">Дом №${b.number}</span>
                      <h4 style="font-size:17px;margin-top:6px;">${b.name}</h4>
                      <div style="font-size:12.5px;color:var(--text-muted);">📍 ${b.address} · Сдача: ${b.delivery}</div>
                    </div>
                    <span class="badge badge-emerald">${avail} своб.</span>
                  </div>
                  <p style="font-size:13px;color:var(--text-secondary);">${b.districtDesc}</p>
                  <div style="display:flex;justify-content:space-between;align-items:center;padding-top:10px;border-top:1px solid var(--border);">
                    <strong style="font-size:15px;color:var(--obsidian);">от ${Visuals.fmtMln(minP)}</strong>
                    <span class="btn btn-gold btn-sm">Открыть 3D-дом →</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    container.querySelector('#cta-view-apts').onclick = () => { step = 'map'; app.rerender(); };
    container.querySelector('#btn-all-on-map').onclick = () => { step = 'map'; app.rerender(); };
    container.querySelector('#cta-open-tg').onclick = () => app.switchMode('tgbot');
    const authBtn = container.querySelector('#cta-open-auth');
    if (authBtn) authBtn.onclick = () => app.openAuthModal();

    container.querySelectorAll('[data-quick-building]').forEach(el => {
      el.addEventListener('click', () => {
        selectedBuildingId = el.dataset.quickBuilding;
        step = 'building3d';
        app.rerender();
      });
    });
  }

  // STEP 2: INTERACTIVE TOP-DOWN MAP WITH ADDRESS SEARCH
  function renderMap(container, state, app) {
    const filtered = state.buildings.filter(b =>
      !mapSearch || `${b.name} ${b.address} дом ${b.number} ${b.district}`.toLowerCase().includes(mapSearch.toLowerCase())
    );

    container.innerHTML = `
      ${renderStepper(null, null, null)}

      <div class="card">
        <div class="card-header">
          <div>
            <h3>🗺️ Карта объектов Vodiy House (Вид сверху)</h3>
            <p style="font-size:12.5px;color:var(--text-muted);">Введите адрес или выберите дом с номером прямо на карте</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <input class="input" id="map-address-search" style="width:300px;" placeholder="🔍 Введите адрес (напр. Сайилгох, Киргили, Дом 1)..." value="${mapSearch}">
            ${mapSearch ? `<button class="btn btn-secondary btn-sm" id="clear-map-search">Сбросить</button>` : ''}
          </div>
        </div>
        <div class="card-body">
          <div class="grid-main-side">
            <div class="visual-stage">
              ${Visuals.renderTopDownMap(state.buildings, mapSearch)}
            </div>

            <div style="display:flex;flex-direction:column;gap:12px;">
              <h4 style="font-size:15px;">Дома на карте (${filtered.length})</h4>
              ${filtered.map(b => {
                const avail = b.apartments.filter(a => a.status === 'available').length;
                const minP = Math.min(...b.apartments.filter(a => a.status === 'available').map(a => a.price), b.apartments[0]?.price || 380000000);
                return `
                  <div class="hover-info-panel" style="cursor:pointer;border-color:var(--border);" data-list-building="${b.id}">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <span class="badge badge-gold">Дом №${b.number}</span>
                      <span class="badge badge-emerald">Свободно: ${avail} кв.</span>
                    </div>
                    <strong style="font-size:15px;">${b.name}</strong>
                    <div style="font-size:12.5px;color:var(--text-muted);">📍 ${b.address}</div>
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <span style="font-weight:700;color:var(--obsidian);">от ${Visuals.fmtMln(minP)}</span>
                      <span class="btn btn-gold btn-sm">3D-вид дома →</span>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    bindStepper(container, app);

    const searchInp = container.querySelector('#map-address-search');
    searchInp.addEventListener('input', (e) => {
      mapSearch = e.target.value;
      app.rerender();
      const el = document.querySelector('#map-address-search');
      if (el) { el.focus(); el.setSelectionRange(mapSearch.length, mapSearch.length); }
    });

    const clearBtn = container.querySelector('#clear-map-search');
    if (clearBtn) clearBtn.onclick = () => { mapSearch = ''; app.rerender(); };

    container.querySelectorAll('[data-select-building], [data-list-building]').forEach(el => {
      el.addEventListener('click', () => {
        selectedBuildingId = el.dataset.selectBuilding || el.dataset.listBuilding;
        step = 'building3d';
        app.rerender();
      });
    });
  }

  // STEP 3: 3D BUILDING (10 FLOORS x 5 APTS, FLOOR HOVER HIGHLIGHT)
  function renderBuilding3D(container, building, app) {
    container.innerHTML = `
      ${renderStepper(building, null, null)}

      <div class="card">
        <div class="card-header">
          <div>
            <h3>🏢 ${building.name} — 3D-выбор этажа</h3>
            <p style="font-size:12.5px;color:var(--text-muted);">📍 ${building.address} · ${building.floorsCount} этажей · по 5 квартир на этаже · Проведите мышкой по этажам и нажмите на нужный</p>
          </div>
          <button class="btn btn-secondary btn-sm" id="b3d-back-map">← Назад к карте</button>
        </div>

        <div class="card-body">
          <div class="grid-main-side">
            <div class="visual-stage" id="stage-3d">
              ${Visuals.render3DBuilding(building)}
            </div>

            <div style="display:flex;flex-direction:column;gap:16px;">
              <div class="hover-info-panel" id="floor-hover-card">
                <span class="badge badge-gold" style="width:fit-content;">✨ Наведите мышь на любой этаж 3D-дома</span>
                <h3 id="fh-title">Этаж 5 · Дом №${building.number}</h3>
                <p id="fh-stats" style="color:var(--text-secondary);font-size:13.5px;">Выберите этаж на 3D-модели слева или из быстрого списка ниже, чтобы открыть вид сверху на 5 квартир.</p>
                <div id="fh-apts-preview" style="display:flex;flex-direction:column;gap:6px;"></div>
                <button class="btn btn-gold" id="fh-open-btn" data-open-floor="5">📐 Открыть план 5-го этажа (Вид сверху) →</button>
              </div>

              <div class="card">
                <div class="card-header"><h4>Быстрый выбор этажа (1–${building.floorsCount})</h4></div>
                <div class="card-body" style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;">
                  ${Array.from({ length: building.floorsCount }, (_, i) => building.floorsCount - i).map(f => {
                    const free = building.apartments.filter(a => a.floor === f && a.status === 'available').length;
                    return `
                      <button class="btn ${free > 0 ? 'btn-secondary' : 'btn-ghost'} btn-sm" data-pick-floor="${f}" style="flex-direction:column;gap:2px;padding:8px 4px;">
                        <strong>${f} эт.</strong>
                        <span style="font-size:10px;color:${free > 0 ? 'var(--emerald)' : 'var(--text-muted)'};">${free}/5</span>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    bindStepper(container, app);
    container.querySelector('#b3d-back-map').onclick = () => { goTo('map'); app.rerender(); };

    const updateHoverInfo = (floorNum) => {
      const fApts = building.apartments.filter(a => a.floor === floorNum);
      const free = fApts.filter(a => a.status === 'available');
      const sold = fApts.filter(a => a.status === 'sold').length;
      const minP = free.length ? Math.min(...free.map(a => a.price)) : null;

      container.querySelector('#fh-title').textContent = `Этаж ${floorNum} · Дом №${building.number}`;
      container.querySelector('#fh-stats').innerHTML = `
        Свободно: <strong style="color:var(--emerald);">${free.length} из 5 кв.</strong> · Куплено: <strong>${sold}</strong>
        ${minP ? `<br>Минимальная цена на этаже: <strong>${Visuals.fmtMln(minP)}</strong>` : '<br>На этом этаже все квартиры проданы или в брони.'}
      `;
      container.querySelector('#fh-apts-preview').innerHTML = fApts.map(a => `
        <div style="display:flex;justify-content:space-between;font-size:12.5px;padding:6px 10px;border-radius:8px;background:var(--surface-muted);">
          <span><strong>Кв. №${a.number}</strong> · ${a.rooms}-комн · ${a.area} м²</span>
          <strong style="color:${a.status === 'available' ? 'var(--emerald)' : a.status === 'reserved' ? 'var(--amber)' : 'var(--danger)'};">
            ${a.status === 'available' ? Visuals.fmtMln(a.price) : a.status === 'reserved' ? 'Бронь' : 'Уже куплена'}
          </strong>
        </div>
      `).join('');
      const openBtn = container.querySelector('#fh-open-btn');
      openBtn.textContent = `📐 Открыть план ${floorNum}-го этажа (Вид сверху) →`;
      openBtn.dataset.openFloor = floorNum;
    };

    updateHoverInfo(5);

    container.querySelectorAll('[data-floor-3d]').forEach(g => {
      const f = Number(g.getAttribute('data-floor-3d'));
      g.addEventListener('mouseenter', () => updateHoverInfo(f));
      g.addEventListener('click', () => {
        selectedFloor = f;
        step = 'floor';
        app.rerender();
      });
    });

    container.querySelectorAll('[data-pick-floor]').forEach(btn => {
      const f = Number(btn.getAttribute('data-pick-floor'));
      btn.addEventListener('mouseenter', () => {
        updateHoverInfo(f);
        container.querySelectorAll('[data-floor-3d]').forEach(g => g.classList.toggle('hovered', Number(g.getAttribute('data-floor-3d')) === f));
      });
      btn.addEventListener('mouseleave', () => {
        container.querySelectorAll('[data-floor-3d]').forEach(g => g.classList.remove('hovered'));
      });
      btn.addEventListener('click', () => {
        selectedFloor = f;
        step = 'floor';
        app.rerender();
      });
    });

    container.querySelector('#fh-open-btn').addEventListener('click', (e) => {
      selectedFloor = Number(e.currentTarget.dataset.openFloor);
      step = 'floor';
      app.rerender();
    });
  }

  // STEP 4: TOP-DOWN FLOOR PLAN (5 APTS WITH PRICES / "УЖЕ КУПЛЕНА" & HOVER HIGHLIGHT)
  function renderFloorPlan(container, building, floorNum, app) {
    const fApts = building.apartments.filter(a => a.floor === floorNum).sort((a, b) => a.indexOnFloor - b.indexOnFloor);

    container.innerHTML = `
      ${renderStepper(building, floorNum, null)}

      <div class="card">
        <div class="card-header">
          <div>
            <h3>📐 План ${floorNum}-го этажа (Вид сверху) · Дом №${building.number}</h3>
            <p style="font-size:12.5px;color:var(--text-muted);">Наведите на любую квартиру для подсветки — нажмите, чтобы посмотреть фото, описание и район</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <button class="btn btn-secondary btn-sm" id="floor-prev" ${floorNum <= 1 ? 'disabled' : ''}>← ${floorNum - 1} этаж</button>
            <span class="badge badge-gold">Этаж ${floorNum} / ${building.floorsCount}</span>
            <button class="btn btn-secondary btn-sm" id="floor-next" ${floorNum >= building.floorsCount ? 'disabled' : ''}>${floorNum + 1} этаж →</button>
            <button class="btn btn-obsidian btn-sm" id="floor-back-3d">🏢 Назад к 3D-дому</button>
          </div>
        </div>

        <div class="card-body">
          <div class="grid-main-side">
            <div class="visual-stage">
              ${Visuals.renderFloorPlanTopDown(building, floorNum)}
            </div>

            <div style="display:flex;flex-direction:column;gap:12px;">
              <div class="hover-info-panel" id="apt-hover-box">
                <span class="badge badge-gold" style="width:fit-content;">👆 Квартиры на ${floorNum}-м этаже</span>
                <p style="font-size:13px;color:var(--text-secondary);">Наведите курсор на квартиру на плане слева или выберите её из списка ниже:</p>
              </div>

              ${fApts.map(a => `
                <div style="background:var(--surface);border:1.5px solid ${a.status === 'available' ? 'rgba(5,150,105,0.4)' : a.status === 'reserved' ? 'rgba(217,119,6,0.45)' : 'var(--border)'};border-radius:14px;padding:13px 15px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:10px;transition:all 0.18s;" data-open-apt="${a.id}">
                  <div>
                    <strong style="font-size:15px;">Кв. №${a.number}</strong>
                    <div style="font-size:12.5px;color:var(--text-muted);">${a.rooms}-комн · ${a.area} м² · Кухня ${a.kitchenArea} м²</div>
                  </div>
                  <div style="text-align:right;">
                    ${a.status === 'available'
                      ? `<div style="font-weight:800;color:var(--emerald);font-size:14.5px;">${Visuals.fmtMln(a.price)}</div><span style="font-size:11px;color:var(--text-muted);">Свободна →</span>`
                      : a.status === 'reserved'
                        ? `<span class="badge badge-amber">Забронирована</span>`
                        : `<span class="badge badge-danger">Уже куплена</span>`
                    }
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    bindStepper(container, app);
    container.querySelector('#floor-back-3d').onclick = () => { goTo('building3d'); app.rerender(); };
    const prevBtn = container.querySelector('#floor-prev');
    const nextBtn = container.querySelector('#floor-next');
    if (prevBtn) prevBtn.onclick = () => { selectedFloor = Math.max(1, floorNum - 1); app.rerender(); };
    if (nextBtn) nextBtn.onclick = () => { selectedFloor = Math.min(building.floorsCount, floorNum + 1); app.rerender(); };

    const hoverBox = container.querySelector('#apt-hover-box');
    const showAptHover = (apt) => {
      hoverBox.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:16px;">Квартира №${apt.number}</strong>
          <span class="badge ${apt.status === 'available' ? 'badge-emerald' : apt.status === 'reserved' ? 'badge-amber' : 'badge-danger'}">
            ${apt.status === 'available' ? 'Свободна' : apt.status === 'reserved' ? 'Бронь' : 'Уже куплена'}
          </span>
        </div>
        <div style="font-size:13px;color:var(--text-secondary);">
          ${apt.rooms}-комнатная · Общая: <strong>${apt.area} м²</strong> · Кухня: <strong>${apt.kitchenArea} м²</strong> · Потолки ${apt.ceilingHeight} м
        </div>
        <div style="font-size:18px;font-weight:800;color:var(--obsidian);">
          ${apt.status === 'sold' ? 'Уже куплена' : AisaStore.fmtSum(apt.price)}
        </div>
      `;
    };

    container.querySelectorAll('[data-select-apt], [data-open-apt]').forEach(el => {
      const id = el.dataset.selectApt || el.dataset.openApt;
      const apt = fApts.find(x => x.id === id);
      if (apt) el.addEventListener('mouseenter', () => showAptHover(apt));
      el.addEventListener('click', () => {
        selectedAptId = id;
        step = 'apartment';
        app.rerender();
      });
    });
  }

  // STEP 5: FULL APARTMENT DETAIL + PHOTOS + DISTRICT/INFRASTRUCTURE + BUY & CONTACT SELLER
  function renderApartmentDetail(container, building, apt, state, app) {
    const downPayment = Math.round(apt.price * (downPct / 100));
    const monthly = Math.round((apt.price - downPayment) / months);
    const isSold = apt.status === 'sold';
    const isRes = apt.status === 'reserved';

    container.innerHTML = `
      ${renderStepper(building, apt.floor, apt)}

      <div class="grid-main-side">
        <!-- Left: Photos & Specs & Infrastructure -->
        <div style="display:flex;flex-direction:column;gap:18px;">
          <div class="card">
            <div class="card-header">
              <div>
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <span class="badge badge-gold">Дом №${building.number} · Этаж ${apt.floor}</span>
                  <span class="badge ${isSold ? 'badge-danger' : isRes ? 'badge-amber' : 'badge-emerald'}">
                    ${isSold ? '✕ Уже куплена' : isRes ? '⏳ Забронирована' : '✓ Свободна к покупке'}
                  </span>
                </div>
                <h2 style="font-size:22px;margin-top:6px;">Квартира №${apt.number} · ${apt.rooms}-комнатная (${apt.area} м²)</h2>
                <p style="font-size:13px;color:var(--text-muted);">${building.name} · 📍 ${building.address}</p>
              </div>
              <button class="btn btn-secondary btn-sm" id="apt-back-floor">← Назад к плану этажа</button>
            </div>
            <div class="card-body" style="display:flex;flex-direction:column;gap:18px;">
              <!-- Photos -->
              <div>
                <h4 style="margin-bottom:10px;">📸 Снимки квартиры (${apt.photos.length})</h4>
                <div class="photo-gallery">
                  ${apt.photos.map((p, idx) => `
                    <div class="photo-card" data-apt-photo="${idx}">
                      <img src="${p.url}" alt="${p.caption}">
                      <div class="photo-card-cap">${p.caption}</div>
                    </div>
                  `).join('')}
                </div>
              </div>

              <!-- Key Specs -->
              <div class="grid-4" style="grid-template-columns:repeat(4,1fr);">
                <div style="background:var(--surface-muted);padding:12px;border-radius:12px;border:1px solid var(--border);">
                  <div style="font-size:11.5px;color:var(--text-muted);">Общая площадь</div>
                  <strong style="font-size:16px;">${apt.area} м²</strong>
                </div>
                <div style="background:var(--surface-muted);padding:12px;border-radius:12px;border:1px solid var(--border);">
                  <div style="font-size:11.5px;color:var(--text-muted);">Жилая / Кухня</div>
                  <strong style="font-size:16px;">${apt.livingArea} / ${apt.kitchenArea} м²</strong>
                </div>
                <div style="background:var(--surface-muted);padding:12px;border-radius:12px;border:1px solid var(--border);">
                  <div style="font-size:11.5px;color:var(--text-muted);">Потолки / Отделка</div>
                  <strong style="font-size:14px;">${apt.ceilingHeight} м</strong>
                </div>
                <div style="background:var(--surface-muted);padding:12px;border-radius:12px;border:1px solid var(--border);">
                  <div style="font-size:11.5px;color:var(--text-muted);">Цена за м²</div>
                  <strong style="font-size:14.5px;">${Visuals.fmtMln(apt.pricePerM2)}</strong>
                </div>
              </div>

              <div>
                <h4 style="margin-bottom:6px;">📝 Описание квартиры</h4>
                <p style="color:var(--text-secondary);line-height:1.65;">${apt.description}</p>
                <div style="margin-top:8px;font-size:13px;color:var(--text-muted);">Отделка: <strong>${apt.finish}</strong> · Срок сдачи дома: <strong>${building.delivery}</strong></div>
              </div>
            </div>
          </div>

          <!-- District & Infrastructure (Маршрутки, Больницы, Школы + их фото!) -->
          <div class="card">
            <div class="card-header">
              <div>
                <h3>🌆 О доме, районе и ближайших объектах</h3>
                <p style="font-size:12.5px;color:var(--text-muted);margin-top:2px;">${building.districtDesc}</p>
              </div>
              <span class="badge badge-info">${building.infrastructure.length} объектов рядом</span>
            </div>
            <div class="card-body">
              <div class="infra-grid">
                ${building.infrastructure.map((inf, idx) => `
                  <div class="infra-card">
                    <img src="${inf.photo}" alt="${inf.name}" data-infra-photo="${idx}">
                    <div class="infra-card-body">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
                        <span class="badge badge-gold">${inf.type}</span>
                        <span style="font-size:11.5px;font-weight:700;color:var(--emerald);">${inf.distance}</span>
                      </div>
                      <strong style="font-size:14px;display:block;margin-bottom:4px;">${inf.name}</strong>
                      <p style="font-size:12.5px;color:var(--text-secondary);line-height:1.45;">${inf.description}</p>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- Right Sticky Buy / Contact / Installment Card -->
        <div class="card" style="position:sticky;top:84px;">
          <div class="card-header" style="background:var(--obsidian);color:#fff;">
            <div>
              <div style="font-size:12px;color:#cbd5e1;">Стоимость квартиры №${apt.number}</div>
              <div style="font-family:var(--font-display);font-size:24px;font-weight:800;color:var(--gold-bright);margin-top:2px;">
                ${isSold ? 'Уже куплена' : AisaStore.fmtSum(apt.price)}
              </div>
            </div>
          </div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:14px;">
            ${!isSold ? `
              <div style="background:var(--surface-muted);padding:14px;border-radius:13px;border:1px solid var(--border);display:flex;flex-direction:column;gap:10px;">
                <strong style="font-size:13.5px;">🧮 Калькулятор рассрочки 0%</strong>
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;">
                    <span>Первоначальный взнос: <strong>${downPct}%</strong></span>
                    <strong>${Visuals.fmtMln(downPayment)}</strong>
                  </div>
                  <input type="range" id="calc-down" min="20" max="70" step="10" value="${downPct}" style="width:100%;accent-color:var(--gold);">
                </div>
                <div style="display:flex;gap:6px;">
                  ${[12, 24, 36].map(m => `
                    <button type="button" class="btn btn-sm ${months === m ? 'btn-obsidian' : 'btn-secondary'}" style="flex:1;" data-calc-m="${m}">${m} мес</button>
                  `).join('')}
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;padding-top:8px;border-top:1px solid var(--border);">
                  <span style="font-size:12.5px;color:var(--text-muted);">Ежемесячный платёж:</span>
                  <strong style="font-size:16px;color:var(--emerald);">${AisaStore.fmtSum(monthly)}</strong>
                </div>
              </div>

              <button class="btn btn-gold btn-xl" id="btn-buy-apt" style="width:100%;">
                🔑 ${isRes ? 'Оставить заявку (в очереди)' : 'Купить / Забронировать'}
              </button>
            ` : `
              <div style="padding:14px;border-radius:12px;background:var(--danger-soft);color:var(--danger);font-weight:600;text-align:center;">
                Эта квартира уже куплена. Выберите другую свободную квартиру на этаже или оставьте заявку продавцу на похожий вариант.
              </div>
            `}

            <button class="btn btn-obsidian btn-lg" id="btn-contact-seller" style="width:100%;">
              📞 Связаться с продавцом
            </button>

            <a class="btn btn-secondary" href="tel:+998905550101" style="width:100%;">
              📱 Позвонить в офис: +998 90 555 01 01
            </a>

            <button class="btn btn-ghost btn-sm" id="btn-open-tg-apt" style="width:100%;">
              ✈ Открыть подбор в Telegram-боте
            </button>
          </div>
        </div>
      </div>
    `;

    bindStepper(container, app);
    container.querySelector('#apt-back-floor').onclick = () => { goTo('floor'); app.rerender(); };

    container.querySelectorAll('[data-apt-photo]').forEach(el => {
      el.addEventListener('click', () => app.openLightbox(apt.photos, Number(el.dataset.aptPhoto)));
    });
    container.querySelectorAll('[data-infra-photo]').forEach(el => {
      const photos = building.infrastructure.map(i => ({ url: i.photo, caption: `${i.name} · ${i.distance}` }));
      el.addEventListener('click', () => app.openLightbox(photos, Number(el.dataset.infraPhoto)));
    });

    const calcDown = container.querySelector('#calc-down');
    if (calcDown) {
      calcDown.addEventListener('input', (e) => { downPct = Number(e.target.value); app.rerender(); });
    }
    container.querySelectorAll('[data-calc-m]').forEach(btn => {
      btn.addEventListener('click', () => { months = Number(btn.dataset.calcM); app.rerender(); });
    });

    const buyBtn = container.querySelector('#btn-buy-apt');
    if (buyBtn) buyBtn.onclick = () => openBuyModal(building, apt, state, app);

    container.querySelector('#btn-contact-seller').onclick = () => openSellerContactModal(building, apt, state, app);
    container.querySelector('#btn-open-tg-apt').onclick = () => app.switchMode('tgbot');
  }

  function openBuyModal(building, apt, state, app) {
    const user = state.currentUser;
    const root = document.getElementById('modal-root');
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-dialog">
          <div class="modal-header">
            <h3>🔑 Покупка / Бронирование Кв. №${apt.number}</h3>
            <button class="icon-btn" id="m-close">✕</button>
          </div>
          <form id="buy-apt-form">
            <div class="modal-body">
              <div style="padding:12px 14px;border-radius:12px;background:var(--gold-soft);border:1px solid rgba(200,155,60,0.3);">
                <strong>${building.name} · Этаж ${apt.floor} · Кв. №${apt.number} (${apt.rooms}-комн, ${apt.area} м²)</strong>
                <div style="font-size:15px;font-weight:800;margin-top:3px;">${AisaStore.fmtSum(apt.price)}</div>
              </div>
              <div class="form-group">
                <label class="form-label">Ваше ФИО *</label>
                <input class="input" id="buy-name" value="${user ? user.name : ''}" placeholder="Например: Абдуллох Каримов" required>
              </div>
              <div class="form-group">
                <label class="form-label">Телефон для связи *</label>
                <input class="input" id="buy-phone" value="${user ? user.phone : ''}" placeholder="+998 90 123 45 67" required>
              </div>
              <div class="form-group">
                <label class="form-label">Способ покупки</label>
                <select class="select" id="buy-pay">
                  <option>Рассрочка ${months} мес (взнос ${downPct}%)</option>
                  <option>100% оплата (скидка 5%)</option>
                  <option>Ипотека / Субсидия</option>
                </select>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" id="m-cancel">Отмена</button>
              <button type="submit" class="btn btn-gold">✓ Подтвердить бронь и отправить в отдел продаж</button>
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
      app.toast('Заявка принята!', `Кв. №${apt.number} забронирована. Менеджер отдела продаж свяжется с вами в течение 10 минут.`, 'success');
    });
  }

  function openSellerContactModal(building, apt, state, app) {
    const user = state.currentUser;
    const root = document.getElementById('modal-root');
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-dialog">
          <div class="modal-header">
            <h3>📞 Связаться с продавцом (Отдел продаж)</h3>
            <button class="icon-btn" id="m-close">✕</button>
          </div>
          <form id="seller-chat-form">
            <div class="modal-body">
              <div style="display:flex;gap:10px;align-items:center;padding:12px;border-radius:12px;background:var(--surface-muted);">
                <div class="brand-emblem" style="width:42px;height:42px;">ДК</div>
                <div>
                  <strong>Дильноза Каримова · Отдел продаж Vodiy House</strong>
                  <div style="font-size:12px;color:var(--emerald);">● Онлайн · +998 91 404 22 10</div>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Ваше имя</label>
                <input class="input" id="sc-name" value="${user ? user.name : ''}" placeholder="Как к вам обращаться?" required>
              </div>
              <div class="form-group">
                <label class="form-label">Ваш вопрос по квартире №${apt.number}</label>
                <textarea class="textarea" id="sc-text" required>Здравствуйте! Меня интересует Кв. №${apt.number} (${apt.rooms}-комн, ${apt.floor} этаж) в ${building.name}. Можно уточнить условия рассрочки и записаться на просмотр?</textarea>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" id="m-cancel">Закрыть</button>
              <button type="submit" class="btn btn-obsidian">Отправить продавцу ➤</button>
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
      app.toast('Сообщение отправлено!', 'Продавец получил ваш вопрос в чате Отдела продаж.', 'success');
    });
  }

  return { render, goTo };
})();
