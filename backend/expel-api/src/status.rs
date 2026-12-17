//! Public status endpoints for the Expel website.
//!
//! Everything here is derived from the snapshot the bot pushes to
//! `POST /internal/status`. Nothing is invented: a metric the bot did not
//! report is serialised as `null` and the website renders `N/A`.

use serde_json::{json, Value};

const STALE_AFTER_SECS: u64 = 90;

#[derive(Clone, Debug)]
pub struct ShardInfo {
    pub id: u64,
    pub online: Option<bool>,
    pub state: String,
    pub latency: Option<f64>,
    pub guilds: Option<u64>,
    pub members: Option<u64>,
}

impl ShardInfo {
    fn to_json(&self) -> Value {
        json!({
            "shard_id": self.id,
            "online": self.online,
            "status": self.state,
            "latency": self.latency.map(|v| v.round()),
            "guilds": self.guilds,
            "members": self.members,
        })
    }
}

fn number(value: &Value) -> Option<f64> {
    match value {
        Value::Number(n) => n.as_f64(),
        Value::String(s) => s.trim().parse::<f64>().ok(),
        _ => None,
    }
}

fn integer(value: &Value) -> Option<u64> {
    number(value).filter(|v| *v >= 0.0).map(|v| v.round() as u64)
}

fn boolean(value: &Value) -> Option<bool> {
    match value {
        Value::Bool(b) => Some(*b),
        Value::Number(n) => n.as_u64().map(|v| v > 0),
        Value::String(s) => match s.trim().to_ascii_lowercase().as_str() {
            "true" | "online" | "ready" | "connected" | "operational" | "ok" => Some(true),
            "false" | "offline" | "disconnected" | "dead" => Some(false),
            _ => None,
        },
        _ => None,
    }
}

fn first<'a>(obj: &'a Value, keys: &[&str]) -> Option<&'a Value> {
    keys.iter().find_map(|key| obj.get(*key)).filter(|v| !v.is_null())
}

fn normalise_state(raw: Option<&str>, online: Option<bool>) -> String {
    let raw = raw.unwrap_or("").trim().to_ascii_lowercase();
    let state = match raw.as_str() {
        "operational" | "online" | "ready" | "connected" | "healthy" | "up" => "operational",
        "degraded" | "reconnecting" | "resuming" | "idle" | "warning" | "yellow" => "degraded",
        "offline" | "disconnected" | "dead" | "unhealthy" | "down" | "red" => "offline",
        _ => "",
    };
    if !state.is_empty() {
        return state.to_string();
    }
    match online {
        Some(true) => "operational".to_string(),
        Some(false) => "offline".to_string(),
        None => "unknown".to_string(),
    }
}

fn parse_shard(raw: &Value, index: u64) -> ShardInfo {
    let online = first(raw, &["online", "alive", "connected"]).and_then(boolean);
    let state_raw = first(raw, &["status", "state"]).and_then(|v| v.as_str());
    let state = normalise_state(state_raw, online);
    let online = Some(matches!(state.as_str(), "operational" | "degraded"));

    ShardInfo {
        id: first(raw, &["shard_id", "shard", "id", "index"])
            .and_then(integer)
            .unwrap_or(index),
        online,
        state,
        latency: first(
            raw,
            &[
                "latency",
                "ping",
                "ws_latency",
                "heartbeat_latency",
                "gateway_latency",
            ],
        )
        .and_then(number),
        guilds: first(
            raw,
            &["guilds", "guild_count", "servers", "server_count"],
        )
        .and_then(integer),
        members: first(
            raw,
            &["members", "member_count", "users", "user_count"],
        )
        .and_then(integer),
    }
}

/// Flattens `status.shards` (or `status.clusters[*].shards`) into shard rows.
/// Missing per-shard rows become `unknown` placeholders up to the configured
/// shard count; their metrics stay `null`.
pub fn collect_shards(status: Option<&Value>, shard_count: usize) -> Vec<ShardInfo> {
    let mut rows: Vec<ShardInfo> = Vec::new();

    if let Some(st) = status {
        if let Some(list) = st["shards"].as_array() {
            for (index, raw) in list.iter().enumerate() {
                rows.push(parse_shard(raw, index as u64));
            }
        } else if let Some(clusters) = st["clusters"].as_object() {
            let mut cluster_ids: Vec<&String> = clusters.keys().collect();
            cluster_ids.sort();
            for key in cluster_ids {
                let cluster = &clusters[key];
                if let Some(list) = cluster["shards"].as_array() {
                    for raw in list {
                        rows.push(parse_shard(raw, rows.len() as u64));
                    }
                } else if let Some(range_end) = cluster
                    .get("config")
                    .and_then(|c| c.get("shard"))
                    .and_then(|s| s.get("end"))
                    .and_then(integer)
                {
                    let start = cluster
                        .get("config")
                        .and_then(|c| c.get("shard"))
                        .and_then(|s| s.get("start"))
                        .and_then(integer)
                        .unwrap_or(0);
                    for id in start..=range_end {
                        rows.push(parse_shard(
                            &json!({
                                "shard_id": id,
                                "status": cluster["status"],
                                "latency": cluster["average_latency"],
                            }),
                            id,
                        ));
                    }
                }
            }
        }
    }

    rows.sort_by_key(|s| s.id);
    rows.dedup_by_key(|s| s.id);

    let total = shard_count.max(rows.len());
    for id in 0..total as u64 {
        if !rows.iter().any(|s| s.id == id) {
            rows.push(ShardInfo {
                id,
                online: None,
                state: "unknown".to_string(),
                latency: None,
                guilds: None,
                members: None,
            });
        }
    }
    rows.sort_by_key(|s| s.id);
    rows
}

