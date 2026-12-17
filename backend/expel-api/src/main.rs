// expel-api: tiny Rust backend for the dashboard (~/bore-dashboard, PORT :8000).
// The bot pushes commands/guilds/info/status here; the dashboard reads them back.
// User/guild lookups proxy the Discord API with the bot token (from ../.env or env).
//
// Status routes added for the website's /status dashboard:
//   GET /api/status
//   GET /api/status/shards
//   GET /api/status/shard/:guild_id
// They only read the snapshot pushed to /internal/status and expose public
// aggregate metrics (no tokens, no guild names).

mod status;

use std::collections::HashMap;
use std::sync::Arc;
use std::time::{Duration, SystemTime, UNIX_EPOCH};

use axum::{
    extract::{Path, Query, State},
    http::{HeaderMap, StatusCode},
    routing::{get, post},
    Json, Router,
};
use serde_json::{json, Map, Value};
use tokio::sync::Mutex;

#[derive(Default)]
struct Inner {
    commands: Vec<Value>,
    guilds: Vec<Value>,
    info: Option<Value>,
    status: Option<Value>,
    status_at: u64,
    shard_count: usize,
    tickets: HashMap<String, Value>,
}

struct AppState {
    inner: Mutex<Inner>,
    discord_token: String,
    bot_api_key: String,
    client: reqwest::Client,
}

fn now_epoch() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

/// Fill DISCORD_TOKEN / BOT_API_KEY from ../.env when not already in the environment.
fn load_env_file() {
    if std::env::var("DISCORD_TOKEN").is_ok() && std::env::var("BOT_API_KEY").is_ok() {
        return;
    }
    if let Ok(text) = std::fs::read_to_string("../.env") {
        for line in text.lines() {
            if let Some((k, v)) = line.split_once('=') {
                let (k, v) = (k.trim(), v.trim());
                if !k.is_empty() && std::env::var(k).is_err() {
                    // SAFETY: single-threaded startup, before the runtime spawns workers.
                    unsafe { std::env::set_var(k, v) };
                }
            }
        }
    }
}

fn persist(inner: &Inner) {
    let data = json!({
        "commands": inner.commands,
        "guilds": inner.guilds,
        "info": inner.info,
        "status": inner.status,
        "status_at": inner.status_at,
        "shard_count": inner.shard_count,
        "tickets": inner.tickets,
    });
    let _ = std::fs::write("state.json", data.to_string());
}

fn load_persisted() -> Inner {
    let mut inner = Inner::default();
    if let Ok(text) = std::fs::read_to_string("state.json") {
        if let Ok(v) = serde_json::from_str::<Value>(&text) {
            inner.commands = v["commands"].as_array().cloned().unwrap_or_default();
            inner.guilds = v["guilds"].as_array().cloned().unwrap_or_default();
            inner.info = v.get("info").cloned().filter(|x| !x.is_null());
            inner.status = v.get("status").cloned().filter(|x| !x.is_null());
            inner.status_at = v["status_at"].as_u64().unwrap_or(0);
            inner.shard_count = v["shard_count"].as_u64().unwrap_or(0) as usize;
            if let Some(obj) = v["tickets"].as_object() {
                inner.tickets = obj.iter().map(|(k, val)| (k.clone(), val.clone())).collect();
            }
        }
    }
    inner
}

fn authed(headers: &HeaderMap, key: &str) -> bool {
    if key.is_empty() {
        return true;
    }
    headers
        .get("authorization")
        .and_then(|v| v.to_str().ok())
        .map(|v| v == format!("Bearer {key}"))
        .unwrap_or(false)
}

type ApiResult = (StatusCode, Json<Value>);

async fn ingest_commands(
    State(s): State<Arc<AppState>>,
    headers: HeaderMap,
    Json(body): Json<Value>,
) -> ApiResult {
    if !authed(&headers, &s.bot_api_key) {
        return (StatusCode::UNAUTHORIZED, Json(json!({"error": "unauthorized"})));
    }
    let mut inner = s.inner.lock().await;
    inner.commands = body["commands"].as_array().cloned().unwrap_or_default();
    persist(&inner);
    (StatusCode::OK, Json(json!({"ok": true, "count": inner.commands.len()})))
}

async fn ingest_guilds(
    State(s): State<Arc<AppState>>,
    headers: HeaderMap,
    Json(body): Json<Value>,
) -> ApiResult {
    if !authed(&headers, &s.bot_api_key) {
        return (StatusCode::UNAUTHORIZED, Json(json!({"error": "unauthorized"})));
    }
    let mut inner = s.inner.lock().await;
    inner.guilds = body["guilds"].as_array().cloned().unwrap_or_default();
    persist(&inner);
    (StatusCode::OK, Json(json!({"ok": true, "count": inner.guilds.len()})))
}

