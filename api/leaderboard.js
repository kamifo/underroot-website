// GET /api/leaderboard?board=<known category>&offset=<n>[&q=<alias>&period=<all|30|90>]
// All ranking occurs over the matching non-quarantined archive, not the top 50 lineages.
import { corsHeaders } from './_lib/ingest.js';
import { getSql } from './_lib/db.js';

const PAGE = 50;
const MAX_OFFSET = 100000;
const BOARDS = new Set(['lineage','unbroken','days','depth','tiles','discoveries','rituals','population','machines','requests']);
export function parseLeaderboardQuery(q) {
  const board = BOARDS.has(q?.board) ? q.board : 'lineage';
  let offset = Number.parseInt(q?.offset, 10);
  if (!Number.isFinite(offset) || offset < 0) offset = 0;
  offset = Math.min(offset, MAX_OFFSET);
  return { board, offset, limit: PAGE };
}
export function parseLeaderboardFilters(q) {
  const search = typeof q?.q === 'string' ? q.q.trim().slice(0,40) : '';
  const period = q?.period === '30' ? 30 : q?.period === '90' ? 90 : 0;
  return { search, period };
}

export default async function handler(req, res) {
  const cors = corsHeaders(req.headers?.origin);
  for (const [k,v] of Object.entries(cors)) res.setHeader(k,v);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error:'GET only' });
  try {
    const {board,offset,limit}=parseLeaderboardQuery(req.query ?? {});
    const {search,period}=parseLeaderboardFilters(req.query ?? {});
    const sql=getSql();
    // Bound parameters only; no user-controlled SQL or identifiers. Match alias
    // literally (percent and underscore are ordinary characters, not wildcards).
    // For the original unbroken board, days/depth retain their legacy meaning.
    const rows = board === 'unbroken'
      ? await sql`
          SELECT share_id, digger_name, first_death_days AS days, first_death_depth AS depth,
                 game_version, payload->'challenges' AS challenges, payload->'cosmetics' AS cosmetics,
                 coalesce(payload->>'harrow', '') AS harrow, received_at::date AS date
          FROM runs WHERE NOT quarantined AND first_death_days IS NOT NULL
            AND (${search} = '' OR position(lower(${search}) in lower(digger_name)) > 0)
            AND (${period}::int = 0 OR received_at >= now() - (${period}::int * interval '1 day'))
          ORDER BY first_death_days DESC, first_death_depth DESC, share_id ASC
          OFFSET ${offset} LIMIT ${limit}`
      : await sql`
          SELECT share_id, digger_name, days, depth, gen, cause, blocks, astrolabe_uses,
                 discoveries, peak_population, machines_built, tasks_fulfilled, game_version,
                 payload->'challenges' AS challenges, payload->'cosmetics' AS cosmetics,
                 coalesce(payload->>'harrow', '') AS harrow, received_at::date AS date
          FROM runs WHERE NOT quarantined
            AND (${search} = '' OR position(lower(${search}) in lower(digger_name)) > 0)
            AND (${period}::int = 0 OR received_at >= now() - (${period}::int * interval '1 day'))
          ORDER BY CASE ${board}
            WHEN 'lineage' THEN gen
            WHEN 'days' THEN days
            WHEN 'depth' THEN depth
            WHEN 'tiles' THEN blocks
            WHEN 'discoveries' THEN discoveries
            WHEN 'rituals' THEN astrolabe_uses
            WHEN 'population' THEN peak_population
            WHEN 'machines' THEN machines_built
            WHEN 'requests' THEN tasks_fulfilled
            ELSE gen END DESC NULLS LAST,
            days DESC, depth DESC, gen DESC, share_id ASC
          OFFSET ${offset} LIMIT ${limit}`;
    res.setHeader('Cache-Control', search ? 'private, max-age=30' : 's-maxage=300, stale-while-revalidate=600');
    // Keep old response fields exactly; added metadata confirms filter scope.
    return res.status(200).json({board,offset,limit,rows,search,period});
  } catch(err) {
    console.error('leaderboard failed:',err instanceof Error ? err.message : err);
    return res.status(500).json({error:'internal error'});
  }
}
