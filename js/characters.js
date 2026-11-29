
import {
  safe,
  escapeHtml,
  normalize,
  getField,
  getRecordName,
  recordsFor,
  imagePath
} from './database.js';

export function rarityClass(record) {
  const grade = String(
    getField(record, ['grado', 'rareza', 'rarity']) ?? ''
  ).trim();

  return grade === '5'
    ? 'rarity-5'
    : grade === '4'
      ? 'rarity-4'
      : '';
}

export function elementClass(record) {
  const element = normalize(
    getField(record, ['elemento', 'element'])
  );

  return ({
    fuego: 'element-fuego',
    hielo: 'element-hielo',
    rayo: 'element-rayo',
    tierra: 'element-tierra',
    viento: 'element-viento'
  })[element] || '';
}

function hasValue(value) {
  return value !== undefined && value !== null && String(value).trim() !== '';
}

function findByName(rows, name, fields = ['nombre', 'name']) {
  const target = normalize(name);
  if (!target) return null;

  return rows.find(record =>
    normalize(getField(record, fields)) === target
  ) || null;
}

function renderImage(path, alt, className, fallbackLabel = 'Sin imagen') {
  return (
    '<div class="profile-asset-image-wrap">' +
      '<img class="' + escapeHtml(className) + '" ' +
        'src="' + escapeHtml(path) + '" ' +
        'alt="' + escapeHtml(alt) + '" loading="lazy" ' +
        'onerror="this.hidden=true;this.nextElementSibling.hidden=false">' +
      '<span class="profile-image-fallback" hidden>' +
        escapeHtml(fallbackLabel) +
      '</span>' +
    '</div>'
  );
}

export function renderCharacterCard(record) {
  const name = getField(record, ['nombre', 'name']) ?? 'Sin nombre';
  const id = getField(record, ['id']) ?? normalize(name);
  const element = getField(record, ['elemento', 'element']);
  const type = getField(record, ['tipo', 'type']);
  const rank = getField(record, ['rango', 'rank']);
  const image = imagePath('personajes', name);

  return (
    '<article class="entity-card character-card ' +
      rarityClass(record) + ' ' + elementClass(record) + '" ' +
      'data-character-id="' + escapeHtml(id) + '" ' +
      'role="button" tabindex="0" aria-label="Abrir perfil de ' +
      escapeHtml(name) + '">' +
      '<div class="character-content">' +
        '<div class="character-image-wrap">' +
          '<img class="character-image" ' +
            'src="' + escapeHtml(image) + '" ' +
            'alt="' + escapeHtml(name) + '" ' +
            'loading="lazy" ' +
            'onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'">' +
          '<div class="character-image-placeholder">Sin imagen</div>' +
        '</div>' +
        '<div class="character-details">' +
          (hasValue(element)
            ? '<span class="element-label">' +
                '<span class="element-dot"></span>' +
                escapeHtml(safe(element)) +
              '</span>'
            : '') +
          '<div class="card-name">' + escapeHtml(name) + '</div>' +
          (hasValue(type)
            ? '<div class="character-detail">' + escapeHtml(safe(type)) + '</div>'
            : '') +
          (hasValue(rank)
            ? '<div class="character-detail">' + escapeHtml(safe(rank)) + '</div>'
            : '') +
          '<span class="character-open-profile">VER PERFIL →</span>' +
        '</div>' +
      '</div>' +
    '</article>'
  );
}

export function renderCharacterCards(rows) {
  if (!rows.length) {
    return '<div class="empty">Todavía no hay registros publicados en esta categoría.</div>';
  }

  return (
    '<div class="cards-grid character-grid">' +
      rows.map(record => renderCharacterCard(record)).join('') +
    '</div>'
  );
}