async fn ingest_info(
    State(s): State<Arc<AppState>>,
    headers: HeaderMap,
    Json(body): Json<Value>,
) -> ApiResult {
    if !authed(&headers, &s.bot_api_key) {
        return (StatusCode::UNAUTHORIZED, Json(json!({"error": "unauthorized"})));
    }
    let mut inner = s.inner.lock().await;
    inner.info = Some(body);
    persist(&inner);
    (StatusCode::OK, Json(json!({"ok": true})))
}

async fn ingest_status(
    State(s): State<Arc<AppState>>,
    headers: HeaderMap,
    Json(body): Json<Value>,
) -> ApiResult {
    if !authed(&headers, &s.bot_api_key) {
        return (StatusCode::UNAUTHORIZED, Json(json!({"error": "unauthorized"})));
    }
    let mut inner = s.inner.lock().await;
    if let Some(n) = body["shards"].as_array().map(|a| a.len()) {
        if n > 0 {
            inner.shard_count = n;
        }
    }
    inner.status = Some(body);
    inner.status_at = now_epoch();
    persist(&inner);
    (StatusCode::OK, Json(json!({"ok": true})))
}

/// GET /commands — flat bot payload regrouped by category for the dashboard parser.
async fn get_commands(State(s): State<Arc<AppState>>) -> Json<Value> {
    let inner = s.inner.lock().await;
    let mut order: Vec<String> = Vec::new();
    let mut groups: HashMap<String, Vec<Value>> = HashMap::new();
    for cmd in &inner.commands {
        let category = cmd["category"].as_str().unwrap_or("Uncategorized").to_string();
        let mut obj = cmd.as_object().cloned().unwrap_or_default();
        // Dashboard Command defaults (lib/commands parseCommands).
        let fallback_name = obj.get("qualified_name").cloned().unwrap_or_else(|| json!(""));
        obj.entry("name".to_string()).or_insert(fallback_name);
        obj.entry("aliases".to_string()).or_insert_with(|| json!([]));
        obj.entry("signature".to_string()).or_insert_with(|| json!(""));
        obj.entry("permissions".to_string()).or_insert_with(|| json!([]));
        obj.entry("example".to_string()).or_insert_with(|| json!(""));
        obj.entry("description".to_string()).or_insert_with(|| json!(""));
        if !groups.contains_key(&category) {
            order.push(category.clone());
        }
        groups.entry(category).or_default().push(Value::Object(obj));
    }
    let grouped: Vec<Value> = order
        .iter()
        .map(|c| json!({"category": c, "commands": groups.get(c).cloned().unwrap_or_default()}))
        .collect();
    Json(json!({"commands": grouped}))
}

async fn get_guilds(State(s): State<Arc<AppState>>) -> Json<Value> {
    let inner = s.inner.lock().await;
    Json(json!({"guilds": inner.guilds}))
}

// ---------------------------------------------------------------------------
// Public status API (read-only snapshot pushed by the bot)
// ---------------------------------------------------------------------------

async fn snapshot(s: &AppState) -> (Option<Value>, u64, usize) {
    let inner = s.inner.lock().await;
    (inner.status.clone(), inner.status_at, inner.shard_count)
}

/// GET /api/status
async fn get_status(State(s): State<Arc<AppState>>) -> Json<Value> {
    let (status, at, count) = snapshot(&s).await;
    Json(status::status_payload(
        status.as_ref(),
        at,
        count,
        status::now_epoch_secs(),
    ))
}

/// GET /api/status/shards
async fn get_status_shards(State(s): State<Arc<AppState>>) -> Json<Value> {
    let (status, at, count) = snapshot(&s).await;
    Json(status::shards_payload(
        status.as_ref(),
        at,
        count,
        status::now_epoch_secs(),
    ))
}

