// Cloudflare Pages Function: /api/auth-sync
// Binding required in Cloudflare Pages Settings -> Functions -> D1 database bindings:
//   Variable name: DB  ->  D1 database: wanshisha-db

const CORS_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'Access-Control-Allow-Methods': 'POST, OPTIONS, GET',
  'Access-Control-Allow-Headers': 'Content-Type'
};

function jsonResp(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: CORS_HEADERS });
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet({ env }) {
  const hasDb = !!(env && env.DB);
  return jsonResp({ ok: hasDb, service: 'wanshisha-cf-d1', dbBound: hasDb, cas: true });
}

async function ensureTable(db) {
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS wss_accounts (
      username_key TEXT PRIMARY KEY,
      display_name TEXT NOT NULL,
      pwd_hash TEXT NOT NULL,
      payload TEXT NOT NULL DEFAULT '{}',
      updated_at INTEGER NOT NULL
    )
  `).run();
}

export async function onRequestPost({ request, env }) {
  if (!env || !env.DB) {
    return jsonResp({ ok: false, code: 'DB_NOT_BOUND', msg: 'Cloudflare Pages 尚未绑定名为 DB 的 D1 数据库' }, 503);
  }
  let body;
  try {
    body = await request.json();
  } catch (_) {
    return jsonResp({ ok: false, code: 'BAD_JSON', msg: '请求体格式错误' }, 400);
  }

  const action = String(body.action || '').trim();
  const displayName = String(body.username || '').trim();
  const userKey = displayName.toLowerCase();
  const pwdHash = String(body.pwd_hash || '').trim();
  const revision = Number(body.client_ts || 0);
  const payloadObj = body.payload && typeof body.payload === 'object' ? body.payload : null;
  const payloadStr = payloadObj ? JSON.stringify(payloadObj) : null;
  const now = Date.now();

  if (/[<>&"']/.test(userKey) || userKey in Object.prototype || userKey.length < 2 || userKey.length > 32 || pwdHash.length < 16) {
    return jsonResp({ ok: false, code: 'INVALID_INPUT', msg: 'ID 或密令格式不合法' }, 400);
  }
  // Guard against oversized payloads (> 4 MiB)
  if (payloadStr && new TextEncoder().encode(payloadStr).byteLength > 4 * 1024 * 1024) {
    return jsonResp({ ok: false, code: 'PAYLOAD_TOO_LARGE', msg: '存档体积超限' }, 413);
  }

  try {
    const db = env.DB;
    await ensureTable(db);

    const row = await db
      .prepare('SELECT username_key, display_name, pwd_hash, payload, updated_at FROM wss_accounts WHERE username_key = ?')
      .bind(userKey)
      .first();

    const conflict = () => jsonResp({ok:false,code:'CONFLICT',msg:'云端版本已更新，请先比较存档'});
    if (!row) {
      if (action !== 'register' && action !== 'push') {
        return jsonResp({ok:false,code:'NOT_FOUND',msg:'云端暂无此账号，请先上传或注册'});
      }
      if (!payloadObj?.profile) return jsonResp({ok:false,code:'EMPTY_SAVE',msg:'存档不能为空'});
      if (action === 'push' && revision !== 0) return conflict();
      const created = await db.prepare(
        'INSERT OR IGNORE INTO wss_accounts (username_key,display_name,pwd_hash,payload,updated_at) VALUES (?,?,?,?,?)'
      ).bind(userKey,displayName,pwdHash,payloadStr,now).run();
      if (created.meta.changes !== 1) return conflict();
      return jsonResp({ok:true,cas:true,mode:'created',updated_at:now,payload:payloadObj,display_name:displayName});
    }
    if (row.pwd_hash !== pwdHash) {
      return jsonResp({ok:false,code:'WRONG_PASSWORD',msg:'云端密码不匹配，未覆盖任何存档'});
    }
    // Registration of an existing account must never overwrite its progress.
    if (['register','pull','login'].includes(action)) {
      return jsonResp({ok:true,cas:true,mode:'pulled',updated_at:Number(row.updated_at),
        payload:JSON.parse(row.payload),display_name:row.display_name});
    }
    if (action === 'push') {
      if (!payloadObj?.profile) return jsonResp({ok:false,code:'EMPTY_SAVE',msg:'存档不能为空'});
      if (revision !== Number(row.updated_at)) return conflict();
      const next = Math.max(now,revision+1);
      const update = await db.prepare(
        'UPDATE wss_accounts SET payload=?, updated_at=? WHERE username_key=? AND updated_at=? AND pwd_hash=?'
      ).bind(payloadStr,next,userKey,revision,pwdHash).run();
      if (update.meta.changes !== 1) return conflict();
      return jsonResp({ok:true,cas:true,mode:'pushed',updated_at:next});
    }

    return jsonResp({ ok: false, code: 'UNKNOWN_ACTION', msg: '未知操作类型' }, 400);
  } catch (err) {
    return jsonResp({ ok: false, code: 'DB_ERROR', msg: '云端读写失败，请稍后重试' }, 500);
  }
}
