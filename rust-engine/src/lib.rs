// Dependency-free simulation kernel. JavaScript owns browser APIs and game content.
const COLS: usize = 24;
const ROWS: usize = 15;
static mut GRID: [u8; COLS * ROWS] = [0; COLS * ROWS];
static mut OUTPUT: [f64; 8] = [0.0; 8];

#[no_mangle]
pub extern "C" fn engine_version() -> u32 {
    1
}
#[no_mangle]
pub extern "C" fn grid_ptr() -> *mut u8 {
    std::ptr::addr_of_mut!(GRID).cast()
}
#[no_mangle]
pub extern "C" fn output_ptr() -> *mut f64 {
    std::ptr::addr_of_mut!(OUTPUT).cast()
}

fn bit(flags: u32, n: u32) -> bool {
    flags & (1 << n) != 0
}
fn factor(flags: u32, n: u32, yes: f64) -> f64 {
    if bit(flags, n) {
        yes
    } else {
        1.0
    }
}
fn bonus(flags: u32, n: u32, yes: f64) -> f64 {
    if bit(flags, n) {
        yes
    } else {
        0.0
    }
}
// Math.round semantics, including negative half ties.
fn round(n: f64) -> f64 {
    (n + 0.5).floor()
}
fn emit(values: &[f64]) {
    // Single-threaded WASM; the host reads these values before the next call.
    unsafe {
        std::ptr::copy_nonoverlapping(values.as_ptr(), output_ptr(), values.len());
    }
}
fn solid(grid: &[u8; COLS * ROWS], x: f64, y: f64) -> bool {
    let x = x.floor();
    let y = y.floor();
    if !x.is_finite()
        || !y.is_finite()
        || x < 0.0
        || y < 0.0
        || x >= COLS as f64
        || y >= ROWS as f64
    {
        return true;
    }
    grid[y as usize * COLS + x as usize] != 0
}
fn move_player(
    grid: &[u8; COLS * ROWS],
    mut x: f64,
    mut y: f64,
    mut dx: f64,
    mut dy: f64,
    dt: f64,
    sprint: bool,
    mut facing: f64,
) -> [f64; 3] {
    let len = dx.hypot(dy);
    if len > 0.0 {
        dx /= len;
        dy /= len;
        let speed = if sprint { 9.4 } else { 5.4 };
        if dx < -0.1 {
            facing = -1.0;
        } else if dx > 0.1 {
            facing = 1.0;
        }
        let nx = x + dx * speed * dt;
        let ny = y + dy * speed * dt;
        if !solid(grid, nx, y) {
            x = nx;
        }
        if !solid(grid, x, ny) {
            y = ny;
        }
    }
    [x, y, facing]
}
#[no_mangle]
pub extern "C" fn world_move(x: f64, y: f64, dx: f64, dy: f64, dt: f64, sprint: u32, facing: f64) {
    // Copy the small collision grid from the WASM host-owned buffer.
    let grid = unsafe { std::ptr::read(std::ptr::addr_of!(GRID)) };
    emit(&move_player(&grid, x, y, dx, dy, dt, sprint != 0, facing));
}
#[no_mangle]
pub extern "C" fn world_solid(x: f64, y: f64) -> u32 {
    let grid = unsafe { std::ptr::read(std::ptr::addr_of!(GRID)) };
    solid(&grid, x, y) as u32
}
#[no_mangle]
pub extern "C" fn patrol_step(x: f64, dir: f64, speed: f64, dt: f64, ax: f64, bx: f64) {
    let mut x = x + dir * speed * dt;
    let mut dir = dir;
    if x > bx + 0.5 {
        x = bx + 0.5;
        dir = -1.0;
    }
    if x < ax + 0.5 {
        x = ax + 0.5;
        dir = 1.0;
    }
    emit(&[x, dir]);
}
#[no_mangle]
pub extern "C" fn near(x: f64, y: f64, tx: f64, ty: f64, radius: f64) -> u32 {
    let dx = x - tx;
    let dy = y - ty;
    (dx * dx + dy * dy < radius * radius) as u32
}
#[no_mangle]
pub extern "C" fn xp_needed(level: f64) -> f64 {
    120.0 + (level - 1.0) * 95.0
}
#[no_mangle]
pub extern "C" fn award_xp(mut level: f64, mut xp: f64, amount: f64) {
    xp += amount;
    while xp >= xp_needed(level) {
        xp -= xp_needed(level);
        level += 1.0;
    }
    emit(&[level, xp]);
}
#[no_mangle]
pub extern "C" fn char_stats(hp: f64, atk: f64, def: f64, spd: f64, level: f64, flags: u32) {
    let growth = 1.0 + (level - 1.0) * 0.16;
    let all = factor(flags, 0, 1.12);
    let hm = (1.0 + bonus(flags, 1, 0.12) + bonus(flags, 2, 0.2)) * all;
    let am = (1.0 + bonus(flags, 3, 0.1) + bonus(flags, 4, 0.2)) * all;
    let dm = (1.0 + bonus(flags, 5, 0.12)) * all;
    let sm = (1.0 + bonus(flags, 6, 0.12)) * all * factor(flags, 7, 1.1);
    emit(&[
        round(hp * growth * hm),
        round(atk * growth * am),
        round(def * growth * dm),
        round(spd * (1.0 + (level - 1.0) * 0.05) * sm),
    ]);
}
#[no_mangle]
pub extern "C" fn enemy_stats(hp: f64, atk: f64, def: f64, spd: f64, hard: u32, boss: u32) {
    let multipliers = match (hard != 0, boss != 0) {
        (true, true) => [2.15, 1.8, 1.35, 1.3],
        (true, false) => [1.85, 1.65, 1.3, 1.25],
        _ => [1.0; 4],
    };
    emit(&[
        round(hp * multipliers[0]),
        round(atk * multipliers[1]),
        round(def * multipliers[2]),
        round(spd * multipliers[3]),
    ]);
}
#[no_mangle]
pub extern "C" fn damage(
    atk: f64,
    def: f64,
    power: f64,
    extra_crit: f64,
    flags: u32,
    crit_roll: f64,
    spread_roll: f64,
) {
    let atk = atk * factor(flags, 0, 1.32) * factor(flags, 1, 0.74);
    let def = if bit(flags, 4) {
        0.0
    } else {
        def * factor(flags, 2, 1.32) * factor(flags, 3, 0.68)
    };
    let ally = bit(flags, 5);
    let crit_bonus =
        extra_crit + bonus(flags, 6, 0.12) + bonus(flags, 7, 0.08) + bonus(flags, 8, 0.12);
    let crit = crit_roll < (if !ally && bit(flags, 9) { 0.18 } else { 0.09 }) + crit_bonus;
    let mut raw = (atk * 1.65 * power - def * 0.48).max(atk * 0.35 * power);
    raw *= 0.92 + spread_roll * 0.16;
    raw *= factor(flags, 10, 1.22);
    raw *= factor(flags, 11, 1.15);
    raw *= factor(flags, 12, 0.78);
    raw *= factor(flags, 13, 0.48);
    raw *= factor(flags, 14, 0.58);
    if crit {
        raw *= 1.55;
    }
    emit(&[round(raw).max(1.0), if crit { 1.0 } else { 0.0 }]);
}
#[no_mangle]
pub extern "C" fn atb_step(atb: f64, spd: f64, dt: f64, flags: u32) -> f64 {
    // flags: enemy, speed up, speed down, hard enemy
    let mult = if bit(flags, 0) {
        factor(flags, 2, 0.65) * factor(flags, 3, 1.28)
    } else {
        factor(flags, 1, 1.45)
    };
    (atb + (14.0 + spd * if bit(flags, 0) { 1.05 } else { 1.15 }) * mult * dt).min(100.0)
}
#[no_mangle]
pub extern "C" fn rarity(pity: u32, pity_max: u32, roll: f64) -> u32 {
    if pity >= pity_max {
        if roll < 0.25 {
            3
        } else {
            2
        }
    } else if roll < 0.04 {
        3
    } else if roll < 0.17 {
        2
    } else if roll < 0.45 {
        1
    } else {
        0
    }
}
#[no_mangle]
pub extern "C" fn byte_stats(power: f64, interval: f64, level: f64, flags: u32, idx: f64) {
    let mult = factor(flags, 0, 0.7) * factor(flags, 1, 0.78);
    emit(&[
        round(power * (1.0 + (level - 1.0) * 0.45)).max(1.0),
        interval * mult * 0.88_f64.powf(level - 1.0),
        (1.4 + idx * 0.9) * mult,
    ]);
}
#[no_mangle]
pub extern "C" fn boss_phase(hp: f64, max_hp: f64, atk: f64, spd: f64, hard: u32) -> u32 {
    let hard = hard != 0;
    if hp <= 0.0 || hp > max_hp * if hard { 0.6 } else { 0.5 } {
        return 0;
    }
    let heal = if hard { round(max_hp * 0.12) } else { 0.0 };
    emit(&[
        (hp + heal).min(max_hp),
        round(atk * if hard { 1.28 } else { 1.18 }),
        round(spd * if hard { 1.22 } else { 1.15 }),
        heal,
    ]);
    1
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn collision_and_speed() {
        let mut grid = [0; COLS * ROWS];
        grid[2 * COLS + 3] = 1;
        let p = move_player(&grid, 2.9, 2.5, 1.0, 0.0, 0.05, false, 1.0);
        assert_eq!(p, [2.9, 2.5, 1.0]);
        let p = move_player(&grid, 2.5, 2.5, 0.0, 1.0, 0.05, true, 1.0);
        assert!((p[1] - 2.97).abs() < 1e-12);
        assert!(solid(&grid, -0.1, 1.0));
    }
    #[test]
    fn progression() {
        assert_eq!(xp_needed(1.0), 120.0);
        assert_eq!(xp_needed(2.0), 215.0);
    }
    #[test]
    fn combat_and_gacha() {
        assert_eq!(atb_step(99.0, 20.0, 0.1, 0), 100.0);
        assert_eq!(rarity(10, 10, 0.24), 3);
        assert_eq!(rarity(10, 10, 0.25), 2);
        assert_eq!(rarity(1, 10, 0.45), 0);
    }
}
#[no_mangle]
pub extern "C" fn status_tick(mut hp: f64, max_hp: f64, flags: u32) {
    let regen = if bit(flags, 0) {
        round(max_hp * 0.12)
    } else {
        0.0
    };
    if bit(flags, 0) {
        hp = (hp + regen).min(max_hp);
    }
    if bit(flags, 1) || bit(flags, 2) {
        hp = (hp + round(max_hp * (bonus(flags, 1, 0.08) + bonus(flags, 2, 0.05))).max(4.0))
            .min(max_hp);
    }
    let poison = if bit(flags, 3) {
        round(max_hp * if bit(flags, 4) { 0.045 } else { 0.09 }).max(6.0)
    } else {
        0.0
    };
    hp = (hp - poison).max(0.0);
    emit(&[hp, regen, poison]);
}
#[no_mangle]
pub extern "C" fn arcade_step(mut px: f64, time: f64, spawn: f64, dt: f64, flags: u32) {
    if bit(flags, 0) {
        px = (px - 290.0 * dt).max(24.0);
    }
    if bit(flags, 1) {
        px = (px + 290.0 * dt).min(496.0);
    }
    let time = time + dt;
    let spawn = spawn - dt;
    emit(&[
        px,
        time,
        if spawn <= 0.0 {
            (0.65 - time * 0.012).max(0.26)
        } else {
            spawn
        },
        if spawn <= 0.0 { 1.0 } else { 0.0 },
    ]);
}