/// GET /api/status/shard/:guild_id — real shard assignment for a guild.
async fn get_guild_shard(
    State(s): State<Arc<AppState>>,
    Path(guild_id): Path<String>,
) -> ApiResult {
    let valid = (15..=22).contains(&guild_id.len())
        && guild_id.chars().all(|c| c.is_ascii_digit())
        && guild_id.parse::<u64>().is_ok();
    if !valid {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({"error": "invalid_guild_id", "message": "Enter a valid Discord server ID."})),
        );
    }

    let (status, at, count, guilds) = {
        let inner = s.inner.lock().await;
        (
            inner.status.clone(),
            inner.status_at,
            inner.shard_count,
            inner.guilds.clone(),
        )
    };

    let payload = status::shard_lookup(
        status.as_ref(),
        at,
        count,
        status::now_epoch_secs(),
        guild_id.parse().unwrap_or(0),
    );

    if payload.get("error").is_some() {
        return (StatusCode::SERVICE_UNAVAILABLE, Json(payload));
    }

    if !status::guild_is_known(&guilds, &guild_id) {
        return (
            StatusCode::NOT_FOUND,
            Json(json!({
                "error": "not_found",
                "message": "Expel is not in that server.",
            })),
        );
    }

    (StatusCode::OK, Json(payload))
}

fn cpu_times() -> (u64, u64) {
    if let Ok(text) = std::fs::read_to_string("/proc/stat") {
        if let Some(line) = text.lines().next() {
            let f: Vec<u64> = line
                .split_whitespace()
                .skip(1)
                .filter_map(|x| x.parse().ok())
                .collect();
            if f.len() >= 5 {
                let total: u64 = f.iter().sum();
                return (total, f[3] + f[4]); // idle + iowait
            }
        }
    }
    (0, 0)
}

fn cpu_percent() -> f64 {
    let (t1, i1) = cpu_times();
    std::thread::sleep(Duration::from_millis(100));
    let (t2, i2) = cpu_times();
    let (dt, di) = (t2.saturating_sub(t1), i2.saturating_sub(i1));
    if dt == 0 {
        return 0.0;
    }
    (1.0 - di as f64 / dt as f64) * 100.0
}

fn mem_stats() -> (u64, u64, u64, f64) {
    let mut total = 0u64;
    let mut avail = 0u64;
    if let Ok(text) = std::fs::read_to_string("/proc/meminfo") {
        for line in text.lines() {
            let mut it = line.split_whitespace();
            match it.next() {
                Some("MemTotal:") => total = it.next().and_then(|v| v.parse().ok()).unwrap_or(0),
                Some("MemAvailable:") => {
                    avail = it.next().and_then(|v| v.parse().ok()).unwrap_or(0)
                }
                _ => {}
            }
        }
    }
    let used = total.saturating_sub(avail);
    let pct = if total > 0 { used as f64 * 100.0 / total as f64 } else { 0.0 };
    (total * 1024, used * 1024, avail * 1024, pct)
}

fn net_stats() -> (u64, u64) {
    let (mut rx, mut tx) = (0u64, 0u64);
    if let Ok(text) = std::fs::read_to_string("/proc/net/dev") {
        for line in text.lines().skip(2) {
            let f: Vec<&str> = line.split_whitespace().collect();
            if f.len() >= 10 && !f[0].starts_with("lo") {
                rx += f[1].parse().unwrap_or(0);
                tx += f[9].parse().unwrap_or(0);
            }
        }
    }
    (rx, tx)
}

/// GET /health — dashboard HealthData shape (lib/status/index.ts).
async fn health(State(s): State<Arc<AppState>>) -> Json<Value> {
    let (status, status_at, info, shard_count) = {
        let inner = s.inner.lock().await;
        (
            inner.status.clone(),
            inner.status_at,
            inner.info.clone(),
            inner.shard_count,
        )
    };
    let alive = status.is_some() && now_epoch().saturating_sub(status_at) <= 90;

    let (users, guilds, latency, uptime, shards) = match &status {
        Some(st) => (
            st["users"].as_u64().unwrap_or(0),
            st["guilds"].as_u64().unwrap_or(0),
            st["latency"].as_f64().unwrap_or(0.0),
            st["uptime"].as_u64().unwrap_or(0),
            st["shards"].as_array().cloned().unwrap_or_default(),
        ),
        None => (
            info.as_ref().and_then(|i| i["users"].as_u64()).unwrap_or(0),
            info.as_ref().and_then(|i| i["guilds"].as_u64()).unwrap_or(0),
            0.0,
            0u64,
            Vec::new(),
        ),
    };

    let clusters = if status.is_some() {
        let n = if shard_count > 0 { shard_count } else { shards.len() };
        json!({
            "0": {
                "id": "0",
                "config": {"shard": {"start": 0, "end": n.saturating_sub(1)}},
                "status": if alive { "ready" } else { "offline" },
                "last_heartbeat": status_at,
                "uptime": uptime,
                "alive": alive,
                "users": users,
                "guilds": guilds,
                "average_latency": latency,
                "shards": shards,
            }
        })
    } else {
        json!({})
    };

    let cpu_pct = tokio::task::spawn_blocking(cpu_percent).await.unwrap_or(0.0);
    let (mem_total, mem_used, mem_avail, mem_pct) = mem_stats();
    let (rx, tx) = net_stats();
    let cpu_count = std::thread::available_parallelism().map(|n| n.get()).unwrap_or(1);

    Json(json!({
        "users": users,
        "guilds": guilds,
        "system": {
            "cpu": {"percent": cpu_pct, "count": cpu_count},
            "memory": {"percent": mem_pct, "total": mem_total, "used": mem_used, "available": mem_avail},
            "network": {"rx_bytes": rx, "tx_bytes": tx},
            "latency": latency,
        },
        "clusters": clusters,
    }))
}

