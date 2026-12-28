// The Last Furrow: world scores and two-player rooms. Plain Rust, no other packages.
// It listens on this computer only (127.0.0.1); the Cloudflare tunnel is the one way in.
use std::collections::HashMap;
use std::io::{BufRead, BufReader, Read, Write};
use std::net::{Shutdown, TcpListener, TcpStream};
use std::sync::atomic::{AtomicUsize, Ordering::SeqCst};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

#[derive(Clone)]
struct Row { board: String, pid: String, name: String, score: i64, wave: i64, at: i64 }
type Peer = Arc<Mutex<TcpStream>>;
#[derive(Default)]
struct Room { key: String, host: Option<(usize, Peer)>, guest: Option<(usize, Peer)> }
#[derive(Default)]
struct State { rows: HashMap<(String, String), Row>, rooms: HashMap<String, Room>, hits: HashMap<String, u32>, since: u64 }
static OPEN: AtomicUsize = AtomicUsize::new(0);
static NEXT: AtomicUsize = AtomicUsize::new(1);
const FILE: &str = "scores.tsv";

fn now() -> u64 { SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_secs() }
fn day(n: i64) -> String { // days since 1970 to a date
    let z = n + 719468; let era = z.div_euclid(146097); let doe = z.rem_euclid(146097);
    let yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365; let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153; let d = doy - (153 * mp + 2) / 5 + 1; let m = if mp < 10 { mp + 3 } else { mp - 9 };
    format!("{:04}-{:02}-{:02}", yoe + era * 400 + if m <= 2 { 1 } else { 0 }, m, d)
}
fn board_open(b: &str) -> bool { let t = (now() / 86400) as i64; b == "arena" || (-1..=1).any(|i| b == format!("d:{}", day(t + i))) }
fn board_ok(b: &str) -> bool { b == "arena" || (b.len() == 12 && b.starts_with("d:") && b[2..].bytes().enumerate().all(|(i, c)| if i == 4 || i == 7 { c == b'-' } else { c.is_ascii_digit() })) }
fn clean(s: &str) -> String {
    let t: String = s.chars().filter(|c| c.is_alphanumeric() || " _.-".contains(*c) || ('\u{0300}'..='\u{036f}').contains(c) || ('\u{064b}'..='\u{065f}').contains(c)).collect();
    let t = t.split_whitespace().collect::<Vec<_>>().join(" "); let t: String = t.chars().take(14).collect();
    if t.trim().is_empty() { "Someone".into() } else { t.trim().into() }
}
fn js(s: &str) -> String { let mut o = String::from("\""); for c in s.chars() { match c { '"' => o += "\\\"", '\\' => o += "\\\\", c if (c as u32) < 32 => {} c => o.push(c) } } o + "\"" }
/// One flat JSON object: names to strings or numbers. Anything else is refused.
fn flat(s: &str) -> Option<HashMap<String, String>> {
    let c: Vec<char> = s.trim().chars().collect(); let mut i = 0; let mut m = HashMap::new();
    fn sp(c: &[char], i: &mut usize) { while *i < c.len() && c[*i].is_whitespace() { *i += 1 } }
    fn text(c: &[char], i: &mut usize) -> Option<String> {
        if *c.get(*i)? != '"' { return None } *i += 1; let mut o = String::new();
        loop { let x = *c.get(*i)?; *i += 1; match x { '"' => return Some(o), '\\' => { let e = *c.get(*i)?; *i += 1; match e { 'n' | 't' | 'r' | 'b' | 'f' => o.push(' '), 'u' => { let h: String = c.get(*i..*i + 4)?.iter().collect(); *i += 4; if let Some(k) = char::from_u32(u32::from_str_radix(&h, 16).ok()?) { o.push(k) } } e => o.push(e) } } x => o.push(x) } }
    }
    if *c.first()? != '{' { return None } i += 1; sp(&c, &mut i); if *c.get(i)? == '}' { return Some(m) }
    loop {
        sp(&c, &mut i); let k = text(&c, &mut i)?; sp(&c, &mut i); if *c.get(i)? != ':' { return None } i += 1; sp(&c, &mut i);
        let v = if *c.get(i)? == '"' { text(&c, &mut i)? } else { let a = i; while i < c.len() && !",} \n\r\t".contains(c[i]) { i += 1 } let v: String = c[a..i].iter().collect(); v.parse::<f64>().ok()?; v };
        m.insert(k, v); if m.len() > 12 { return None } sp(&c, &mut i); match *c.get(i)? { ',' => i += 1, '}' => return Some(m), _ => return None }
    }
}
fn load() -> HashMap<(String, String), Row> {
    let mut m = HashMap::new();
    if let Ok(s) = std::fs::read_to_string(FILE) { for l in s.lines() { let q: Vec<&str> = l.split('\t').collect(); if q.len() == 6 { if let (Ok(score), Ok(wave), Ok(at)) = (q[3].parse(), q[4].parse(), q[5].parse()) { m.insert((q[0].to_string(), q[1].to_string()), Row { board: q[0].into(), pid: q[1].into(), name: q[2].into(), score, wave, at }); } } } }
    m
}
fn store(m: &HashMap<(String, String), Row>) { // written beside the old file first, so a power cut never loses the table
    let s: String = m.values().map(|r| format!("{}\t{}\t{}\t{}\t{}\t{}\n", r.board, r.pid, r.name, r.score, r.wave, r.at)).collect();
    if std::fs::write("scores.new", s).is_ok() { let _ = std::fs::rename("scores.new", FILE); }
}
fn table<'a>(m: &'a HashMap<(String, String), Row>, b: &str) -> Vec<&'a Row> { let mut v: Vec<&Row> = m.values().filter(|r| r.board == b).collect(); v.sort_by(|a, b| b.score.cmp(&a.score).then(a.at.cmp(&b.at))); v }