fn sum<T: Into<f64>>(values: impl Iterator<Item = T>) -> f64 {
    values.into_iter().map(Into::into).sum()
}

/// GET /api/status payload.
pub fn status_payload(
    status: Option<&Value>,
    status_at: u64,
    shard_count: usize,
    now: u64,
) -> Value {
    let shards = collect_shards(status, shard_count);
    let total = shards.len();
    let stale = status_at == 0 || now.saturating_sub(status_at) > STALE_AFTER_SECS;

    let online_count = if stale {
        0
    } else {
        shards
            .iter()
            .filter(|s| matches!(s.state.as_str(), "operational" | "degraded"))
            .count()
    };

    let mut latencies: Vec<f64> = Vec::new();
    let mut member_total = 0u64;
    let mut members_known = false;
    for shard in &shards {
        if !stale {
            if let Some(latency) = shard.latency {
                if latency >= 0.0 {
                    latencies.push(latency);
                }
            }
        }
        if let Some(members) = shard.members {
            member_total += members;
            members_known = true;
        }
    }

    let average = if latencies.is_empty() {
        None
    } else {
        Some((sum(latencies.iter().copied()) / latencies.len() as f64).round())
    };
    let fastest = latencies.iter().copied().reduce(f64::min).map(f64::round);
    let slowest = latencies.iter().copied().reduce(f64::max).map(f64::round);

    let members = if members_known {
        Some(member_total)
    } else {
        status
            .and_then(|st| first(st, &["members", "member_count", "users", "user_count"]))
            .and_then(integer)
    };

    let guilds = status
        .and_then(|st| first(st, &["guilds", "guild_count", "servers", "server_count"]))
        .and_then(integer)
        .or_else(|| {
            let values: Vec<u64> = shards.iter().filter_map(|s| s.guilds).collect();
            if values.is_empty() {
                None
            } else {
                Some(values.into_iter().sum())
            }
        });

    let uptime = status
        .and_then(|st| first(st, &["uptime", "uptime_secs"]))
        .and_then(integer);
    let last_restart = status
        .and_then(|st| {
            first(
                st,
                &["started_at", "last_restart", "start_time", "boot_time"],
            )
            .and_then(integer)
        })
        .or_else(|| uptime.map(|up| status_at.saturating_sub(up)));

    let degraded = shards
        .iter()
        .filter(|s| matches!(s.state.as_str(), "degraded" | "unknown" | "offline"))
        .count();

    let overall = if status.is_none() || total == 0 {
        "initializing"
    } else if stale || online_count == 0 {
        "outage"
    } else if degraded > 0 || online_count < total {
        "degraded"
    } else {
        "operational"
    };

    json!({
        "status": overall,
        "total_shards": total,
        "online_shards": online_count,
        "guilds": guilds,
        "members": members,
        "average_latency": average,
        "fastest_latency": fastest,
        "slowest_latency": slowest,
        "last_restart": last_restart,
        "updated_at": if status_at == 0 { Value::Null } else { json!(status_at) },
        "alive": status.is_some() && !stale,
        "stale": stale,
    })
}

/// GET /api/status/shards payload.
pub fn shards_payload(
    status: Option<&Value>,
    status_at: u64,
    shard_count: usize,
    now: u64,
) -> Value {
    let stale = status_at == 0 || now.saturating_sub(status_at) > STALE_AFTER_SECS;
    let rows: Vec<Value> = collect_shards(status, shard_count)
        .into_iter()
        .map(|mut shard| {
            if stale && shard.state != "unknown" {
                shard.state = "offline".to_string();
                shard.online = Some(false);
            }
            shard.to_json()
        })
        .collect();
    let total = rows.len();
    let online = rows
        .iter()
        .filter(|s| s["status"] == "operational" || s["status"] == "degraded")
        .count();
    json!({
        "shard_count": total,
        "online_shards": online,
        "updated_at": if status_at == 0 { Value::Null } else { json!(status_at) },
        "alive": status.is_some() && !stale,
        "shards": rows,
    })
}

/// GET /api/status/shard/:guild_id payload.
pub fn shard_lookup(
    status: Option<&Value>,
    status_at: u64,
    shard_count: usize,
    now: u64,
    guild_id: u64,
) -> Value {
    let shards = collect_shards(status, shard_count);
    let total = shards.len();
    if total == 0 {
        return json!({"error": "initializing", "message": "Expel is starting up."});
    }
    let shard_id = (guild_id >> 22) % total as u64;
    let stale = status_at == 0 || now.saturating_sub(status_at) > STALE_AFTER_SECS;
    let shard = shards.iter().find(|s| s.id == shard_id).cloned();
    let (state, online, latency, guilds, members) = match shard {
        Some(s) => {
            let state = if stale {
                "offline".to_string()
            } else {
                s.state
            };
            let online = Some(state != "offline");
            (state, online, s.latency, s.guilds, s.members)
        }
        None => ("unknown".to_string(), None, None, None, None),
    };
    json!({
        "guild_id": guild_id.to_string(),
        "shard_id": shard_id,
        "shard_count": total,
        "status": state,
        "online": online,
        "latency": latency.map(|v| v.round()),
        "guilds": guilds,
        "members": members,
        "updated_at": if status_at == 0 { Value::Null } else { json!(status_at) },
    })
}

/// Expel is in this guild? Used by the lookup to return a real 404.
pub fn guild_is_known(guilds: &[Value], guild_id: &str) -> bool {
    if guilds.is_empty() {
        return true;
    }
    guilds.iter().any(|guild| {
        ["id", "guild_id"]
            .iter()
            .filter_map(|key| guild.get(*key))
            .any(|value| match value {
                Value::String(s) => s == guild_id,
                Value::Number(n) => n.to_string() == guild_id,
                _ => false,
            })
    })
}

pub fn now_epoch_secs() -> u64 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}