function renderArtifactCard(artifact, label) {
  if (!artifact) {
    return (
      '<article class="profile-artifact-card profile-data-empty">' +
        '<div class="profile-artifact-label">' + escapeHtml(label) + '</div>' +
        '<p>No hay información registrada.</p>' +
      '</article>'
    );
  }

  const name = getField(artifact, ['nombre', 'name']) ?? 'Sin nombre';
  const role = getField(artifact, ['rol', 'tipo']);
  const substat = getField(artifact, ['Sub estadistica', 'sub_estadistica', 'substat']);
  const effect = getField(artifact, ['efecto de habilidad', 'efecto_de_habilidad', 'efecto']);

  return (
    '<article class="profile-artifact-card">' +
      '<div class="profile-artifact-label">' + escapeHtml(label) + '</div>' +
      '<div class="profile-artifact-main">' +
        renderImage(imagePath('artefactos', name), name, 'profile-artifact-image') +
        '<div class="profile-artifact-info">' +
          '<h4>' + escapeHtml(name) + '</h4>' +
          (hasValue(role)
            ? '<div class="profile-artifact-meta"><span>' + escapeHtml(role) + '</span></div>'
            : '') +
          (hasValue(substat)
            ? '<div class="profile-detail-line"><strong>Subestadística:</strong> ' +
                escapeHtml(substat) + '</div>'
            : '') +
        '</div>' +
      '</div>' +
      (hasValue(effect)
        ? '<details class="profile-effect-toggle"><summary>Efecto</summary>' +
            '<div class="profile-effect"><p>' + escapeHtml(effect) + '</p></div>' +
          '</details>'
        : '') +
    '</article>'
  );
}

function renderArtifactsProfile(character) {
  const artifactRows = recordsFor('artefactos');
  const variantsRows = recordsFor('artefactos_personaje');
  const mainName = getField(character, ['artefacto', 'artefacto_principal']);
  const mainArtifact = findByName(artifactRows, mainName);
  const characterId = getField(character, ['id']);
  const variantsRecord = variantsRows.find(record =>
    normalize(getField(record, ['id'])) === normalize(characterId)
  );

  const variantNames = variantsRecord
    ? [
        getField(variantsRecord, ['alternativa_grado4_1']),
        getField(variantsRecord, ['alternativa_grado4_2']),
        getField(variantsRecord, ['alternativa_grado4_3'])
      ].filter(hasValue)
    : [];

  const variants = variantNames.map(name => findByName(artifactRows, name)).filter(Boolean);

  return (
    '<section class="character-profile-section">' +
      '<h3 class="character-profile-section-title">Artefactos</h3>' +
      '<div class="profile-artifact-grid">' +
        renderArtifactCard(mainArtifact, 'Artefacto principal') +
        '<div class="profile-variation-column">' +
          (variants.length
            ? variants.map((artifact, index) =>
                renderArtifactCard(artifact, 'Alternativa ' + (index + 1))
              ).join('')
            : '<div class="profile-data-empty">No hay artefactos alternativos registrados.</div>') +
        '</div>' +
      '</div>' +
    '</section>'
  );
}

/* --------------------------------------------------
   EQUIPAMIENTOS
-------------------------------------------------- */

const EQUIPMENT_PIECES = {
  '1': 'casco',
  '2': 'pechera',
  '3': 'guantes',
  '4': 'calzado'
};

const EQUIPMENT_ORDER = ['1', '2', '3', '4'];

function parsePieceNumbers(value) {
  return String(value ?? '')
    .split(/[-,;\s]+/)
    .map(item => item.trim())
    .filter(item =>
      Object.prototype.hasOwnProperty.call(EQUIPMENT_PIECES, item)
    );
}

function findSet(conjuntos, id) {
  const target = normalize(id);
  if (!target) return null;

  return conjuntos.find(record =>
    normalize(getField(record, ['id'])) === target ||
    normalize(getField(record, ['nombre', 'name'])) === target
  ) || null;
}

function getEquipmentSetData(setId, pieceValue, conjuntos) {
  if (!hasValue(setId)) return null;

  const set = findSet(conjuntos, setId);
  const pieceNumbers = parsePieceNumbers(pieceValue);

  return {
    id: getField(set, ['id']) || setId,
    name: getField(set, ['nombre', 'name']) || setId,
    pieces: pieceNumbers,
    bonus2: set ? getField(set, ['efecto_2_piezas']) : '',
    bonus4: set ? getField(set, ['efecto_4_piezas']) : ''
  };
}

