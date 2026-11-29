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
  const grade = getField(artifact, ['grado', 'grade']);
  const role = getField(artifact, ['rol', 'tipo']);
  const substat = getField(artifact, ['Sub estadistica', 'sub_estadistica', 'substat']);
  const effect = getField(artifact, ['efecto de habilidad', 'efecto_de_habilidad', 'efecto']);

  return (
    '<article class="profile-artifact-card ' +
      (String(grade) === '5' ? 'rarity-5' : String(grade) === '4' ? 'rarity-4' : '') + '">' +
      '<div class="profile-artifact-label">' + escapeHtml(label) + '</div>' +
      '<div class="profile-artifact-main">' +
        renderImage(imagePath('artefactos', name), name, 'profile-artifact-image') +
        '<div class="profile-artifact-info">' +
          '<h4>' + escapeHtml(name) + '</h4>' +
          '<div class="profile-artifact-meta">' +
            (hasValue(grade) ? '<span>Grado ' + escapeHtml(grade) + '</span>' : '') +
            (hasValue(role) ? '<span>' + escapeHtml(role) + '</span>' : '') +
          '</div>' +
          (hasValue(substat)
            ? '<div class="profile-detail-line"><strong>Subestadística:</strong> ' +
                escapeHtml(substat) + '</div>'
            : '') +
        '</div>' +
      '</div>' +
      (hasValue(effect)
        ? '<div class="profile-effect"><strong>Efecto</strong><p>' +
            escapeHtml(effect) + '</p></div>'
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
          '<div class="profile-variation-title">Variación</div>' +
          (variants.length
            ? variants.map((artifact, index) =>
                renderArtifactCard(artifact, 'Alternativa ' + (index + 1))
              ).join('')
            : '<div class="profile-data-empty">No hay variaciones registradas.</div>') +
        '</div>' +
      '</div>' +
    '</section>'
  );
}

const EQUIPMENT_PIECES = {
  '1': 'Casco',
  '2': 'Pechera',
  '3': 'Guantes',
  '4': 'Calzado'
};

function parsePieceNumbers(value) {
  return String(value ?? '')
    .split(/[-,;\s]+/)
    .map(item => item.trim())
    .filter(item => Object.prototype.hasOwnProperty.call(EQUIPMENT_PIECES, item));
}

function findSet(conjuntos, id) {
  const target = normalize(id);
  if (!target) return null;

  return conjuntos.find(record =>
    normalize(getField(record, ['id'])) === target ||
    normalize(getField(record, ['nombre', 'name'])) === target
  ) || null;
}

function renderEquipmentSet(setId, pieceValue) {
  const conjuntos = recordsFor('conjuntos');
  const set = findSet(conjuntos, setId);
  const setName = set
    ? getField(set, ['nombre', 'name'])
    : setId;
  const pieceNumbers = parsePieceNumbers(pieceValue);
  const pieceNames = pieceNumbers.map(number => EQUIPMENT_PIECES[number]);
  const bonus2 = set ? getField(set, ['efecto_2_piezas']) : '';
  const bonus4 = set ? getField(set, ['efecto_4_piezas']) : '';

  if (!hasValue(setId)) return '';

  return (
    '<div class="profile-equipment-set">' +
      '<div class="profile-equipment-set-heading">' +
        '<h5>' + escapeHtml(setName || 'Conjunto sin nombre') + '</h5>' +
        '<span>' + pieceNames.length + ' piezas</span>' +
      '</div>' +
      '<div class="profile-equipment-pieces">' +
        (pieceNames.length
          ? pieceNames.map(piece =>
              '<div class="profile-equipment-piece">' +
                renderImage(imagePath('equipamientos', piece), piece, 'profile-equipment-piece-image', piece) +
                '<span>' + escapeHtml(piece) + '</span>' +
              '</div>'
            ).join('')
          : '<div class="profile-data-empty">No se especificaron las piezas.</div>') +
      '</div>' +
      '<div class="profile-equipment-bonuses">' +
        (pieceNames.length >= 2 && hasValue(bonus2)
          ? '<div class="profile-bonus"><strong>2 piezas</strong><p>' +
              escapeHtml(bonus2) + '</p></div>'
          : '') +
        (pieceNames.length === 4 && hasValue(bonus4)
          ? '<div class="profile-bonus"><strong>4 piezas</strong><p>' +
              escapeHtml(bonus4) + '</p></div>'
          : '') +
        (pieceNames.length >= 2 && !hasValue(bonus2) && !hasValue(bonus4)
          ? '<div class="profile-data-empty">Los efectos de este conjunto todavía no están registrados.</div>'
          : '') +
      '</div>' +
    '</div>'
  );
}

