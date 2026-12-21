// Cloudflare Pages Function: /api/auth-sync
// Binding required in Cloudflare Pages Settings -> Functions -> D1 database bindings:
//   Variable name: DB  ->  D1 database: wanshisha-db

const CORS_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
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
  return jsonResp({ ok: hasDb, service: 'wanshisha-cf-d1', dbBound: hasDb });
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
  const clientTs = Number(body.client_ts || Date.now());
  const payloadObj = body.payload && typeof body.payload === 'object' ? body.payload : null;
  const payloadStr = payloadObj ? JSON.stringify(payloadObj) : null;
  const now = Date.now();

  if (userKey.length < 2 || userKey.length > 32 || pwdHash.length < 16) {
    return jsonResp({ ok: false, code: 'INVALID_INPUT', msg: 'ID 或密令格式不合法' }, 400);
  }
  // Guard against oversized payloads (> 4 MiB)
  if (payloadStr && payloadStr.length > 4 * 1024 * 1024) {
    return jsonResp({ ok: false, code: 'PAYLOAD_TOO_LARGE', msg: '存档体积超限' }, 413);
  }

  try {
    const db = env.DB;
    await ensureTable(db);

    const row = await db
      .prepare('SELECT username_key, display_name, pwd_hash, payload, updated_at FROM wss_accounts WHERE username_key = ?')
      .bind(userKey)
      .first();

    if (action === 'register') {
      if (row) {
        if (row.pwd_hash !== pwdHash) {
          return jsonResp({ ok: false, code: 'WRONG_PASSWORD', msg: '该 ID 已存在且密令不匹配，请核对密码或更换 ID' });
        }
        if (payloadStr && clientTs > Number(row.updated_at || 0)) {
          await db
            .prepare('UPDATE wss_accounts SET display_name = ?, payload = ?, updated_at = ? WHERE username_key = ?')
            .bind(displayName, payloadStr, clientTs, userKey)
            .run();
          return jsonResp({ ok: true, mode: 'pushed', updated_at: clientTs, payload: payloadObj, display_name: displayName });
        }
        let parsed = {};
        try { parsed = JSON.parse(row.payload || '{}'); } catch (_) {}
        return jsonResp({ ok: true, mode: 'pulled', updated_at: Number(row.updated_at || 0), payload: parsed, display_name: row.display_name });
      } else {
        const ts = Math.max(clientTs, now);
        await db
          .prepare('INSERT INTO wss_accounts (username_key, display_name, pwd_hash, payload, updated_at) VALUES (?, ?, ?, ?, ?)')
          .bind(userKey, displayName, pwdHash, payloadStr || '{}', ts)
          .run();
        return jsonResp({ ok: true, mode: 'created', updated_at: ts, payload: payloadObj || {}, display_name: displayName });
      }
    }

    if (action === 'login') {
      if (!row) {
        return jsonResp({ ok: false, code: 'NOT_FOUND', msg: '云端未找到该 ID，请先切换至「注册 / 绑定账号」' });
      }
      if (row.pwd_hash !== pwdHash) {
        return jsonResp({ ok: false, code: 'WRONG_PASSWORD', msg: '密令有误，与云端账号不匹配' });
      }
      let parsed = {};
      try { parsed = JSON.parse(row.payload || '{}'); } catch (_) {}
      return jsonResp({ ok: true, mode: 'pulled', updated_at: Number(row.updated_at || 0), payload: parsed, display_name: row.display_name });
    }

    if (action === 'push') {
      const ts = Math.max(clientTs, now);
      if (!row) {
        await db
          .prepare('INSERT INTO wss_accounts (username_key, display_name, pwd_hash, payload, updated_at) VALUES (?, ?, ?, ?, ?)')
          .bind(userKey, displayName, pwdHash, payloadStr || '{}', ts)
          .run();
        return jsonResp({ ok: true, mode: 'created', updated_at: ts });
      }
      if (row.pwd_hash !== pwdHash) {
        return jsonResp({ ok: false, code: 'WRONG_PASSWORD', msg: '密令校验失败，拒绝覆盖云端存档' });
      }
      await db
        .prepare('UPDATE wss_accounts SET payload = ?, updated_at = ? WHERE username_key = ?')
        .bind(payloadStr || row.payload, ts, userKey)
        .run();
      return jsonResp({ ok: true, mode: 'pushed', updated_at: ts });
    }

    if (action === 'pull') {
      if (!row || row.pwd_hash !== pwdHash) {
        return jsonResp({ ok: false, code: 'AUTH_FAILED', msg: '云端校验失败或无存档' });
      }
      let parsed = {};
      try { parsed = JSON.parse(row.payload || '{}'); } catch (_) {}
      return jsonResp({ ok: true, mode: 'pulled', updated_at: Number(row.updated_at || 0), payload: parsed, display_name: row.display_name });
    }

    return jsonResp({ ok: false, code: 'UNKNOWN_ACTION', msg: '未知操作类型' }, 400);
  } catch (err) {
    return jsonResp({ ok: false, code: 'DB_ERROR', msg: '数据库读写异常：' + String(err && err.message || err) }, 500);
  }
}
