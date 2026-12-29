import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { createMonthlyCloseTrackingStore } from '../../../lib/monthly-close-tracking-store.js';
import { createMonthlyCloseTrackingGenerator } from '../../../lib/monthly-close-tracking-generator.js';
import { GET as getBranches } from '../weekly-projections/sucursales/route.js';
import { GET as getProjections } from '../weekly-projections/projections/route.js';
import { GET as getNotInvoiced } from '../weekly-projections/not-invoiced/route.js';
import { db } from '../../../lib/db.js';
import { withP1Mcp, callP1 } from '../../../lib/p1-client.js';

export const dynamic = 'force-dynamic';
const store = createMonthlyCloseTrackingStore();
const generate = createMonthlyCloseTrackingGenerator({ store });
const TIMEZONE = 'America/Santiago', VERSION = 'monthly-close-tracking-v1';
// Same access model as Proyecciones Admin. Per-user authorization is not implemented;
// resolve it before enabling broader access. No new authentication mechanism here.
const bad = (error, status = 400) => NextResponse.json({ ok: false, error }, { status });
const invalid = message => { throw Object.assign(new Error(message), { status: 400 }); };
function environment() {
  const value = String(process.env.PROJECTIONS_ENVIRONMENT || 'staging').trim().toLowerCase();
  if (!['staging', 'production'].includes(value)) throw new Error('INVALID_ENVIRONMENT');
  return value;
}
function dates({ period, cutoff_date }) {
  if (typeof period !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) invalid('INVALID_PERIOD');
  if (typeof cutoff_date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(cutoff_date) ||
      !Number.isFinite(Date.parse(cutoff_date)) || new Date(cutoff_date).toISOString().slice(0, 10) !== cutoff_date)
    invalid('INVALID_CUTOFF_DATE');
  return { period, cutoff_date };
}

