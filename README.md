# obrametric-data
Repo serverless 100% gratuito para ObraMetrics. Contiene el JSON centralizado que consume la APK.

## Endpoint publico
`https://raw.githubusercontent.com/MarianGallicchio/obrametric-data/main/indices.json`
`https://raw.githubusercontent.com/MarianGallicchio/obrametric-data/main/data/indices.json`

## Estructura
- `indices.json` / `data/indices.json` -> payload `{updated_at, version, history[]}`
- `.github/workflows/update_indexes.yml` -> cron dia 20
- `scripts/fetch_indec.js` -> consulta INDEC/CAMARCO/UOCRA

## Payload historia
Cada entrada: `period, label, indec_icc, camarco, materials, labor, overhead, m2_cost_reference_ars, uocra_hourly`