fn reply(s: &mut TcpStream, code: &str, body: &str) {
    let _ = s.write_all(format!("HTTP/1.1 {code}\r\ncontent-type: application/json\r\ncontent-length: {}\r\ncache-control: no-store\r\naccess-control-allow-origin: *\r\naccess-control-allow-methods: GET, POST, OPTIONS\r\naccess-control-allow-headers: content-type\r\naccess-control-max-age: 86400\r\nconnection: close\r\n\r\n{body}", body.len()).as_bytes());
}
fn sha1(d: &[u8]) -> [u8; 20] {
    let mut h: [u32; 5] = [0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476, 0xC3D2E1F0]; let mut m = d.to_vec(); m.push(0x80); while m.len() % 64 != 56 { m.push(0) } m.extend_from_slice(&((d.len() as u64) * 8).to_be_bytes());
    for c in m.chunks(64) { let mut w = [0u32; 80]; for i in 0..16 { w[i] = u32::from_be_bytes([c[i * 4], c[i * 4 + 1], c[i * 4 + 2], c[i * 4 + 3]]) } for i in 16..80 { w[i] = (w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16]).rotate_left(1) }
        let [mut a, mut b, mut c2, mut d2, mut e] = h; for i in 0..80 { let (f, k) = match i / 20 { 0 => ((b & c2) | (!b & d2), 0x5A827999), 1 => (b ^ c2 ^ d2, 0x6ED9EBA1), 2 => ((b & c2) | (b & d2) | (c2 & d2), 0x8F1BBCDC), _ => (b ^ c2 ^ d2, 0xCA62C1D6u32) }; let t = a.rotate_left(5).wrapping_add(f).wrapping_add(e).wrapping_add(k).wrapping_add(w[i]); e = d2; d2 = c2; c2 = b.rotate_left(30); b = a; a = t; }
        for (x, y) in h.iter_mut().zip([a, b, c2, d2, e]) { *x = x.wrapping_add(y) } }
    let mut o = [0; 20]; for i in 0..5 { o[i * 4..i * 4 + 4].copy_from_slice(&h[i].to_be_bytes()) } o
}
fn b64(d: &[u8]) -> String { const T: &[u8] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"; d.chunks(3).map(|c| { let n = (c[0] as u32) << 16 | (*c.get(1).unwrap_or(&0) as u32) << 8 | *c.get(2).unwrap_or(&0) as u32; (0..4).map(|i| if i <= c.len() { T[(n >> (18 - 6 * i) & 63) as usize] as char } else { '=' }).collect::<String>() }).collect() }
fn frame(p: &Peer, op: u8, d: &[u8]) -> bool {
    let mut f = vec![0x80 | op]; let n = d.len(); if n < 126 { f.push(n as u8) } else if n < 65536 { f.push(126); f.extend_from_slice(&(n as u16).to_be_bytes()) } else { f.push(127); f.extend_from_slice(&(n as u64).to_be_bytes()) } f.extend_from_slice(d);
    let mut s = match p.lock() { Ok(s) => s, Err(_) => return false }; let ok = s.write_all(&f).is_ok(); if !ok { let _ = s.shutdown(Shutdown::Both); } ok
}
fn sys(p: &Peer, s: &str) { frame(p, 1, format!("{{\"sys\":\"{s}\"}}").as_bytes()); }
fn end(p: &Peer) { frame(p, 8, &1000u16.to_be_bytes()); if let Ok(s) = p.lock() { let _ = s.shutdown(Shutdown::Both); } }

fn socket(mut r: BufReader<TcpStream>, s: TcpStream, code: String, host: bool, key: String, wk: &str, st: Arc<Mutex<State>>) -> Option<()> {
    let id = NEXT.fetch_add(1, SeqCst); let mut w = s; w.write_all(format!("HTTP/1.1 101 Switching Protocols\r\nupgrade: websocket\r\nconnection: Upgrade\r\nsec-websocket-accept: {}\r\n\r\n", b64(&sha1(format!("{wk}258EAFA5-E914-47DA-95CA-C5AB0DC85B11").as_bytes()))).as_bytes()).ok()?;
    let me: Peer = Arc::new(Mutex::new(w)); let no = |why: &str| { sys(&me, why); end(&me); None };
    { let mut g = st.lock().ok()?; let n = g.rooms.len();
      if host { if n > 60 && !g.rooms.contains_key(&code) { drop(g); return no("busy") } let q = g.rooms.entry(code.clone()).or_default(); if q.host.is_some() && q.key != key { drop(g); return no("taken") } q.key = key; let old = q.host.replace((id, me.clone())); let gs = q.guest.clone(); drop(g); if let Some((_, o)) = old { end(&o) } sys(&me, "in"); if gs.is_some() { sys(&me, "joined") } }
      else { let h = match g.rooms.get_mut(&code) { Some(q) if q.host.is_some() => { if q.guest.is_some() { drop(g); return no("full") } q.guest = Some((id, me.clone())); q.host.clone() } _ => { drop(g); return no("empty") } }; drop(g); sys(&me, "in"); if let Some((_, h)) = h { sys(&h, "joined") } } }
    let (mut t, mut n) = (Instant::now(), 0);
    loop {
        let mut h = [0u8; 2]; if r.read_exact(&mut h).is_err() { break } let op = h[0] & 15; if h[0] & 0x80 == 0 || h[1] & 0x80 == 0 { break }
        let len = match h[1] & 127 { 126 => { let mut b = [0; 2]; if r.read_exact(&mut b).is_err() { break } u16::from_be_bytes(b) as usize } 127 => { let mut b = [0; 8]; if r.read_exact(&mut b).is_err() { break } u64::from_be_bytes(b) as usize } k => k as usize }; if len > 131072 { break }
        let mut k = [0; 4]; if r.read_exact(&mut k).is_err() { break } let mut d = vec![0; len]; if r.read_exact(&mut d).is_err() { break } for (i, x) in d.iter_mut().enumerate() { *x ^= k[i & 3] }
        match op { 8 => break, 9 => { frame(&me, 10, &d); } 1 | 2 => { if t.elapsed() > Duration::from_secs(1) { t = Instant::now(); n = 0 } n += 1; if n > 90 { continue } let o = st.lock().ok().and_then(|g| g.rooms.get(&code).and_then(|q| if host { q.guest.clone() } else { q.host.clone() })); if let Some((_, o)) = o { frame(&o, op, &d); } } _ => {} }
    }
    let o = { let mut g = st.lock().ok()?; match g.rooms.get_mut(&code) { None => None, Some(q) => if host && q.host.as_ref().map(|x| x.0) == Some(id) { let q = g.rooms.remove(&code)?; q.guest.map(|x| (x.1, true)) } else if !host && q.guest.as_ref().map(|x| x.0) == Some(id) { q.guest = None; q.host.clone().map(|x| (x.1, false)) } else { None } } };
    if let Some((o, close)) = o { sys(&o, "left"); if close { end(&o) } } end(&me); Some(())
}
fn serve(s: TcpStream, st: Arc<Mutex<State>>) -> Option<()> {
    s.set_read_timeout(Some(Duration::from_secs(60))).ok()?; s.set_write_timeout(Some(Duration::from_secs(5))).ok()?; let _ = s.set_nodelay(true);
    let mut out = s.try_clone().ok()?; let mut r = BufReader::new(s); let mut line = String::new(); r.by_ref().take(4096).read_line(&mut line).ok()?;
    let mut p = line.split_whitespace(); let (m, url) = (p.next()?.to_string(), p.next()?.to_string()); let mut h = HashMap::new();
    for i in 0.. { if i > 80 { return None } let mut l = String::new(); r.by_ref().take(8192).read_line(&mut l).ok()?; let l = l.trim(); if l.is_empty() { break } if let Some((k, v)) = l.split_once(':') { h.insert(k.trim().to_lowercase(), v.trim().to_string()); } }
    let (path, q) = url.split_once('?').unwrap_or((&url, "")); let arg = |n: &str| q.split('&').filter_map(|x| x.split_once('=')).find(|x| x.0 == n).map(|x| x.1.replace("%3A", ":")).unwrap_or_default();
    if m == "OPTIONS" { reply(&mut out, "204 No Content", ""); return None }
    if let Some(code) = path.strip_prefix("/ws/") {
        let k = h.get("sec-websocket-key").cloned(); if code.len() != 6 || !code.bytes().all(|c| c.is_ascii_uppercase() || (b'2'..=b'9').contains(&c)) || k.is_none() { reply(&mut out, "400 Bad Request", "{\"error\":\"bad room\"}"); return None }
        let key: String = arg("key").chars().take(40).collect(); return socket(r, out, code.into(), arg("role") == "host", key, &k?, st);
    }
    match (m.as_str(), path) {
        ("GET", "/api/ok") => reply(&mut out, "200 OK", "{\"ok\":\"last furrow\"}"),
        ("GET", "/api/top") => { let b = arg("board"); if !board_ok(&b) { reply(&mut out, "400 Bad Request", "{\"error\":\"bad board\"}"); return None } let body = { let g = st.lock().ok()?; let v = table(&g.rows, &b); format!("{{\"top\":[{}],\"total\":{}}}", v.iter().take(50).map(|r| format!("{{\"name\":{},\"score\":{},\"wave\":{}}}", js(&r.name), r.score, r.wave)).collect::<Vec<_>>().join(","), v.len()) }; reply(&mut out, "200 OK", &body) }
        ("POST", "/api/score") => {
            let n: usize = h.get("content-length")?.parse().ok()?; if n > 1000 { reply(&mut out, "413 Too Large", "{}"); return None } let mut d = vec![0; n]; r.read_exact(&mut d).ok()?;
            let o = flat(&String::from_utf8_lossy(&d)).unwrap_or_default(); let g = |k: &str| o.get(k).cloned().unwrap_or_default(); let (b, pid, score, wave) = (g("board"), g("pid"), g("score").parse::<i64>().unwrap_or(0), g("wave").parse::<i64>().unwrap_or(0));
            if !board_open(&b) || pid.len() < 20 || pid.len() > 40 || !pid.bytes().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit()) || score < 1 || !(1..=300).contains(&wave) { reply(&mut out, "400 Bad Request", "{\"error\":\"bad entry\"}"); return None }
            if score > 800 + wave * 700 + wave * wave * 60 { reply(&mut out, "422 Unprocessable", "{\"error\":\"not possible\"}"); return None }
            let ip = h.get("cf-connecting-ip").or(h.get("x-forwarded-for")).cloned().unwrap_or_default(); let body = { let mut s = st.lock().ok()?; let t = now(); if t - s.since.min(t) > 60 { s.hits.clear(); s.since = t } let c = s.hits.entry(ip).or_insert(0); *c += 1; if *c > 20 { drop(s); reply(&mut out, "429 Too Many Requests", "{\"error\":\"slow down\"}"); return None }
                if s.rows.len() > 50000 && !s.rows.contains_key(&(b.clone(), pid.clone())) { let old = day((t / 86400) as i64 - 14); s.rows.retain(|k, _| k.0 == "arena" || k.0[2..] > old[..]); }
                let e = s.rows.entry((b.clone(), pid.clone())).or_insert(Row { board: b.clone(), pid: pid.clone(), name: String::new(), score: 0, wave: 0, at: 0 }); e.name = clean(&g("name")); if score > e.score { e.score = score; e.wave = wave; e.at = t as i64 }
                store(&s.rows); let v = table(&s.rows, &b); let i = v.iter().position(|r| r.pid == pid)?; format!("{{\"me\":{{\"rank\":{},\"name\":{},\"score\":{},\"wave\":{}}},\"total\":{}}}", i + 1, js(&v[i].name), v[i].score, v[i].wave, v.len()) };
            reply(&mut out, "200 OK", &body) }
        _ => reply(&mut out, "404 Not Found", "{\"error\":\"not found\"}"),
    } Some(())
}
fn main() {
    let l = match TcpListener::bind("127.0.0.1:8787") { Ok(l) => l, Err(e) => { eprintln!("Could not start: {e}. It may already be running."); std::process::exit(1) } };
    let st = Arc::new(Mutex::new(State { rows: load(), ..Default::default() })); println!("The Last Furrow server is running, {} scores", st.lock().unwrap().rows.len());
    for s in l.incoming().flatten() { if OPEN.load(SeqCst) > 200 { continue } OPEN.fetch_add(1, SeqCst); let st = st.clone(); std::thread::spawn(move || { let _ = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| serve(s, st))); OPEN.fetch_sub(1, SeqCst); }); }
}
