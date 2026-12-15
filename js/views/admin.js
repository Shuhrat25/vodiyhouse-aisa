/* ==========================================================================
   Admin Panel (Администратор — AISA Executive)
   - Sales & Financial KPIs, Building Occupancy, Staff Payroll & Commissions, Users
   ========================================================================== */

window.AdminPanel = (() => {
  function render(container, app) {
    const state = AisaStore.getState();
    const allApts = state.buildings.flatMap(b => b.apartments);
    const soldApts = allApts.filter(a => a.status === 'sold');
    const resApts = allApts.filter(a => a.status === 'reserved');
    const availApts = allApts.filter(a => a.status === 'available');
    const totalRevenue = soldApts.reduce((s, a) => s + a.price, 0);
    const totalInstallmentsLeft = state.installments.reduce((s, i) => s + Math.max(0, i.total - i.paid), 0);

    container.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
        <div>
          <h2 style="font-size:22px;">🛡️ Панель Администратора · AISA</h2>
          <p style="font-size:13px;color:var(--text-muted);">Сводная аналитика продаж, финансы, зарплаты сотрудников и зарегистрированные клиенты</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-secondary btn-sm" id="adm-go-sales">🏁 Открыть шахматку</button>
          <button class="btn btn-gold btn-sm" id="adm-go-content">➕ Добавить дом (Контент)</button>
        </div>
      </div>

      <div class="grid-4">
        <div class="kpi-card">
          <span class="badge badge-emerald" style="width:fit-content;">Продано: ${soldApts.length} кв.</span>
          <div class="kpi-val">${Visuals.fmtMln(totalRevenue)}</div>
          <div class="kpi-lbl">Общая сумма проданных квартир</div>
        </div>
        <div class="kpi-card">
          <span class="badge badge-gold" style="width:fit-content;">Свободно: ${availApts.length}</span>
          <div class="kpi-val">${resApts.length} в брони</div>
          <div class="kpi-lbl">Из ${allApts.length} квартир в ${state.buildings.length} домах</div>
        </div>
        <div class="kpi-card">
          <span class="badge badge-info" style="width:fit-content;">Рассрочка</span>
          <div class="kpi-val">${Visuals.fmtMln(totalInstallmentsLeft)}</div>
          <div class="kpi-lbl">Ожидается поступлений по рассрочке</div>
        </div>
        <div class="kpi-card">
          <span class="badge badge-neutral" style="width:fit-content;">CRM / Бот</span>
          <div class="kpi-val">${state.deals.length} заявок</div>
          <div class="kpi-lbl">Активных лидов с сайта и Telegram-бота</div>
        </div>
      </div>

      <div class="grid-main-side">
        <!-- Staff Payroll & Commission -->
        <div class="card">
          <div class="card-header"><h3>💰 Учёт зарплат и комиссий команды (Отдел продаж и Контент)</h3></div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr><th>Сотрудник</th><th>Сделок</th><th>Объём продаж</th><th>Оклад</th><th>Бонус %</th><th>Итого к выплате</th></tr>
              </thead>
              <tbody>
                ${state.staff.map(s => {
                  const bonus = Math.round(s.salesVolume * (s.commissionPct / 100));
                  const totalPay = s.baseSalary + bonus;
                  return `
                    <tr>
                      <td><strong>${s.name}</strong><div style="font-size:12px;color:var(--text-muted);">${s.role}</div></td>
                      <td><strong>${s.dealsClosed}</strong></td>
                      <td>${s.salesVolume ? Visuals.fmtMln(s.salesVolume) : '—'}</td>
                      <td>${AisaStore.fmtSum(s.baseSalary)}</td>
                      <td><span class="badge badge-gold">${s.commissionPct ? AisaStore.fmtSum(bonus) : 'Оклад'}</span></td>
                      <td><strong style="color:var(--emerald);">${AisaStore.fmtSum(totalPay)}</strong></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Occupancy by Building -->
        <div class="card">
          <div class="card-header"><h3>🏢 Заполняемость домов</h3></div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:14px;">
            ${state.buildings.map(b => {
              const sold = b.apartments.filter(a => a.status === 'sold').length;
              const res = b.apartments.filter(a => a.status === 'reserved').length;
              const pct = Math.round(((sold + res) / b.apartments.length) * 100);
              return `
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px;">
                    <strong>Дом №${b.number} · ${b.shortName}</strong>
                    <span>Продано/бронь: <strong>${sold + res}/${b.apartments.length}</strong> (${pct}%)</span>
                  </div>
                  <div style="height:9px;background:var(--surface-muted);border-radius:99px;overflow:hidden;border:1px solid var(--border);">
                    <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#d4a644,#059669);border-radius:99px;"></div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h3>👥 Зарегистрированные пользователи и клиенты (${state.users.length})</h3></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Имя</th><th>Телефон</th><th>Роль</th></tr></thead>
            <tbody>
              ${state.users.map(u => `
                <tr>
                  <td><strong>${u.name}</strong></td>
                  <td>${u.phone}</td>
                  <td><span class="badge ${u.role === 'Клиент' ? 'badge-emerald' : 'badge-gold'}">${u.role}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    container.querySelector('#adm-go-sales').onclick = () => app.switchMode('sales');
    container.querySelector('#adm-go-content').onclick = () => app.switchMode('content');
  }

  return { render };
})();