function renderEquipmentPiece(pieceNumber, setData) {
  const pieceName = EQUIPMENT_PIECES[pieceNumber];
  const label = pieceName.charAt(0).toUpperCase() + pieceName.slice(1);

  if (!setData) {
    return (
      '<article class="profile-equipment-piece" ' +
        'style="display:grid;grid-template-columns:82px minmax(0,1fr);' +
        'align-items:center;justify-items:stretch;gap:12px;' +
        'padding:9px;border:1px solid rgba(148,163,184,.14);' +
        'border-radius:7px;background:rgba(15,23,42,.35);text-align:left">' +
        '<div class="profile-asset-image-wrap" ' +
          'style="width:82px;height:72px">' +
          '<span class="profile-image-fallback">Sin pieza</span>' +
        '</div>' +
        '<div style="display:grid;gap:5px;min-width:0">' +
          '<strong style="color:#E2E8F0;font-size:12px">' +
            escapeHtml(label) +
          '</strong>' +
          '<span style="color:var(--muted);font-size:10px">' +
            'Sin conjunto asignado' +
          '</span>' +
        '</div>' +
      '</article>'
    );
  }

  const image = imagePath(
    'equipamientos',
    setData.id + '_' + pieceName
  );

  return (
    '<article class="profile-equipment-piece" ' +
      'style="display:grid;grid-template-columns:82px minmax(0,1fr);' +
      'align-items:center;justify-items:stretch;gap:12px;' +
      'padding:9px;border:1px solid rgba(148,163,184,.14);' +
      'border-radius:7px;background:rgba(15,23,42,.35);text-align:left">' +
      renderImage(
        image,
        label + ' - ' + setData.name,
        'profile-equipment-piece-image',
        label
      ) +
      '<div style="display:grid;gap:5px;min-width:0">' +
        '<strong style="color:#E2E8F0;font-size:12px">' +
          escapeHtml(label) +
        '</strong>' +
        '<span style="color:var(--cyan);font-size:10px;font-weight:850;' +
          'overflow-wrap:anywhere">' +
          escapeHtml(setData.name) +
        '</span>' +
      '</div>' +
    '</article>'
  );
}

function renderEquipmentBonuses(setData) {
  if (!setData) return '';

  const count = setData.pieces.length;
  const bonuses = [];

  if (count >= 2 && hasValue(setData.bonus2)) {
    bonuses.push(
      '<div class="profile-bonus">' +
        '<strong>Efecto de 2 piezas</strong>' +
        '<p>' + escapeHtml(setData.bonus2) + '</p>' +
      '</div>'
    );
  }

  if (count === 4 && hasValue(setData.bonus4)) {
    bonuses.push(
      '<div class="profile-bonus">' +
        '<strong>Efecto de 4 piezas</strong>' +
        '<p>' + escapeHtml(setData.bonus4) + '</p>' +
      '</div>'
    );
  }

  if (!bonuses.length) return '';

  return (
    '<div class="profile-equipment-bonuses" ' +
      'style="display:grid;gap:8px;margin-top:5px">' +
      bonuses.join('') +
    '</div>'
  );
}

function renderEquipmentRecommendation(record, conjuntos) {
  const firstSet = getEquipmentSetData(
    getField(record, ['conjunto_1']),
    getField(record, ['piezas_1']),
    conjuntos
  );

  const secondSet = getEquipmentSetData(
    getField(record, ['conjunto_2']),
    getField(record, ['piezas_2']),
    conjuntos
  );

  const sets = [firstSet, secondSet].filter(Boolean);

  if (!sets.length) {
    return '';
  }

  const pieceAssignments = {};

  sets.forEach(setData => {
    setData.pieces.forEach(pieceNumber => {
      if (!pieceAssignments[pieceNumber]) {
        pieceAssignments[pieceNumber] = setData;
      }
    });
  });

  const names = sets.map(setData => escapeHtml(setData.name)).join(' + ');

  return (
    '<article class="profile-equipment-config" ' +
      'style="display:grid;grid-template-columns:minmax(0,1fr);' +
      'gap:12px;min-width:0;padding:12px;border:1px solid var(--line);' +
      'border-radius:9px;background:rgba(15,23,42,.35)">' +

      '<h4 style="margin:0;color:var(--gold);font-size:14px;' +
        'font-weight:950;line-height:1.35;overflow-wrap:anywhere">' +
        names +
      '</h4>' +

      '<div class="profile-equipment-pieces" ' +
        'style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px">' +
        EQUIPMENT_ORDER.map(pieceNumber =>
          renderEquipmentPiece(
            pieceNumber,
            pieceAssignments[pieceNumber] || null
          )
        ).join('') +
      '</div>' +

      (sets.length
        ? '<div style="display:grid;gap:12px">' +
            sets.map(renderEquipmentBonuses).join('') +
          '</div>'
        : '') +

    '</article>'
  );
}

function renderEquipmentProfile(character) {
  const id = getField(character, ['id']);
  const conjuntos = recordsFor('conjuntos');

  const equipmentRows = recordsFor('equipos_personaje')
    .filter(record =>
      normalize(getField(record, ['id'])) === normalize(id)
    )
    .sort((a, b) =>
      Number(getField(a, ['equipo']) || 0) -
      Number(getField(b, ['equipo']) || 0)
    );

  const recommendations = equipmentRows
    .map(record => renderEquipmentRecommendation(record, conjuntos))
    .filter(Boolean);

  return (
    '<section class="character-profile-section">' +
      '<h3 class="character-profile-section-title">Equipamientos</h3>' +
      (recommendations.length
        ? '<div class="profile-equipment-configs" ' +
            'style="display:grid;grid-template-columns:minmax(0,1fr);gap:14px">' +
            recommendations.join('') +
          '</div>'
        : '<div class="profile-data-empty">No hay equipamientos recomendados registrados.</div>') +
    '</section>'
  );
}

