/* ==========================================================================
   Sales Department (Отдел продаж — AISA)
   - Interactive Chessboard (Шахматка 10x5 per house)
   - CRM Deals & Leads (from Website 3D & Telegram Bot)
   - Installment Schedule & Payment Reminders
   - Live Chat with Clients
   ========================================================================== */

window.SalesView = (() => {
  let tab = 'chess'; // 'chess' | 'crm' | 'installments' | 'chat'
  let selectedBuildingId = 'b1';

  function render(container, app) {
    const state = AisaStore.getState();
    const building = state.buildings.find(b => b.id === selectedBuildingId) || state.buildings[0];
    selectedBuildingId = building.id;

    const newDeals = state.deals.filter(d => d.status !== 'sold').length;
    const overdue = state.installments.filter(i => i.status === 'overdue').length;

    container.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;">
        <div>
          <h2 style="font-size:22px;">💼 Отдел продаж · AISA CRM</h2>
          <p style="font-size:13px;color:var(--text-muted);">Шахматка квартир, заявки с сайта и Telegram-бота, рассрочки и чат с покупателями</p>
        </div>
        <div class="tabs-bar">
          <button class="tab-btn ${tab === 'chess' ? 'active' : ''}" data-st="chess">🏁 Шахматка квартир</button>
          <button class="tab-btn ${tab === 'crm' ? 'active' : ''}" data-st="crm">📋 Заявки CRM (${newDeals})</button>
          <button class="tab-btn ${tab === 'installments' ? 'active' : ''}" data-st="installments">💳 Рассрочки ${overdue ? `(${overdue} ⚠️)` : ''}</button>
          <button class="tab-btn ${tab === 'chat' ? 'active' : ''}" data-st="chat">💬 Чат с клиентами</button>
        </div>
      </div>

      <div id="sales-tab-body"></div>
    `;

    container.querySelectorAll('[data-st]').forEach(btn => {
      btn.addEventListener('click', () => { tab = btn.dataset.st; app.rerender(); });
    });

    const body = container.querySelector('#sales-tab-body');
    if (tab === 'chess') renderChessboard(body, state, building, app);
    else if (tab === 'crm') renderCRM(body, state, app);
    else if (tab === 'installments') renderInstallments(body, state, app);
    else renderChat(body, state, app);
  }

  function renderChessboard(body, state, building, app) {
    const avail = building.apartments.filter(a => a.status === 'available').length;
    const res = building.apartments.filter(a => a.status === 'reserved').length;
    const sold = building.apartments.filter(a => a.status === 'sold').length;

    body.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
            <select class="select" id="chess-building-sel" style="width:auto;min-width:270px;">
              ${state.buildings.map(b => `<option value="${b.id}" ${b.id === building.id ? 'selected' : ''}>Дом №${b.number} · ${b.shortName} (${b.address})</option>`).join('')}
            </select>
            <span class="badge badge-emerald">Свободно: ${avail}</span>
            <span class="badge badge-amber">Бронь: ${res}</span>
            <span class="badge badge-neutral">Куплено: ${sold}</span>
          </div>
          <span style="font-size:12px;color:var(--text-muted);">Нажмите на любую ячейку, чтобы изменить статус квартиры</span>
        </div>
        <div class="card-body">
          <div class="chess-wrap">
            ${Array.from({ length: building.floorsCount }, (_, i) => building.floorsCount - i).map(f => {
              const apts = building.apartments.filter(a => a.floor === f).sort((a, b) => a.indexOnFloor - b.indexOnFloor);
              return `
                <div class="chess-row">
                  <div class="chess-floor-lbl">${f} этаж</div>
                  ${apts.map(a => `
                    <button class="chess-cell ${a.status}" data-chess-apt="${a.id}">
                      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">
                        <strong style="font-size:13px;">Кв. №${a.number}</strong>
                        <span style="font-size:11px;font-weight:700;">${a.rooms}к · ${a.area}м²</span>
                      </div>
                      <div style="font-size:12px;font-weight:700;color:${a.status === 'available' ? 'var(--emerald)' : a.status === 'reserved' ? 'var(--amber)' : 'var(--text-muted)'};">
                        ${a.status === 'available' ? Visuals.fmtMln(a.price) : a.status === 'reserved' ? '⏳ Бронь' : '✕ Куплена'}
                      </div>
                    </button>
                  `).join('')}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    body.querySelector('#chess-building-sel').addEventListener('change', (e) => {
      selectedBuildingId = e.target.value;
      app.rerender();
    });

    body.querySelectorAll('[data-chess-apt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const found = AisaStore.findApartment(btn.dataset.chessApt);
        if (!found) return;
        const a = found.apartment;
        const next = a.status === 'available' ? 'reserved' : a.status === 'reserved' ? 'sold' : 'available';
        AisaStore.setApartmentStatus(a.id, next);
        const lbl = next === 'available' ? 'Свободна' : next === 'reserved' ? 'Бронь' : 'Уже куплена';
        app.toast(`Кв. №${a.number} → ${lbl}`, 'Статус мгновенно обновлён на 3D-сайте и в плане этажа.', 'info');
      });
    });
  }

  function renderCRM(body, state, app) {
    body.innerHTML = `
      <div class="card">
        <div class="card-header">
          <h3>📋 Входящие заявки на покупку и бронирование (${state.deals.length})</h3>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Дата / Источник</th><th>Клиент</th><th>Квартира</th><th>Цена / Условия</th><th>Статус</th><th>Действие</th></tr>
            </thead>
            <tbody>
              ${state.deals.map(d => `
                <tr>
                  <td>
                    <div style="font-size:12.5px;">${d.date}</div>
                    <span class="badge ${d.source.includes('Telegram') ? 'badge-info' : 'badge-gold'}">${d.source}</span>
                  </td>
                  <td><strong>${d.clientName}</strong><div style="font-size:12px;color:var(--text-muted);">${d.clientPhone}</div></td>
                  <td><strong>Кв. №${d.aptNumber}</strong> (${d.floor} эт.)<div style="font-size:12px;color:var(--text-muted);">${d.buildingName}</div></td>
                  <td><strong>${Visuals.fmtMln(d.price)}</strong><div style="font-size:12px;color:var(--text-muted);">${d.paymentType}</div></td>
                  <td>
                    <span class="badge ${d.status === 'sold' ? 'badge-emerald' : d.status === 'reserved' ? 'badge-amber' : 'badge-info'}">
                      ${d.status === 'sold' ? '✓ Продано' : d.status === 'reserved' ? '⏳ В брони' : '● Новая'}
                    </span>
                  </td>
                  <td>
                    ${d.status !== 'sold'
                      ? `<button class="btn btn-emerald btn-sm" data-confirm-sale="${d.id}">✓ Подтвердить продажу</button>`
                      : `<span style="font-size:12px;color:var(--emerald);font-weight:700;">Сделка закрыта</span>`
                    }
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    body.querySelectorAll('[data-confirm-sale]').forEach(btn => {
      btn.addEventListener('click', () => {
        AisaStore.updateDealStatus(btn.dataset.confirmSale, 'sold');
        app.toast('Квартира продана!', 'На плане этажа и в шахматке она теперь отмечена как «Уже куплена».', 'success');
      });
    });
  }

  function renderInstallments(body, state, app) {
    body.innerHTML = `
      <div class="card">
        <div class="card-header">
          <h3>💳 График платежей по рассрочке и авто-напоминания</h3>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Покупатель</th><th>Объект</th><th>Оплачено / Всего</th><th>Ежемес. платёж</th><th>След. дата</th><th>Напоминание</th></tr>
            </thead>
            <tbody>
              ${state.installments.map(i => `
                <tr>
                  <td><strong>${i.clientName}</strong><div style="font-size:12px;color:var(--text-muted);">${i.phone}</div></td>
                  <td><strong>${i.object}</strong></td>
                  <td><strong style="color:var(--emerald);">${Visuals.fmtMln(i.paid)}</strong> / ${Visuals.fmtMln(i.total)}</td>
                  <td><strong>${AisaStore.fmtSum(i.monthly)}</strong></td>
                  <td>
                    <span class="badge ${i.status === 'overdue' ? 'badge-danger' : i.status === 'soon' ? 'badge-amber' : 'badge-emerald'}">
                      ${i.nextDate} ${i.status === 'overdue' ? '⚠️ Просрочка' : i.status === 'soon' ? 'Скоро' : 'В графике'}
                    </span>
                  </td>
                  <td><button class="btn btn-gold btn-sm" data-remind-ins="${i.id}">🔔 Напомнить в Telegram</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    body.querySelectorAll('[data-remind-ins]').forEach(btn => {
      btn.addEventListener('click', () => {
        AisaStore.sendInstallmentReminder(btn.dataset.remindIns);
        app.toast('Напоминание отправлено!', 'Клиент получил сообщение в Telegram/SMS с суммой и датой платежа.', 'success');
      });
    });
  }

  function renderChat(body, state, app) {
    body.innerHTML = `
      <div class="card">
        <div class="card-header"><h3>💬 Чат отдела продаж с покупателями</h3></div>
        <div class="card-body" style="display:flex;flex-direction:column;gap:12px;">
          <div style="max-height:360px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding:12px;background:var(--surface-muted);border-radius:14px;">
            ${state.messages.map(m => `
              <div style="align-self:${m.sender === 'sales' ? 'flex-end' : 'flex-start'};max-width:78%;background:${m.sender === 'sales' ? 'var(--obsidian)' : '#fff'};color:${m.sender === 'sales' ? '#fff' : 'var(--text)'};padding:11px 14px;border-radius:14px;border:1px solid var(--border);">
                <div style="font-size:11px;font-weight:700;opacity:0.75;margin-bottom:3px;">${m.author} · ${m.time}</div>
                <div style="font-size:13.5px;">${m.text}</div>
              </div>
            `).join('')}
          </div>
          <form id="sales-reply-form" style="display:flex;gap:10px;">
            <input class="input" id="sales-reply-inp" placeholder="Напишите ответ клиенту..." required>
            <button type="submit" class="btn btn-gold">Отправить ➤</button>
          </form>
        </div>
      </div>
    `;

    body.querySelector('#sales-reply-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = body.querySelector('#sales-reply-inp');
      AisaStore.sendChatMessage('sales', 'Дильноза (Отдел продаж)', inp.value);
      inp.value = '';
      app.toast('Ответ отправлен', 'Сообщение доставлено клиенту.', 'success');
    });
  }

  return { render };
})();