function renderEquipmentProfile(character) {
  const id = getField(character, ['id']);
  const equipmentRows = recordsFor('equipos_personaje')
    .filter(record => normalize(getField(record, ['id'])) === normalize(id))
    .sort((a, b) => Number(getField(a, ['equipo']) || 0) - Number(getField(b, ['equipo']) || 0));

  return (
    '<section class="character-profile-section">' +
      '<h3 class="character-profile-section-title">Equipamientos</h3>' +
      (equipmentRows.length
        ? '<div class="profile-equipment-configs">' +
            equipmentRows.map((record, index) => {
              const sets = [
                renderEquipmentSet(
                  getField(record, ['conjunto_1']),
                  getField(record, ['piezas_1'])
                ),
                renderEquipmentSet(
                  getField(record, ['conjunto_2']),
                  getField(record, ['piezas_2'])
                )
              ].filter(Boolean);

              return (
                '<article class="profile-equipment-config">' +
                  '<h4>Configuración ' +
                    escapeHtml(getField(record, ['equipo']) || (index + 1)) +
                  '</h4>' +
                  (sets.length
                    ? sets.join('')
                    : '<div class="profile-data-empty">No hay conjuntos asignados.</div>') +
                '</article>'
              );
            }).join('') +
          '</div>'
        : '<div class="profile-data-empty">No hay equipamientos recomendados registrados.</div>') +
    '</section>'
  );
}

function renderMonsterlingCard(name, monsterlings, slot, isLink, isLegendary) {
  if (!hasValue(name)) return '';

  const monster = findByName(monsterlings, name);
  const effect = monster ? getField(monster, ['efecto de rango', 'efecto_de_rango', 'efecto']) : '';
  const link = monster ? getField(monster, ['enlace', 'link']) : '';
  const typeClass = isLegendary ? ' profile-monsterling-legendary' : '';

  return (
    '<article class="profile-monsterling-card' + typeClass + '">' +
      '<div class="profile-monsterling-top">' +
        '<span class="profile-monsterling-slot">' + escapeHtml(slot) + '</span>' +
        (isLink ? '<span class="profile-link-badge">LINK</span>' : '') +
      '</div>' +
      renderImage(imagePath('monsterlings', name), name, 'profile-monsterling-image') +
      '<h5>' + escapeHtml(name) + '</h5>' +
      (hasValue(effect)
        ? '<div class="profile-monsterling-effect"><strong>Efecto de rango</strong><p>' +
            escapeHtml(effect) + '</p></div>'
        : '<div class="profile-data-empty">Efecto no registrado.</div>') +
      (isLink && hasValue(link)
        ? '<div class="profile-monsterling-link"><strong>Enlace</strong><p>' +
            escapeHtml(link) + '</p></div>'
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

  return (
    '<section class="character-profile-section">' +
      '<h3 class="character-profile-section-title">Monsterlings</h3>' +
      (recommendation
        ? '<div class="profile-monsterling-groups">' +
            '<div class="profile-monsterling-group">' +
              '<h4>Normales</h4>' +
              '<div class="profile-monsterling-grid">' +
                normal.map((name, index) =>
                  renderMonsterlingCard(name, monsterlings, 'Slot ' + (index + 1), index === 0, false)
                ).join('') +
              '</div>' +
            '</div>' +
            (hasValue(legendary)
              ? '<div class="profile-monsterling-group profile-monsterling-group-legendary">' +
                  '<h4>Legendario</h4>' +
                  '<div class="profile-monsterling-grid profile-monsterling-grid-legendary">' +
                    renderMonsterlingCard(legendary, monsterlings, 'Legendario', false, true) +
                  '</div>' +
                '</div>'
              : '') +
          '</div>'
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
            (hasValue(element) ? '<span class="element-label"><span class="element-dot"></span>' + escapeHtml(element) + '</span>' : '') +
            (hasValue(role) ? '<span><strong>Rol:</strong> ' + escapeHtml(role) + '</span>' : '') +
            (hasValue(range) ? '<span><strong>Alcance:</strong> ' + escapeHtml(range) + '</span>' : '') +
          '</div>' +
        '</div>' +
      '</header>' +
      renderArtifactsProfile(character) +
      renderEquipmentProfile(character) +
      renderMonsterlingsProfile(character) +
    '</div>'
  );
}
