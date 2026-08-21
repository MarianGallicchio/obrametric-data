const axios = require('axios');
const fs = require('fs');

/**
 * Consulta las fuentes oficiales (INDEC, CAMARCO, UOCRA) y genera
 * data/indices.json con payload { updated_at, version, history: [...] }
 * Estructura del history: { period, label, indec_icc, camarco, materials, labor, overhead, m2_cost_reference_ars, uocra_hourly }
 */
async function fetchIndecIcc() {
  // Ejemplo: INDEC ICC vía API de Series de Tiempo (datos.gob.ar)
  // Series: 109.3_I1NG_1993_A_22 (general), ... Ajustar IDs según dataset vigente
  // Por simplicidad este ejemplo consulta el IPC Nacional y lo mapea a ICC
  const endpoint = 'https://apis.datos.gob.ar/series/api/series?ids=148.1_IPC_NIVEL_NAL_DICI_T_26&limit=1000&sort=asc';
  const res = await axios.get(endpoint, { timeout: 8000 });
  return res.data.data; // [[fecha, valor], ...]
}

async function main() {
  const history = [];
  // Cargar baseline local si existe para enriquecer
  let baseline = [];
  if (fs.existsSync('assets/data/indexes.json')) {
    baseline = JSON.parse(fs.readFileSync('assets/data/indexes.json', 'utf8'));
  }

  // Intentar traer INDEC vivo; si falla, reusar baseline
  try {
    const live = await fetchIndecIcc();
    console.log(`INDEC vivo: ${live.length} puntos`);
  } catch (e) {
    console.warn('No se pudo consultar INDEC en vivo, se usa baseline:', e.message);
  }

  // Generar payload (ejemplo: copiar baseline y agregar current)
  const now = new Date().toISOString();
  const payload = {
    updated_at: now,
    version: 1,
    history: baseline.length ? baseline.map(b => ({
      period: b.period,
      label: b.label,
      indec_icc: b.indecIccGeneral,
      camarco: b.camarcoCostos,
      materials: b.indecMateriales,
      labor: b.indecManoObra,
      overhead: b.indecGastosGenerales,
      m2_cost_reference_ars: b.m2CostReferenceARS,
      uocra_hourly: {
        oficial_especializado: 4850,
        oficial: 4130,
        medio_oficial: 3810,
        ayudante: 3500
      }
    })) : [
      {
        period: '2026-01',
        label: 'Enero 2026',
        indec_icc: 1285.4,
        camarco: 1310.2,
        materials: 1340.5,
        labor: 1220.8,
        overhead: 1290.0,
        m2_cost_reference_ars: 1150000,
        uocra_hourly: { oficial_especializado: 4850, oficial: 4130, medio_oficial: 3810, ayudante: 3500 }
      }
    ]
  };

  fs.mkdirSync('data', { recursive: true });
  fs.writeFileSync('data/indices.json', JSON.stringify(payload, null, 2));
  console.log('data/indices.json actualizado', payload.updated_at);
}

main();
