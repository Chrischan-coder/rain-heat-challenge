const allowedOrigin = 'https://chrischan-coder.github.io';
export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const headers = {
      'Access-Control-Allow-Origin': allowedOrigin,
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Access-Code',
      'Cache-Control': 'no-store',
      'Content-Type': 'application/json; charset=utf-8',
      'Vary': 'Origin'
    };
    const reply = (data, status = 200) => new Response(JSON.stringify(data), {status, headers});
    if (origin && origin !== allowedOrigin) return reply({error:'Origin denied'}, 403);
    if (request.method === 'OPTIONS') return new Response(null, {status:204, headers});
    if (!env.ACCESS_CODE || request.headers.get('X-Access-Code') !== env.ACCESS_CODE)
      return reply({error:'Invalid access code'}, 401);
    if (!env.DB) return reply({error:'Database unavailable'}, 503);
    const url = new URL(request.url);
    if (url.pathname !== '/scenarios') return reply({error:'Not found'}, 404);
    if (request.method === 'GET') {
      const result = await env.DB.prepare('SELECT id, parameters, created_at FROM scenarios ORDER BY created_at DESC LIMIT 200').all();
      return reply({scenarios:result.results.map(r=>({id:r.id, a:JSON.parse(r.parameters), createdAt:r.created_at}))});
    }
    if (request.method === 'POST') {
      const length = Number(request.headers.get('Content-Length') || 0);
      if (length > 8192) return reply({error:'Too large'}, 413);
      const raw = await request.text();
      if (raw.length > 8192) return reply({error:'Too large'}, 413);
      let a;
      try { a = JSON.parse(raw).a; } catch { return reply({error:'Invalid JSON'}, 400); }
      const ranges = {pressure:[1,50],flow:[.1,2],pumpEff:[.5,1],injHeat:[0,150],shHeat:[0,300],aux:[0,40],fbElec:[0,100],fbHeat:[0,150],fbFlow:[0,30],delta:[0,30],heatCap:[0,300],wind:[0,25],sun:[0,1200],temp:[-10,80],capacity:[50,3000],pcs:[0,800],soc:[20,90],eff:[.8,1],carbon:[0,1.2]};
      if (!a || !['integrated','renewable','baseline'].includes(a.mode)) return reply({error:'Invalid parameters'}, 400);
      const clean = {mode:a.mode};
      for (const [k,[min,max]] of Object.entries(ranges)) {
        if (typeof a[k] !== 'number' || !Number.isFinite(a[k]) || a[k]<min || a[k]>max) return reply({error:'Invalid parameters'}, 400);
        clean[k]=a[k];
      }
      const id=crypto.randomUUID(), createdAt=new Date().toISOString();
      await env.DB.prepare('INSERT INTO scenarios (id,parameters,created_at) VALUES (?,?,?)').bind(id,JSON.stringify(clean),createdAt).run();
      return reply({id,a:clean,createdAt}, 201);
    }
    if (request.method === 'DELETE') {
      const id=url.searchParams.get('id');
      if (!id || !/^[a-f0-9-]{36}$/.test(id)) return reply({error:'Invalid id'}, 400);
      await env.DB.prepare('DELETE FROM scenarios WHERE id = ?').bind(id).run();
      return reply({ok:true});
    }
    return reply({error:'Method not allowed'}, 405);
  }
};
