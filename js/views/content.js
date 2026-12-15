/* ==========================================================================
   Content & Developer Department (Контент-отдел / Кабинет застройщика)
   - Add new Houses / Complexes straight onto the top-down map
   - Edit Apartment details, prices, statuses & upload real photos
   - Add District & Infrastructure objects (маршрутки, больницы, школы + фото)
   ========================================================================== */

window.ContentView = (() => {
  let tab = 'buildings'; // 'buildings' | 'apartments' | 'infrastructure'
  let selBuildingId = 'b1';
  let selFloor = 1;
  let selAptId = null;

  function render(container, app) {
    const state = AisaStore.getState();
    const building = state.buildings.find(b => b.id === selBuildingId) || state.buildings[0];
    selBuildingId = building.id;

    container.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;">
        <div>
          <h2 style="font-size:22px;">📐 Контент-отдел / Кабинет застройщика</h2>
          <p style="font-size:13px;color:var(--text-muted);">Добавляйте новые дома на карту, редактируйте квартиры, цены, фото и объекты инфраструктуры района</p>
        </div>
        <div class="tabs-bar">
          <button class="tab-btn ${tab === 'buildings' ? 'active' : ''}" data-ct="buildings">🏗️ Дома и ЖК (${state.buildings.length})</button>
          <button class="tab-btn ${tab === 'apartments' ? 'active' : ''}" data-ct="apartments">🔑 Квартиры и фото</button>
          <button class="tab-btn ${tab === 'infrastructure' ? 'active' : ''}" data-ct="infrastructure">🚌 Инфраструктура района</button>
        </div>
      </div>

      <div id="content-tab-body"></div>
    `;

    container.querySelectorAll('[data-ct]').forEach(btn => {
      btn.addEventListener('click', () => { tab = btn.dataset.ct; app.rerender(); });
    });

    const body = container.querySelector('#content-tab-body');
    if (tab === 'buildings') renderBuildingsEditor(body, state, app);
    else if (tab === 'apartments') renderApartmentsEditor(body, state, building, app);
    else renderInfraEditor(body, state, building, app);
  }

  function renderBuildingsEditor(body, state, app) {
    body.innerHTML = `
      <div class="grid-main-side">
        <div class="card">
          <div class="card-header"><h3>🗺️ Все дома на карте (${state.buildings.length})</h3></div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>№</th><th>Название ЖК</th><th>Адрес</th><th>Этажей / Кв.</th><th>Срок сдачи</th></tr></thead>
              <tbody>
                ${state.buildings.map(b => `
                  <tr>
                    <td><span class="badge badge-gold">Дом №${b.number}</span></td>
                    <td><strong>${b.name}</strong></td>
                    <td>${b.address}</td>
                    <td>${b.floorsCount} эт. · ${b.apartments.length} кв.</td>
                    <td>${b.delivery}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h3>➕ Добавить новый дом на карту</h3></div>
          <div class="card-body">
            <form id="add-building-form" style="display:flex;flex-direction:column;gap:12px;">
              <div class="form-group">
                <label class="form-label">Короткое название на карте *</label>
                <input class="input" id="nb-short" placeholder="ЖК Фергана Плаза" required>
              </div>
              <div class="form-group">
                <label class="form-label">Адрес объекта *</label>
                <input class="input" id="nb-addr" placeholder="г. Фергана, ул. Бобура, 25" required>
              </div>
              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label">Район</label>
                  <input class="input" id="nb-dist" value="Центр Ферганы">
                </div>
                <div class="form-group">
                  <label class="form-label">Срок сдачи</label>
                  <input class="input" id="nb-deliv" value="IV кв. 2027">
                </div>
                <div class="form-group">
                  <label class="form-label">Кол-во этажей</label>
                  <input class="input" type="number" id="nb-floors" value="10" min="5" max="16">
                </div>
                <div class="form-group">
                  <label class="form-label">Цена за м² (сум)</label>
                  <input class="input" type="number" id="nb-price" value="8900000">
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Описание района и дома</label>
                <textarea class="textarea" id="nb-desc" placeholder="Опишите преимущества дома, двор, паркинг..."></textarea>
              </div>
              <button type="submit" class="btn btn-gold btn-lg">✓ Опубликовать дом на 3D-карте</button>
            </form>
          </div>
        </div>
      </div>
    `;

    body.querySelector('#add-building-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const shortName = body.querySelector('#nb-short').value.trim();
      const b = AisaStore.addBuilding({
        shortName,
        name: `${shortName} — Новый корпус`,
        address: body.querySelector('#nb-addr').value.trim(),
        district: body.querySelector('#nb-dist').value.trim(),
        delivery: body.querySelector('#nb-deliv').value.trim(),
        floorsCount: body.querySelector('#nb-floors').value,
        basePerM2: body.querySelector('#nb-price').value,
        districtDesc: body.querySelector('#nb-desc').value.trim()
      });
      app.toast(`Дом №${b.number} добавлен!`, 'Он уже отображается на карте клиентов, в 3D-виде и в Telegram-боте.', 'success');
    });
  }

  function renderApartmentsEditor(body, state, building, app) {
    const floorApts = building.apartments.filter(a => a.floor === selFloor);
    const apt = floorApts.find(a => a.id === selAptId) || floorApts[0];
    selAptId = apt.id;

    body.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
            <select class="select" id="ce-b-sel" style="width:auto;min-width:240px;">
              ${state.buildings.map(b => `<option value="${b.id}" ${b.id === building.id ? 'selected' : ''}>Дом №${b.number} · ${b.shortName}</option>`).join('')}
            </select>
            <select class="select" id="ce-f-sel" style="width:auto;">
              ${Array.from({ length: building.floorsCount }, (_, i) => i + 1).map(f => `<option value="${f}" ${f === selFloor ? 'selected' : ''}>Этаж ${f}</option>`).join('')}
            </select>
            <select class="select" id="ce-a-sel" style="width:auto;">
              ${floorApts.map(a => `<option value="${a.id}" ${a.id === apt.id ? 'selected' : ''}>Кв. №${a.number} (${a.rooms}-комн · ${a.area} м²)</option>`).join('')}
            </select>
          </div>
          <span class="badge badge-gold">Редактирование карточки квартиры</span>
        </div>

        <div class="card-body">
          <form id="edit-apt-form" style="display:flex;flex-direction:column;gap:14px;">
            <div class="grid-3">
              <div class="form-group">
                <label class="form-label">Цена квартиры (сум)</label>
                <input class="input" type="number" id="ea-price" value="${apt.price}" required>
              </div>
              <div class="form-group">
                <label class="form-label">Общая площадь (м²)</label>
                <input class="input" type="number" id="ea-area" value="${apt.area}" required>
              </div>
              <div class="form-group">
                <label class="form-label">Статус на плане</label>
                <select class="select" id="ea-status">
                  <option value="available" ${apt.status === 'available' ? 'selected' : ''}>Свободна (показывать цену)</option>
                  <option value="reserved" ${apt.status === 'reserved' ? 'selected' : ''}>Забронирована</option>
                  <option value="sold" ${apt.status === 'sold' ? 'selected' : ''}>Уже куплена</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Текстовое описание квартиры</label>
              <textarea class="textarea" id="ea-desc">${apt.description}</textarea>
            </div>

            <div class="grid-2">
              <div class="form-group">
                <label class="form-label">Загрузить новое фото квартиры (JPG/PNG)</label>
                <input class="input" type="file" id="ea-photo" accept="image/*">
              </div>
              <div class="form-group">
                <label class="form-label">Подпись к фото</label>
                <input class="input" id="ea-cap" placeholder="Например: Новое фото кухни с ремонтом">
              </div>
            </div>

            <div>
              <strong style="font-size:13px;display:block;margin-bottom:8px;">Текущие фото квартиры (${apt.photos.length}):</strong>
              <div class="photo-gallery">
                ${apt.photos.map(p => `
                  <div class="photo-card"><img src="${p.url}" alt="${p.caption}"><div class="photo-card-cap">${p.caption}</div></div>
                `).join('')}
              </div>
            </div>

            <div style="display:flex;justify-content:flex-end;">
              <button type="submit" class="btn btn-gold btn-lg">✓ Сохранить изменения квартиры</button>
            </div>
          </form>
        </div>
      </div>
    `;

    body.querySelector('#ce-b-sel').onchange = (e) => { selBuildingId = e.target.value; selFloor = 1; selAptId = null; app.rerender(); };
    body.querySelector('#ce-f-sel').onchange = (e) => { selFloor = Number(e.target.value); selAptId = null; app.rerender(); };
    body.querySelector('#ce-a-sel').onchange = (e) => { selAptId = e.target.value; app.rerender(); };

    body.querySelector('#edit-apt-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const file = body.querySelector('#ea-photo').files[0];
      const newPhotoUrl = file ? await AisaStore.compressImage(file) : null;
      AisaStore.updateApartmentDetails(apt.id, {
        price: body.querySelector('#ea-price').value,
        area: body.querySelector('#ea-area').value,
        status: body.querySelector('#ea-status').value,
        description: body.querySelector('#ea-desc').value.trim(),
        newPhotoUrl,
        newPhotoCaption: body.querySelector('#ea-cap').value.trim()
      });
      app.toast('Квартира обновлена!', `Данные и фото Кв. №${apt.number} сразу обновились на клиентском сайте.`, 'success');
    });
  }

  function renderInfraEditor(body, state, building, app) {
    body.innerHTML = `
      <div class="grid-main-side">
        <div class="card">
          <div class="card-header">
            <h3>🌆 Объекты района рядом с Домом №${building.number}</h3>
            <select class="select" id="inf-b-sel" style="width:auto;min-width:220px;">
              ${state.buildings.map(b => `<option value="${b.id}" ${b.id === building.id ? 'selected' : ''}>Дом №${b.number} · ${b.shortName}</option>`).join('')}
            </select>
          </div>
          <div class="card-body">
            <div class="infra-grid">
              ${building.infrastructure.map(inf => `
                <div class="infra-card">
                  <img src="${inf.photo}" alt="${inf.name}">
                  <div class="infra-card-body">
                    <span class="badge badge-gold">${inf.type}</span>
                    <strong style="display:block;margin-top:6px;">${inf.name}</strong>
                    <div style="font-size:12px;color:var(--emerald);font-weight:700;">${inf.distance}</div>
                    <p style="font-size:12px;color:var(--text-secondary);margin-top:4px;">${inf.description}</p>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h3>➕ Добавить объект инфраструктуры (маршрутка, больница и т.д.)</h3></div>
          <div class="card-body">
            <form id="add-infra-form" style="display:flex;flex-direction:column;gap:12px;">
              <div class="form-group">
                <label class="form-label">Категория</label>
                <select class="select" id="ni-type">
                  <option>Транспорт / Маршрутки</option>
                  <option>Медицина / Больница</option>
                  <option>Школа / Детсад</option>
                  <option>Парк / ТЦ / Рынок</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Название объекта *</label>
                <input class="input" id="ni-name" placeholder="Напр.: Маршрутка №19 и остановка «Центр»" required>
              </div>
              <div class="form-group">
                <label class="form-label">Расстояние / Время пешком *</label>
                <input class="input" id="ni-dist" placeholder="3 мин пешком (250 м)" required>
              </div>
              <div class="form-group">
                <label class="form-label">Описание</label>
                <textarea class="textarea" id="ni-desc" placeholder="Кратко опишите удобство для жильцов..."></textarea>
              </div>
              <div class="form-group">
                <label class="form-label">Фото объекта (необязательно)</label>
                <input class="input" type="file" id="ni-photo" accept="image/*">
              </div>
              <button type="submit" class="btn btn-gold btn-lg">✓ Добавить в описание района</button>
            </form>
          </div>
        </div>
      </div>
    `;

    body.querySelector('#inf-b-sel').onchange = (e) => { selBuildingId = e.target.value; app.rerender(); };
    body.querySelector('#add-infra-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const file = body.querySelector('#ni-photo').files[0];
      const photoUrl = file ? await AisaStore.compressImage(file) : null;
      AisaStore.addInfrastructure(building.id, {
        type: body.querySelector('#ni-type').value,
        name: body.querySelector('#ni-name').value.trim(),
        distance: body.querySelector('#ni-dist').value.trim(),
        description: body.querySelector('#ni-desc').value.trim(),
        photoUrl
      });
      app.toast('Объект инфраструктуры добавлен!', 'Он сразу появился в карточке всех квартир этого дома.', 'success');
    });
  }

  return { render };
})();
