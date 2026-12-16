/* ==========================================================================
   Vodiy House · AISA v2.0 — Photorealistic Day/Night + Precision SVG Overlays
   1. Aerial Masterplan (map_day.jpg / map_night.jpg) + 4 Building Roof Contours
   2. 10-Floor Facade (building_day.jpg / building_night.jpg) + Unified Top Floor & Roof Crown!
   3. 3D Furnished Cutaway Floor Plan (floorplan_3d.jpg) + 5 Interactive Apartment Zones
   ========================================================================== */

window.Visuals = (() => {
  function fmtMln(sum) {
    return `${Math.round(sum / 1000000)} млн сум`;
  }

  // Fallback helper if custom content is added without uploaded photo
  function makePhoto(title, subtitle, tag, accent, bg1, bg2, icon = '🏠') {
    if (tag.includes('ТРАНСПОРТ')) return 'assets/infra_transport.jpg';
    if (tag.includes('ПАРК') || tag.includes('ОБРАЗОВАНИЕ') || tag.includes('МЕДИЦИНА')) return 'assets/infra_park.jpg';
    return 'assets/room_living.jpg';
  }

  // Exact roof coordinates mapped onto assets/map_day.jpg & assets/map_night.jpg (viewBox 0..1000 x 0..562.5)
  const AERIAL_SLOTS = [
    { poly: '214,102 382,102 385,228 216,228', cx: 299, cy: 164, zoomX: 29.9, zoomY: 29.1 }, // Дом №1 (Top-Left)
    { poly: '616,102 786,102 782,228 614,228', cx: 700, cy: 164, zoomX: 70.0, zoomY: 29.1 }, // Дом №2 (Top-Right)
    { poly: '506,307 686,307 682,456 506,456', cx: 595, cy: 380, zoomX: 59.5, zoomY: 67.5 }, // Дом №3 (Bottom-Right)
    { poly: '156,307 350,307 354,456 164,456', cx: 255, cy: 380, zoomX: 25.5, zoomY: 67.5 }, // Дом №4 (Bottom-Left)
    { poly: '412,104 578,104 578,226 412,226', cx: 495, cy: 165, zoomX: 49.5, zoomY: 29.3 }  // Дом №5+ (Courtyard North)
  ];

  // 1. PHOTOREALISTIC AERIAL MASTERPLAN (DAY / EVENING CROSSFADE)
  function renderAerialMasterplan(buildings, lighting = 'night', searchQuery = '', activeId = null) {
    const q = searchQuery.trim().toLowerCase();
    const isDay = lighting === 'day';

    return `
      <div class="stage-zoom-layer" id="aerial-zoom-layer">
        <img src="assets/map_day.jpg" alt="Генплан день" class="day-night-img ${isDay ? '' : 'hidden-layer'}">
        <img src="assets/map_night.jpg" alt="Генплан вечер" class="day-night-img ${isDay ? 'hidden-layer' : ''}">

        <svg class="stage-svg-overlay" viewBox="0 0 1000 562.5" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <!-- Street & Landmark Subtle Pins -->
          <g font-family="Plus Jakarta Sans, Inter, sans-serif" font-weight="700" font-size="11.5">
            <rect x="425" y="256" width="150" height="24" rx="12" fill="rgba(8,14,23,0.78)" stroke="rgba(242,201,107,0.4)"/>
            <text x="500" y="272" text-anchor="middle" fill="#f8fafc">ул. САЙИЛГОХ</text>

            <rect x="742" y="370" width="156" height="26" rx="13" fill="rgba(8,14,23,0.8)" stroke="rgba(52,211,153,0.5)"/>
            <text x="820" y="387" text-anchor="middle" fill="#6ee7b7">🌳 Парк Аль-Фаргоний</text>

            <rect x="615" y="24" width="154" height="26" rx="13" fill="rgba(8,14,23,0.8)" stroke="rgba(251,191,36,0.5)"/>
            <text x="692" y="41" text-anchor="middle" fill="#fde68a">🏫 Школа №14 · 4 мин</text>

            <rect x="195" y="256" width="166" height="24" rx="12" fill="rgba(8,14,23,0.8)" stroke="rgba(56,189,248,0.5)"/>
            <text x="278" y="272" text-anchor="middle" fill="#7dd3fc">🚌 Маршрутки №14, 22</text>
          </g>

          <!-- Interactive Building Roof Hotspots -->
          ${buildings.map((b, idx) => {
            const slot = AERIAL_SLOTS[idx % AERIAL_SLOTS.length];
            const matches = !q || `${b.name} ${b.address} дом ${b.number} ${b.district}`.toLowerCase().includes(q);
            const avail = b.apartments.filter(a => a.status === 'available').length;
            const minP = Math.min(...b.apartments.filter(a => a.status === 'available').map(a => a.price), b.apartments[0]?.price || 380000000);
            return `
              <g class="aerial-house-zone ${b.id === activeId ? 'active' : ''}"
                 data-aerial-house="${b.id}"
                 data-zoom-x="${slot.zoomX}"
                 data-zoom-y="${slot.zoomY}"
                 opacity="${matches ? 1 : 0.22}">
                <polygon class="aerial-house-poly" points="${slot.poly}" stroke-linejoin="round"/>
                <!-- Floating Glass Pin Badge -->
                <rect x="${slot.cx - 78}" y="${slot.cy - 28}" width="156" height="56" rx="14"
                      fill="rgba(8,14,23,0.86)" stroke="#f2c96b" stroke-width="1.8"/>
                <text x="${slot.cx}" y="${slot.cy - 6}" text-anchor="middle" fill="#f2c96b"
                      font-family="Plus Jakarta Sans, sans-serif" font-size="14.5" font-weight="800">
                  ДОМ №${b.number}
                </text>
                <text x="${slot.cx}" y="${slot.cy + 15}" text-anchor="middle" fill="#f8fafc"
                      font-family="Inter, sans-serif" font-size="11" font-weight="600">
                  ${avail} своб. · от ${fmtMln(minP)}
                </text>
              </g>
            `;
          }).join('')}
        </svg>
      </div>
    `;
  }

  // 2. PHOTOREALISTIC 10-STORY FACADE (DAY / EVENING + UNIFIED TOP FLOOR & ROOF CROWN!)
  function getFloorGeometry(floorNum, floorsCount = 10) {
    // Ground Floor 1: y = 416..515, x = 160..840
    // Upper Floors (2..floorsCount): y = 102.7..416 (each band lands right on its balcony slab!)
    // Overhanging Carved Travertine Roof Crown / Ceiling: y = 55.5..102, x = 140..860
    if (floorNum === 1) {
      return {
        poly: '160,416 840,416 840,515 160,515',
        cy: 465,
        zoomY: 82.6
      };
    }
    const upperCount = Math.max(1, floorsCount - 1);
    const bandH = (416 - 102.7) / upperCount; // 34.811 for 9 upper stories
    const idxFromBottom = floorNum - 2;
    const yBottom = +(416 - idxFromBottom * bandH).toFixed(1);
    const yTop = +(yBottom - bandH).toFixed(1);

    // TOP FLOOR INCLUDES THE ENTIRE ROOF CROWN / CORNICE / CEILING!
    if (floorNum === floorsCount) {
      return {
        poly: `140,55.5 860,55.5 840,102 840,${yBottom} 160,${yBottom} 160,102`,
        cy: +((78 + yBottom) / 2).toFixed(1),
        zoomY: +((((78 + yBottom) / 2) / 562.5) * 100).toFixed(1)
      };
    }

    return {
      poly: `160,${yTop} 840,${yTop} 840,${yBottom} 160,${yBottom}`,
      cy: +((yTop + yBottom) / 2).toFixed(1),
      zoomY: +((((yTop + yBottom) / 2) / 562.5) * 100).toFixed(1)
    };
  }

  function renderPhotorealBuilding(building, lighting = 'night', hoveredFloor = 10) {
    const isDay = lighting === 'day';
    const floors = building.floorsCount || 10;
    const activeGeom = getFloorGeometry(hoveredFloor, floors);

    let bands = '';
    for (let f = 1; f <= floors; f++) {
      const g = getFloorGeometry(f, floors);
      const free = building.apartments.filter(a => a.floor === f && a.status === 'available').length;
      const isHovered = f === hoveredFloor;
      bands += `
        <g class="facade-floor-band ${isHovered ? 'active' : ''}"
           data-floor-band="${f}"
           data-cy="${g.cy}"
           data-zoom-y="${g.zoomY}">
          <polygon class="facade-floor-poly" points="${g.poly}" stroke-linejoin="round"/>
          <!-- Left Floor Number Pill -->
          <rect x="86" y="${g.cy - 12}" width="64" height="24" rx="12"
                fill="${isHovered ? '#f2c96b' : 'rgba(8,14,23,0.74)'}"
                stroke="${isHovered ? '#fffbeb' : 'rgba(242,201,107,0.4)'}" stroke-width="1.2"/>
          <text x="118" y="${g.cy + 4}" text-anchor="middle"
                fill="${isHovered ? '#09101a' : '#f8fafc'}"
                font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="800">
            ${String(f).padStart(2, '0')} эт · ${free}
          </text>
        </g>
      `;
    }

    return `
      <div class="stage-zoom-layer" id="building-zoom-layer">
        <img src="assets/building_day.jpg" alt="Фасад день" class="day-night-img ${isDay ? '' : 'hidden-layer'}">
        <img src="assets/building_night.jpg" alt="Фасад вечер" class="day-night-img ${isDay ? 'hidden-layer' : ''}">

        <svg class="stage-svg-overlay" viewBox="0 0 1000 562.5" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          ${bands}
          <!-- Dynamic Golden Connector Line to Side Glass Dock (THE AURELLE style) -->
          <g id="floor-connector-group" pointer-events="none">
            <circle id="floor-connector-dot" cx="842" cy="${activeGeom.cy}" r="5.5" fill="#f5c451" stroke="#fff" stroke-width="2"/>
            <line id="floor-connector-line" class="connector-line" x1="848" y1="${activeGeom.cy}" x2="996" y2="281"/>
          </g>
        </svg>
      </div>
    `;
  }

  // 3. PHOTOREALISTIC 3D FURNISHED CUTAWAY FLOOR PLAN (5 APARTMENTS)
  const CUTAWAY_SLOTS = [
    { x: 126, y: 104, w: 168, h: 158, cx: 210, cy: 183, zoomX: 21.0, zoomY: 32.5 }, // Apt 1 (Top-Left)
    { x: 294, y: 104, w: 262, h: 158, cx: 425, cy: 183, zoomX: 42.5, zoomY: 32.5 }, // Apt 2 (Top-Center)
    { x: 556, y: 104, w: 318, h: 158, cx: 715, cy: 183, zoomX: 71.5, zoomY: 32.5 }, // Apt 3 (Top-Right)
    { x: 126, y: 301, w: 326, h: 158, cx: 289, cy: 380, zoomX: 28.9, zoomY: 67.5 }, // Apt 4 (Bottom-Left)
    { x: 554, y: 301, w: 320, h: 158, cx: 714, cy: 380, zoomX: 71.4, zoomY: 67.5 }  // Apt 5 (Bottom-Right)
  ];

  function renderPhotorealFloorCutaway(building, floorNumber, activeAptId = null) {
    const apts = building.apartments.filter(a => a.floor === floorNumber).sort((a, b) => a.indexOnFloor - b.indexOnFloor);

    return `
      <div class="stage-zoom-layer" id="floor-zoom-layer">
        <img src="assets/floorplan_3d.jpg" alt="3D План этажа" class="day-night-img">

        <svg class="stage-svg-overlay" viewBox="0 0 1000 562.5" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <!-- Central Corridor Label -->
          <rect x="370" y="268" width="260" height="26" rx="13" fill="rgba(8,14,23,0.84)" stroke="rgba(242,201,107,0.38)"/>
          <text x="500" y="285" text-anchor="middle" fill="#f2c96b" font-family="Plus Jakarta Sans, sans-serif" font-size="11.5" font-weight="800">
            ДОМ №${building.number} · ЭТАЖ ${floorNumber} · 3D-РАЗРЕЗ
          </text>

          ${apts.slice(0, 5).map((apt, idx) => {
            const s = CUTAWAY_SLOTS[idx];
            const isAvail = apt.status === 'available';
            const isRes = apt.status === 'reserved';
            const pillFill = isAvail ? 'rgba(6, 95, 70, 0.92)' : isRes ? 'rgba(180, 83, 9, 0.92)' : 'rgba(153, 27, 27, 0.92)';
            const pillStroke = isAvail ? '#34d399' : isRes ? '#fbbf24' : '#f87171';
            const statusText = isAvail ? fmtMln(apt.price) : isRes ? 'БРОНЬ' : 'УЖЕ КУПЛЕНА';

            return `
              <g class="cutaway-apt-zone ${apt.status} ${apt.id === activeAptId ? 'active' : ''}"
                 data-cutaway-apt="${apt.id}"
                 data-zoom-x="${s.zoomX}"
                 data-zoom-y="${s.zoomY}">
                <rect class="cutaway-apt-poly" x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="8"/>
                <!-- Floating Glass Tag Over Each Furnished 3D Apartment -->
                <rect x="${s.cx - 76}" y="${s.cy - 28}" width="152" height="56" rx="13"
                      fill="rgba(8,14,23,0.84)" stroke="${pillStroke}" stroke-width="1.6"/>
                <text x="${s.cx}" y="${s.cy - 8}" text-anchor="middle" fill="#ffffff"
                      font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="800">
                  Кв. №${apt.number} · ${apt.rooms}к (${apt.area} м²)
                </text>
                <rect x="${s.cx - 64}" y="${s.cy + 1}" width="128" height="21" rx="10.5" fill="${pillFill}"/>
                <text x="${s.cx}" y="${s.cy + 15}" text-anchor="middle" fill="#ffffff"
                      font-family="Inter, sans-serif" font-size="11" font-weight="800">
                  ${statusText}
                </text>
              </g>
            `;
          }).join('')}
        </svg>
      </div>
    `;
  }

  return {
    fmtMln,
    makePhoto,
    renderAerialMasterplan,
    renderPhotorealBuilding,
    renderPhotorealFloorCutaway,
    getFloorGeometry
  };
})();