/* --------------------------------------------------
   MONSTERLINGS
-------------------------------------------------- */

function renderMonsterlingCard(name, monsterlings, isLink, isLegendary) {
  if (!hasValue(name)) return '';

  const monster = findByName(monsterlings, name);
  const effect = monster ? getField(monster, ['efecto de rango', 'efecto_de_rango', 'efecto']) : '';
  const link = monster ? getField(monster, ['enlace', 'link']) : '';
  const typeClass = isLegendary ? ' profile-monsterling-legendary' : '';
  const linkClass = isLink ? ' profile-monsterling-link-slot' : '';

  return (
    '<article class="profile-monsterling-card' + typeClass + linkClass + '">' +
      renderImage(imagePath('monsterlings', name), name, 'profile-monsterling-image') +
      '<h5>' + escapeHtml(name) + '</h5>' +
      (hasValue(effect)
        ? '<div class="profile-monsterling-effect"><strong>Efecto de rango</strong><p>' +
            escapeHtml(effect) + '</p></div>'
        : '<div class="profile-data-empty">Efecto no registrado.</div>') +
      (isLink && hasValue(link)
        ? '<details class="profile-monsterling-link-toggle">' +
            '<summary>Enlace</summary>' +
            '<div class="profile-monsterling-link"><p>' + escapeHtml(link) + '</p></div>' +
          '</details>'
        : '') +
    '</article>'
  );
}

function renderMonsterlingsProfile(character) {
  const id = getField(character, ['id']);
  const recommendation = recordsFor('monsterlings_personaje').find(record =>
    normalize(getField(record, ['id'])) === normalize(id)
  );
  const monsterlings = recordsFor('monsterlings');

  const normal = recommendation
    ? [
        getField(recommendation, ['monster_link']),
        getField(recommendation, ['monster_2']),
        getField(recommendation, ['monster_3'])
      ]
    : [];

  const legendary = recommendation
    ? getField(recommendation, ['legendario'])
    : '';

  const cards = normal.map((name, index) =>
    renderMonsterlingCard(name, monsterlings, index === 0, false)
  );

  if (hasValue(legendary)) {
    cards.push(renderMonsterlingCard(legendary, monsterlings, false, true));
  }

  return (
    '<section class="character-profile-section">' +
      '<h3 class="character-profile-section-title">Monsterlings</h3>' +
      (recommendation
        ? '<div class="profile-monsterling-grid">' + cards.join('') + '</div>'
        : '<div class="profile-data-empty">No hay Monsterlings recomendados registrados.</div>') +
    '</section>'
  );
}

export function renderCharacterProfile(character) {
  if (!character) {
    return '<div class="empty">No se encontró el perfil del personaje.</div>';
  }

  const name = getField(character, ['nombre', 'name']) ?? 'Sin nombre';
  const element = getField(character, ['elemento', 'element']);
  const role = getField(character, ['tipo', 'type']);
  const range = getField(character, ['rango', 'rank']);
  const image = imagePath('personajes', name);

  return (
    '<div class="character-profile">' +
      '<button class="profile-back-button" type="button" data-character-back>' +
        '← VOLVER A PERSONAJES' +
      '</button>' +
      '<header class="character-profile-header ' + rarityClass(character) + ' ' + elementClass(character) + '">' +
        renderImage(image, name, 'character-profile-image') +
        '<div class="character-profile-heading">' +
          '<h2>' + escapeHtml(name) + '</h2>' +
          '<div class="character-profile-meta">' +
            (hasValue(element)
              ? '<span class="element-label"><span class="element-dot"></span>' +
                  escapeHtml(element) + '</span>'
              : '') +
            (hasValue(role) ? '<span>' + escapeHtml(role) + '</span>' : '') +
            (hasValue(range) ? '<span>' + escapeHtml(range) + '</span>' : '') +
          '</div>' +
        '</div>' +
      '</header>' +
      renderArtifactsProfile(character) +
      renderEquipmentProfile(character) +
      renderMonsterlingsProfile(character) +
    '</div>'
  );
}