async fn discord_get(s: &AppState, path: &str) -> Option<Value> {
    if s.discord_token.is_empty() {
        return None;
    }
    let res = s
        .client
        .get(format!("https://discord.com/api/v10/{path}"))
        .header("Authorization", format!("Bot {}", s.discord_token))
        .send()
        .await
        .ok()?;
    if !res.status().is_success() {
        return None;
    }
    res.json().await.ok()
}

fn user_lookup(u: &Value) -> Value {
    let id = u["id"].as_str().unwrap_or("").to_string();
    let username = u["username"].as_str().unwrap_or("").to_string();
    let display = u["global_name"]
        .as_str()
        .filter(|x| !x.is_empty())
        .unwrap_or(&username)
        .to_string();
    json!({
        "user_id": id,
        "username": username,
        "display_name": display,
        "avatar": u.get("avatar").cloned().unwrap_or(Value::Null),
    })
}

async fn find_one_user(s: &AppState, id: &str) -> Option<Value> {
    let u = discord_get(s, &format!("users/{id}")).await?;
    Some(user_lookup(&u))
}

/// POST /user/find {user_id} and POST /users/find {user_ids}
async fn user_find(State(s): State<Arc<AppState>>, Json(body): Json<Value>) -> ApiResult {
    let id = body["user_id"].as_str().unwrap_or("");
    match find_one_user(&s, id).await {
        Some(u) => (StatusCode::OK, Json(u)),
        None => (StatusCode::NOT_FOUND, Json(json!({"error": "not found"}))),
    }
}

async fn users_find(State(s): State<Arc<AppState>>, Json(body): Json<Value>) -> Json<Value> {
    let mut out = Vec::new();
    if let Some(ids) = body["user_ids"].as_array() {
        for id in ids {
            if let Some(id) = id.as_str() {
                if let Some(u) = find_one_user(&s, id).await {
                    out.push(u);
                }
            }
        }
    }
    Json(Value::Array(out))
}

/// GET /guild/find?idx=<guild_id>
async fn guild_find(
    State(s): State<Arc<AppState>>,
    Query(q): Query<HashMap<String, String>>,
) -> ApiResult {
    let idx = q.get("idx").cloned().unwrap_or_default();
    if idx.is_empty() || !idx.chars().all(|c| c.is_ascii_digit()) {
        return (StatusCode::BAD_REQUEST, Json(json!({"error": "bad idx"})));
    }
    let g = match discord_get(&s, &format!("guilds/{idx}?with_counts=true")).await {
        Some(g) => g,
        None => return (StatusCode::NOT_FOUND, Json(json!({"error": "not found"}))),
    };
    let icon_url = g["icon"].as_str().map(|hash| {
        let ext = if hash.starts_with("a_") { "gif" } else { "png" };
        format!("https://cdn.discordapp.com/icons/{idx}/{hash}.{ext}?size=128")
    });
    let shard_count = s.inner.lock().await.shard_count;
    let shard_id = if shard_count > 0 {
        idx.parse::<u64>().ok().map(|id| (id >> 22) % shard_count as u64)
    } else {
        None
    };
    let mut resp = Map::new();
    resp.insert("name".into(), g["name"].clone());
    resp.insert("guild_id".into(), json!(idx));
    resp.insert("member_count".into(), json!(g["approximate_member_count"].as_u64().unwrap_or(0)));
    resp.insert("icon_url".into(), icon_url.map(Value::String).unwrap_or(Value::Null));
    resp.insert("cluster_instance".into(), json!("0"));
    if let Some(sid) = shard_id {
        resp.insert("shard_id".into(), json!(sid));
    }
    (StatusCode::OK, Json(Value::Object(resp)))
}