const dayShift = (day, delta) => { const d = new Date(day+'T00:00:00Z'); d.setUTCDate(d.getUTCDate()+delta); return d.toISOString().slice(0,10); };
const localToday = () => new Intl.DateTimeFormat('en-CA',{timeZone:TIMEZONE,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
function dailyCut(period, requested) {
  if (requested.slice(0,7)!==period || requested>localToday()) invalid('INVALID_DAILY_CUT');
  const cutoff = requested===localToday()?dayShift(requested,-1):requested;
  if (cutoff.slice(0,7)!==period) invalid('NO_CERTIFIED_DAY_IN_PERIOD');
  return cutoff;
}
// Daily SALES evidence comes from P1; operational projections retain their existing endpoints.
async function dailyTables(period, cutoff_date, env, origin, requested_cutoff_date) {
  if (env !== 'staging') return bad('STAGING_ONLY', 403);
  const firstDay=period+'-01';
  const weekStart=dayShift(requested_cutoff_date,-((new Date(requested_cutoff_date+'T00:00:00Z').getUTCDay()+6)%7));
  const mondayDate=weekStart<firstDay?firstDay:weekStart;
  const dailyDates=Array.from({length:6},(_,i)=>dayShift(mondayDate,i+1)).filter(day=>day.slice(0,7)===period);
  const response = await getBranches(), catalog = await response.json();
  if (!response.ok || catalog?.ok !== true || !Array.isArray(catalog.sucursales) || !catalog.sucursales.length)
    throw new Error('INCOMPLETE_STORE_CATALOG');
  const sql = db();
  const saved = await sql.query(`SELECT payload, updated_at::text FROM weekly_projection_results
    WHERE week_start=$1::date AND cutoff_date=$2::date AND environment=$3 AND scope_key='COMPANY'`,
  [weekStart, cutoff_date, env]);
  const names = await sql.query('SELECT to_jsonb(g) AS item FROM dealer_groups g');
  const dealerCatalog = names.map(({ item }) => ({ id: String(item.dealer_group_id ?? item.id ?? ''),
    name: item.nombre_canonico ?? item.nombre ?? item.name }));
  const stores = catalog.sucursales.map(s => ({ id: String(s.sucursal_id ?? ''), name: s.nombre_canonico }));
  const index = entries => {
    if (!entries.length || entries.some(r => !/^\d+$/.test(r.id) || typeof r.name !== 'string' || !r.name.trim()) ||
        new Set(entries.map(r => r.id)).size !== entries.length) throw new Error('INVALID_DAILY_CATALOG');
    return new Map(entries.map(r => [r.id, { ...r, monday: 0,
      daily: dailyDates.map(date => ({ date, value: date <= cutoff_date ? 0 : null })), total: 0 }]));
  };
  const own = index(stores), dealers = dealerCatalog.length ? index(dealerCatalog) : new Map();
  const add = (map, id, name, day) => {
    if (typeof day !== 'string' || day.slice(0,7)!==period || day > cutoff_date)
      throw new Error('INVALID_DAILY_SALE_DATE');
    if (!map.has(id)) {
      if (!/^\d+$/.test(id) || typeof name !== 'string' || !name.trim()) throw new Error('UNRESOLVED_DAILY_IDENTITY');
      map.set(id, index([{ id, name }]).get(id));
    }
    const row = map.get(id);
    if (day <= mondayDate) row.monday++;
    else row.daily.find(d => d.date === day).value++;
    row.total++;
  };
  const summary={stores:{total:0,foton:0,dongfeng:0,unidentified:0},dealers:{total:0,foton:0,dongfeng:0,unidentified:0}};
  const run_id=randomUUID();
  const [work,ownWork,dealerEvidence,ownEvidence]=await withP1Mcp(async client=>{
    const fetchRows=(universe,id)=>callP1(client,'data_query',{run_id,source:'SALES',action:'data_fetch',arguments:{source:'SALES',filters:{commercial_universe:universe,date_from:firstDay,date_to:cutoff_date},fields:['vin','sale_date',id,'brand_id','model_id']}});
    const observe=universe=>callP1(client,'data_query',{run_id,source:'SALES',request:{measure:'VIN_SALES',time:{period,cutoff:cutoff_date},filters:{commercial_universe:universe}}});
    return [await fetchRows('DEALERS','dealer_group_id'),await fetchRows('OWN_STORES','store_id'),await observe('DEALERS'),await observe('OWN_STORES')];
  });
  for (const [detail,evidence] of [[work,dealerEvidence],[ownWork,ownEvidence]]) {
    if(detail?.source!=='SALES'||detail.dataset!=='SALES_WORK'||detail.grain!=='RECOGNIZED_SALE'||!Array.isArray(detail.rows)||detail.size?.filtered_n!==detail.rows.length) throw new Error('INCOMPLETE_SALES_DETAIL');
    const vins=detail.rows.map(row=>String(row.vin??'').trim().toUpperCase());
    if(vins.some(v=>!v)||new Set(vins).size!==vins.length) throw new Error('DUPLICATE_OR_MISSING_SALES_VIN');
    if(evidence?.authority!=='P1_CERTIFIED'||evidence.status!=='CERTIFIED'||evidence.temporal?.cutoff!==cutoff_date||evidence.payload?.observed_value!==detail.rows.length) throw new Error('SALES_P1_PARITY_FAILED');
  }
  const catalogRows = await sql.query(`SELECT m.modelo_id::text, m.marca_id::text, m.nombre_canonico AS modelo,
    m.familia, ma.nombre_canonico AS marca
    FROM modelos_master_v01 m JOIN marcas_master_v01 ma USING (marca_id)
    WHERE m.marca_id IN (71,89)`);
  const catalogByModel = new Map(catalogRows.map(row => [row.modelo_id, row]));
  const groups = new Map();
  const group = (channel, brandId, modelId) => {
    const model = catalogByModel.get(String(modelId ?? ''));
    brandId=String(brandId??'');
    if(!model||model.marca_id!==brandId||!model.familia){
      const key=channel+':unresolved:'+brandId;
      if(!groups.has(key))groups.set(key,{channel,modelo_id:null,marca_id:brandId,marca:brandId==='89'?'Foton':brandId==='71'?'Dongfeng':'Sin identificar',modelo:'Sin identificar',familia:'Sin identificar',ventas:0,proyeccion:0,enviado_no_facturado:0,total:0});
      return groups.get(key);
    }
    // Foton's COMERCIAL family includes both mini trucks and passenger vehicles.
    const family = brandId === '89' ? (
      ['28','332','435','228','426'].includes(String(modelId)) ? 'PICKUP' :
      ['176','765','17','409'].includes(String(modelId)) ? 'MINI_TRUCK' :
      model.modelo === 'VIEW GRAND' ? 'VP' : model.familia
    ) : model.familia;
    if (!family) throw new Error('UNRESOLVED_MODEL_FAMILY');
    const key = channel + ':' + String(modelId);
    if (!groups.has(key)) groups.set(key, { channel, modelo_id: String(modelId), marca_id: String(brandId), marca: model.marca,
      modelo: model.modelo, familia: family, ventas: 0, proyeccion: 0, enviado_no_facturado: 0, total: 0 });
    return groups.get(key);
  };
  for(const [detail,map,channel,key,idField] of [[ownWork,own,'OWN_STORES','stores','store_id'],[work,dealers,'DEALERS','dealers','dealer_group_id']]){
    for(const sale of detail.rows){
      const id=String(sale[idField]??'0');
      add(map,id,map.get(id)?.name||(id==='0'?'Sin identificar':'ID '+id),sale.sale_date);
      const brand=String(sale.brand_id??'');
      const bucket=brand==='89'?'foton':brand==='71'?'dongfeng':'unidentified';
      summary[key].total++;summary[key][bucket]++;
      map.get(id)[bucket]=(map.get(id)[bucket]||0)+1;
      group(channel,brand,sale.model_id).ventas++;
    }
  }
  // Same live endpoint and aggregation used by weekly-projections/results.
  const projected = new Map(await Promise.all(catalog.sucursales.map(async store => {
    const sid = String(store.sucursal_id);
    const response = await getProjections(new Request(`${origin}/api/weekly-projections/projections?sucursal_id=${encodeURIComponent(sid)}&week_start=${weekStart}`));
    const data = await response.json();
    if (!response.ok || data?.ok !== true || !Array.isArray(data.projections))
      throw new Error(data?.error || 'INCOMPLETE_LIVE_PROJECTIONS');
    return [sid, data.projections.reduce((sum, row) => {
      const count = Number(row.projected_units || 0);
      if (!Number.isSafeInteger(count) || count < 0) throw new Error('INVALID_PROJECTION_UNITS');
      const model = catalogByModel.get(String(row.modelo_id ?? ''));
      group('OWN_STORES', model?.marca_id, row.modelo_id).proyeccion += count;
      return sum + count;
    }, 0)];
  })));
  const entryDay = new Intl.DateTimeFormat('en-CA', { timeZone: TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit' });
  const today = entryDay.format(new Date());
  const sent = new Map(await Promise.all(catalog.sucursales.map(async store => {
    const sid = String(store.sucursal_id);
    const response = await getNotInvoiced(new Request(`${origin}/api/weekly-projections/not-invoiced?sucursal_id=${encodeURIComponent(sid)}&week_start=${weekStart}`));
    const data = await response.json();
    if (!response.ok || data?.ok !== true || !Array.isArray(data.items))
      throw new Error(data?.error || 'INCOMPLETE_SENT_NOT_INVOICED');
    return [sid, data.items.reduce((sum, row) => {
      const entered = row.sent_at == null ? null : new Date(row.sent_at);
      if (!entered || !Number.isFinite(entered.getTime())) throw new Error('INVALID_SENT_ENTRY_DATE');
      if (entryDay.format(entered) !== today) return sum;
      const count = Number(row.units || 0);
      if (!Number.isSafeInteger(count) || count < 0) throw new Error('INVALID_SENT_PRODUCT_UNITS');
      const model = catalogByModel.get(String(row.modelo_id ?? ''));
      group('OWN_STORES', model?.marca_id, row.modelo_id).enviado_no_facturado += count;
      return sum + count;
    }, 0)];
  })));
  for (const row of groups.values()) row.total = row.ventas + row.proyeccion + row.enviado_no_facturado;
  const finance = saved[0]?.payload?.companyFinance;
  const storeFinance = new Map((finance?.stores || []).map(row => [String(row.sucursal_id), row]));
  const currentFinance = finance?.periods?.find(row => row.label === 'CURRENT');
  // Admin has approvals and UFI executed, but no unambiguous CURSE indicator.
  const forum = (cotizaciones, precursadas) => ({ cotizaciones, precursadas, cursadas: null,
    cursadas_status: 'UNAVAILABLE_IN_PROJECTIONS', precurse_snapshot_date: finance?.precurse?.snapshot_date || null });
  for (const row of own.values()) {
    const source = storeFinance.get(row.id);
    row.sucursal_id = row.id;
    row.sales = row.total;
    row.foton = row.foton || 0;
    row.dongfeng = row.dongfeng || 0;
    if (row.foton + row.dongfeng > row.sales) throw new Error('INVALID_STORE_BRAND_TOTAL');
    row.projected_units = projected.get(row.id) || 0;
    row.sent_not_invoiced_units = sent.get(row.id) || 0;
    row.expected_total = row.sales + row.projected_units + row.sent_not_invoiced_units;
    // Same zero defaults as renderStoreFinanceTable, only when the source exists.
    row.forum = forum(Array.isArray(finance?.stores) ? Number(source?.cotizaciones || 0) : null,
      Array.isArray(finance?.stores) && finance?.precurse ? Number(source?.precurse || 0) : null);
  }
  summary.stores.projected_units = [...projected.values()].reduce((sum, value) => sum + value, 0);
  summary.stores.sent_not_invoiced_units = [...sent.values()].reduce((sum, value) => sum + value, 0);
  summary.stores.expected_total = summary.stores.total + summary.stores.projected_units + summary.stores.sent_not_invoiced_units;
  if ([...groups.values()].filter(row => row.channel === 'OWN_STORES')
      .reduce((n, row) => n + row.enviado_no_facturado, 0) !== summary.stores.sent_not_invoiced_units)
    throw new Error('SENT_TODAY_MODEL_TOTAL_MISMATCH');
  // Sent model detail uses only today's live pending entries, matching the headline.
  const modelRows = [...groups.values()];
  const familyRows = [...new Set(modelRows.map(row => row.channel + ':' + row.marca + ':' + row.familia))].map(key => {
    const rows = modelRows.filter(row => row.channel + ':' + row.marca + ':' + row.familia === key);
    return { channel: rows[0].channel, marca: rows[0].marca, marca_id: rows[0].marca_id, familia: rows[0].familia,
      ventas: rows.reduce((n,row)=>n+row.ventas,0),
      proyeccion: rows.reduce((n,row)=>n+row.proyeccion,0),
      enviado_no_facturado: rows.reduce((n,row)=>n+row.enviado_no_facturado,0),
      total: rows.reduce((n,row)=>n+row.total,0) };
  });
  if (modelRows.filter(row => row.channel === 'OWN_STORES').reduce((n, row) => n + row.ventas, 0) !== summary.stores.total ||
      modelRows.filter(row => row.channel === 'DEALERS').reduce((n, row) => n + row.ventas, 0) !== summary.dealers.total)
    throw new Error('PRODUCT_CHANNEL_SALES_TOTAL_MISMATCH');
  summary.product_models = modelRows;
  summary.product_families = familyRows;
  summary.product_sent_scope = 'TODAY_ONLY';
  // Company indicators retain Admin's totals, including any unresolved store coverage.
  summary.stores.forum = forum(currentFinance ? Number(currentFinance.cotizaciones || 0) : null,
    finance?.precurse ? Number(finance.precurse.value || 0) : null);
  return NextResponse.json({ ok: true, environment: env, period, cutoff_date,
    requested_cutoff_date, monday_date: mondayDate, daily_basis: 'SALE_DATE_AT_CUTOFF',
    stores: [...own.values()], dealers: [...dealers.values()], summary,
    sources: { stores: { dataset: ownWork.dataset, evidence_id: ownEvidence.evidence_id, updated_at: saved[0]?.updated_at ?? null,
      sent_not_invoiced_date: today, sent_not_invoiced_timezone: TIMEZONE },
      dealers: { dataset: work.dataset, evidence_id: dealerEvidence.evidence_id, version: work.version, filters: work.filters, run_id } } });
}

// Official monthly targets: independent of the sales snapshot and its daily cutoff.
async function withMonthlyTargets(data, period) {
  const run_id=randomUUID();
  try {
    const [detail,total]=await withP1Mcp(async client=>[
      await callP1(client,'data_query',{run_id,source:'TARGETS',action:'data_fetch',arguments:{source:'TARGETS',filters:{month:period}}}),
      await callP1(client,'data_query',{run_id,source:'TARGETS',request:{measure:'VIN_TARGET',time:{period}}})
    ]);
    if(detail?.dataset!=='TARGETS_WORK'||detail.grain!=='MONTH_X_STORE'||!Array.isArray(detail.rows)||
       detail.size?.filtered_n!==detail.rows.length||detail.quality?.validation?.unique_month_store!==true||
       total?.authority!=='P1_CERTIFIED'||total.status!=='CERTIFIED'||total.temporal?.period_identity!==period||
       detail.rows.some(row=>row.month!==period||!/^\d+$/.test(String(row.store_id))||!Number.isSafeInteger(row.target_vin)||row.target_vin<0)||
       new Set(detail.rows.map(row=>String(row.store_id))).size!==detail.rows.length||
       detail.rows.reduce((n,row)=>n+row.target_vin,0)!==total.payload?.value) throw new Error('TARGETS_P1_PARITY_FAILED');
    return {...data,targets:{status:'CERTIFIED',period,total:total.payload.value,evidence_id:total.evidence_id,
      stores:detail.rows.map(row=>({store_id:String(row.store_id),target_vin:row.target_vin}))}};
  } catch(error) {
    // A missing target must not hide certified sales or be interpreted as zero.
    return {...data,targets:{status:'UNAVAILABLE',period,total:null,stores:[]}};
  }
}

// Monthly manual credits are read live, outside the immutable SALES snapshot.
async function withMonthlyCreditNotes(data, period, sql) {
  const unavailable = status => ({...data,credit_notes:{status,period,total:null,stores:[],outside_catalog_units:null}});
  try {
    const rows = await sql.query(`SELECT sucursal_id::text,units FROM closing_credit_notes WHERE period=$1::date`, [period+'-01']);
    if (!rows.length) return unavailable('UNAVAILABLE');
    const ids = new Set(data.stores.map(row=>String(row.id)));
    const mapped = new Map();
    for (const row of rows) {
      const id=String(row.sucursal_id), units=Number(row.units);
      if (!/^\d+$/.test(id) || !Number.isSafeInteger(units) || units<0 || mapped.has(id))
        throw new Error('INVALID_MONTHLY_CREDIT_NOTES');
      mapped.set(id,units);
    }
    const stores = [...ids].map(store_id=>({store_id,units:mapped.get(store_id)??0}));
    const outside_catalog_units = [...mapped].filter(([id])=>!ids.has(id)).reduce((n,[,units])=>n+units,0);
    return {...data,credit_notes:{status:'AVAILABLE',period,total:stores.reduce((n,row)=>n+row.units,0),stores,outside_catalog_units}};
  } catch (error) {
    return unavailable('ERROR');
  }
}

async function sqlReadMonthly(sql, env, period, cutoff_date) {
  return sql.query(`WITH latest AS (
    SELECT cutoff_date,generation_id FROM monthly_close_tracking_snapshots s
    WHERE environment=$1 AND period=$2::date AND cutoff_date<=$3::date
      AND dimension='COMPANY' AND dimension_id<>'CLOSING_DAILY'
    ORDER BY cutoff_date DESC,cutoff_at DESC,generated_at DESC,generation_id DESC LIMIT 1
  ) SELECT r.environment,r.period::text,r.cutoff_date::text,r.cutoff_at,r.cutoff_timezone,
      r.generation_id,r.dimension,r.dimension_id,r.payload,r.sources,r.engine_version,r.generated_at
    FROM monthly_close_tracking_snapshots r JOIN latest l
      ON r.cutoff_date=l.cutoff_date AND r.generation_id=l.generation_id
    WHERE r.environment=$1 AND r.period=$2::date AND r.dimension_id<>'CLOSING_DAILY'
    ORDER BY r.dimension,r.dimension_id`, [env, period+'-01', cutoff_date]);
}
export async function GET(request) {
  try {
    const params = new URL(request.url).searchParams;
    if ([...params.keys()].some(k => !['period', 'cutoff_date', 'view', 'refresh'].includes(k) || params.getAll(k).length !== 1) ||
        (params.has('view') && params.get('view') !== 'daily') ||
        (params.has('refresh') && (params.get('refresh') !== '1' || params.get('view') !== 'daily')))
      invalid('INVALID_PARAMETERS');
    const { period, cutoff_date } = dates(Object.fromEntries(params));
    const env = environment();
    if (params.get('view') === 'daily') {
      if (env !== 'staging') return bad('STAGING_ONLY', 403);
      const effectiveCut = dailyCut(period, cutoff_date);
      const sql = db();
      if (params.get('refresh') !== '1') {
        const cached = await sql.query(`SELECT payload->'detail' AS detail
          FROM monthly_close_tracking_snapshots
          WHERE environment=$1 AND period=$2::date AND cutoff_date=$3::date
            AND dimension='COMPANY' AND dimension_id='CLOSING_DAILY'
          ORDER BY cutoff_date DESC,generated_at DESC LIMIT 1`, [env, period+'-01', effectiveCut]);
        if (!cached.length) return bad('CLOSING_DAILY_SNAPSHOT_NOT_FOUND', 404);
        return NextResponse.json(await withMonthlyCreditNotes(await withMonthlyTargets({...cached[0].detail,requested_cutoff_date:cutoff_date},period),period,sql));
      }
      const calculated = await dailyTables(period, effectiveCut, env, new URL(request.url).origin, cutoff_date);
      if (!calculated.ok) return calculated;
      const data = await calculated.json();
      // Independent immutable daily generation: refreshing projections cannot erase it.
      const stamp = effectiveCut+'T12:00:00Z';
      await sql.query(`INSERT INTO monthly_close_tracking_snapshots
        (environment,period,cutoff_date,cutoff_at,cutoff_timezone,generation_id,
         dimension,dimension_id,payload,sources,engine_version)
        VALUES ($1,$2::date,$3::date,$4::timestamptz,'America/Santiago',$5::uuid,
          'COMPANY','CLOSING_DAILY',$6::jsonb,$7::jsonb,$8)`,
        [env,period+'-01',effectiveCut,stamp,randomUUID(),JSON.stringify({detail:data}),
         JSON.stringify(data.sources||{}),VERSION]);
      return NextResponse.json(await withMonthlyCreditNotes(await withMonthlyTargets(data,period),period,sql));
    }
    const rows = await sqlReadMonthly(db(), env, period, cutoff_date);
    if (!rows.length) return bad('SNAPSHOT_NOT_FOUND', 404);
    const first = rows[0];
    if (rows.some(row => row.generation_id !== first.generation_id || row.period !== first.period ||
        row.cutoff_date !== first.cutoff_date || row.environment !== env)) throw new Error('INCONSISTENT_GENERATION');
    const { generation_id, generated_at, cutoff_at, cutoff_timezone, sources, engine_version } = first;
    return NextResponse.json({ ok: true, environment: env, period: first.period,
      requested_cutoff_date: cutoff_date, cutoff_date: first.cutoff_date, cutoff_at, cutoff_timezone,
      generation_id, generated_at, sources, engine_version,
      rows: rows.map(({ dimension, dimension_id, payload }) => ({ dimension, dimension_id, payload })) });
  } catch (error) {
    return bad(error?.message || 'Internal server error', error?.status || 500);
  }
}

export async function POST(request) {
  try {
    const env = environment();
    if (env !== 'staging') return bad('STAGING_ONLY', 403);
    let body;
    try { body = await request.json(); } catch { invalid('INVALID_JSON'); }
    if (!body || typeof body !== 'object' || Array.isArray(body) ||
        Object.keys(body).some(k => !['period', 'cutoff_date', 'cutoff_at'].includes(k))) invalid('INVALID_PARAMETERS');
    const { period, cutoff_date } = dates(body);
    const instant = new Date(body.cutoff_at);
    if (typeof body.cutoff_at !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(body.cutoff_at) ||
        !Number.isFinite(instant.getTime()) ||
        new Intl.DateTimeFormat('en-CA', { timeZone: TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit' })
          .format(instant) !== cutoff_date) invalid('INVALID_CUTOFF');
    const response = await getBranches();
    const branches = await response.json();
    if (!response.ok || branches?.ok !== true || !Array.isArray(branches.sucursales) || !branches.sucursales.length)
      throw new Error('INCOMPLETE_STORE_CATALOG');
    const store_ids = branches.sucursales.map(row => String(row.sucursal_id));
    if (store_ids.some(id => !/^\d+$/.test(id)) || new Set(store_ids).size !== store_ids.length)
      throw new Error('INVALID_STORE_CATALOG');
    // Date-only SALES evidence does not certify historical intraday sales.
    const { publication } = await generate({ run_id: randomUUID(), period, cutoff_date, store_ids,
      cutoff_at: body.cutoff_at, cutoff_timezone: TIMEZONE, engine_version: VERSION, environment: env });
    return NextResponse.json({ ok: true, environment: env, period: period + '-01', cutoff_date, ...publication });
  } catch (error) {
    return bad(error?.message || 'Internal server error', error?.status || 500);
  }
}