/// POST /internal/tickets {id, data} — bot pushes a closed ticket's transcript JSON.
async fn ingest_ticket(
    State(s): State<Arc<AppState>>,
    headers: HeaderMap,
    Json(body): Json<Value>,
) -> ApiResult {
    if !authed(&headers, &s.bot_api_key) {
        return (StatusCode::UNAUTHORIZED, Json(json!({"error": "unauthorized"})));
    }
    let id = body["id"].as_str().unwrap_or("").to_string();
    if id.is_empty() || body.get("data").is_none() {
        return (StatusCode::BAD_REQUEST, Json(json!({"error": "missing id/data"})));
    }
    let mut inner = s.inner.lock().await;
    inner.tickets.insert(id, body["data"].clone());
    persist(&inner);
    (StatusCode::OK, Json(json!({"ok": true})))
}

/// POST /api/tickets/fetch {id, bot} — dashboard transcript fetch (bot field ignored).
async fn fetch_ticket(State(s): State<Arc<AppState>>, Json(body): Json<Value>) -> ApiResult {
    let id = body["id"].as_str().unwrap_or("");
    let inner = s.inner.lock().await;
    match inner.tickets.get(id) {
        Some(data) => (StatusCode::OK, Json(data.clone())),
        None => (StatusCode::NOT_FOUND, Json(json!({"error": "not found"}))),
    }
}

/// GET /api/avatars/{user_id} — one record with the user's current avatar
/// (no history is tracked yet); default-avatar users get their embed avatar.
async fn get_avatars(
    State(s): State<Arc<AppState>>,
    Path(user_id): Path<String>,
) -> ApiResult {
    let u = match discord_get(&s, &format!("users/{user_id}")).await {
        Some(u) => u,
        None => return (StatusCode::NOT_FOUND, Json(json!({"error": "No avatars found"}))),
    };
    let snowflake_ts_ms = user_id
        .parse::<u64>()
        .map(|id| (id >> 22) + 1_420_070_400_000)
        .unwrap_or(0);
    let url = match u.get("avatar").and_then(|a| a.as_str()) {
        Some(hash) => {
            let ext = if hash.starts_with("a_") { "gif" } else { "webp" };
            format!("https://cdn.discordapp.com/avatars/{user_id}/{hash}.{ext}?size=512")
        }
        None => {
            // Same default-avatar index the dashboard computes (lib/avatars).
            let mut h: i32 = 0;
            for b in user_id.bytes() {
                h = h.wrapping_shl(5).wrapping_sub(h).wrapping_add(b as i32);
            }
            format!(
                "https://cdn.discordapp.com/embed/avatars/{}.png",
                h.unsigned_abs() % 6
            )
        }
    };
    let record = json!({
        "id": snowflake_ts_ms,
        "url": url,
        "created_at": snowflake_ts_ms / 1000,
    });
    (StatusCode::OK, Json(json!({"avatars": [record]})))
}

#[tokio::main]
async fn main() {
    load_env_file();
    let port: u16 = std::env::var("PORT").ok().and_then(|v| v.parse().ok()).unwrap_or(8000);
    let state = Arc::new(AppState {
        inner: Mutex::new(load_persisted()),
        discord_token: std::env::var("DISCORD_TOKEN").unwrap_or_default(),
        bot_api_key: std::env::var("BOT_API_KEY").unwrap_or_default(),
        client: reqwest::Client::builder()
            .user_agent("expel-api/0.1")
            .build()
            .expect("http client"),
    });

    let app = Router::new()
        .route("/", get(|| async { Json(json!({"ok": true, "service": "expel-api"})) }))
        .route("/health", get(health))
        .route("/commands", get(get_commands))
        .route("/guilds", get(get_guilds))
        .route("/api/status", get(get_status))
        .route("/api/status/shards", get(get_status_shards))
        .route("/api/status/shard/:guild_id", get(get_guild_shard))
        .route("/user/find", post(user_find))
        .route("/users/find", post(users_find))
        .route("/guild/find", get(guild_find))
        .route("/api/commands/commands", post(ingest_commands))
        .route("/api/guilds/guilds", post(ingest_guilds))
        .route("/api/info/info", post(ingest_info))
        .route("/internal/status", post(ingest_status))
        .route("/internal/tickets", post(ingest_ticket))
        .route("/api/tickets/fetch", post(fetch_ticket))
        .route("/api/avatars/:id", get(get_avatars))
        .with_state(state);

    let addr = std::net::SocketAddr::from(([127, 0, 0, 1], port));
    println!("expel-api listening on 127.0.0.1:{port}");
    axum::Server::bind(&addr)
        .serve(app.into_make_service())
        .await
        .expect("serve");
}
