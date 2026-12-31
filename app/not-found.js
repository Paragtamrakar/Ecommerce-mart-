"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const COPY = {
    account: {
        badge: "COMING SOON",
        title: "Account feature ka tender pass nahi hua.",
        text: " Filhaal bina account order karo 😊.",
    },
    other: {
        badge: "ERROR 404",
        title: "Ye gali hamari dukaan tak nahi jaati",
        text: "App abhi testing mein hai. Ho sakta hai ye page abhi bana na ho—Home se seedha dukaan mein aaiye.",
    },
};

const OBSTACLES = [
    { icon: "🐄", kind: "tank", label: "Gai Mata", crash: "Moooooooh" },
    { icon: "🐕", kind: "bashable", label: "Sheru", crash: "Sheru bhai se bakchodi nahi" },
    { icon: "🚧", kind: "bashable", label: "Gaddha Board", crash: "Karya pragati par hai - Nagar palika ! 🚧" },
    { icon: "🐐", kind: "bashable", label: "Bakri Gang", crash: "Bakri se bakchodi nahi mitr 🐐" },
];

const LOOT_ITEMS = ["🥭", "🥛", "🍞", "🥬", "🧈"];
const TICKER_LINES = [
    "LIVE: Beohari Main Road pe COD order rush",
    "ALERT: Sheru spotted near Kirana Lane",
    "TIP: Izzat pyari hai to chale jao.",
    "STATUS: 100% Kalesh Meter = Overdrive Shield",
];

const STORAGE_KEY = "beohari_mart_kalesh_best";

const INITIAL_GAME = {
    obsX: 112,
    obsIdx: 0,
    obsCleared: false,
    lootX: 168,
    lootY: 68,
    lootIdx: 0,
    lootTaken: false,
    y: 0,
    v: 0,
    jumpsLeft: 2,
    score: 0,
    kalesh: 0, // 0..100
    overdriveTimer: 0, // seconds left
    hornCooldown: 0, // seconds left
    hornWaveX: -1, // 0..100 when active
    roadOffset: 0,
    cloudOffset: 0,
    tickerIdx: 0,
};

function useSfx() {
    const ctxRef = useRef(null);
    const [muted, setMuted] = useState(false);

    const play = useCallback(
        (type) => {
            if (muted || typeof window === "undefined") return;
            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return;
                if (!ctxRef.current) ctxRef.current = new AudioCtx();
                const ctx = ctxRef.current;
                if (ctx.state === "suspended") ctx.resume();

                const now = ctx.currentTime;
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);

                if (type === "jump") {
                    osc.type = "triangle";
                    osc.frequency.setValueAtTime(280, now);
                    osc.frequency.exponentialRampToValueAtTime(560, now + 0.11);
                    gain.gain.setValueAtTime(0.08, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
                    osc.start(now);
                    osc.stop(now + 0.13);
                } else if (type === "horn") {
                    osc.type = "sawtooth";
                    osc.frequency.setValueAtTime(420, now);
                    osc.frequency.setValueAtTime(510, now + 0.06);
                    gain.gain.setValueAtTime(0.07, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
                    osc.start(now);
                    osc.stop(now + 0.19);
                } else if (type === "loot") {
                    osc.type = "sine";
                    osc.frequency.setValueAtTime(620, now);
                    osc.frequency.exponentialRampToValueAtTime(980, now + 0.14);
                    gain.gain.setValueAtTime(0.09, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
                    osc.start(now);
                    osc.stop(now + 0.17);
                } else if (type === "bash") {
                    osc.type = "square";
                    osc.frequency.setValueAtTime(190, now);
                    osc.frequency.exponentialRampToValueAtTime(85, now + 0.16);
                    gain.gain.setValueAtTime(0.08, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
                    osc.start(now);
                    osc.stop(now + 0.18);
                } else if (type === "crash") {
                    osc.type = "sawtooth";
                    osc.frequency.setValueAtTime(150, now);
                    osc.frequency.exponentialRampToValueAtTime(48, now + 0.28);
                    gain.gain.setValueAtTime(0.11, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
                    osc.start(now);
                    osc.stop(now + 0.31);
                }
            } catch {
                // ignore audio errors
            }
        },
        [muted]
    );

    return { muted, setMuted, play };
}

function getTier(score, overdrive) {
    if (overdrive > 0) return "🔥 KALESH OVERDRIVE";
    if (score >= 25) return "👑 Beohari Don";
    if (score >= 12) return "⚡ Gali Express";
    if (score >= 5) return "🛵 Rush Rider";
    return "🟢 Fresh Order";
}

function DeliveryKaleshGame() {
    const game = useRef({ ...INITIAL_GAME });
    const [view, setView] = useState({ ...INITIAL_GAME });
    const [status, setStatus] = useState("ready"); // "ready" | "playing" | "over"
    const [best, setBest] = useState(0);
    const [crashText, setCrashText] = useState("");
    const [popup, setPopup] = useState(null);
    const [shake, setShake] = useState(false);
    const { muted, setMuted, play } = useSfx();

    useEffect(() => {
        try {
            const saved = Number(localStorage.getItem(STORAGE_KEY) || "0");
            if (!Number.isNaN(saved)) setBest(saved);
        } catch {
            // ignore storage errors
        }
    }, []);

    const flashPopup = useCallback((text) => {
        setPopup({ id: Date.now() + Math.random(), text });
    }, []);

    const startGame = useCallback(() => {
        game.current = { ...INITIAL_GAME, tickerIdx: Math.floor(Math.random() * TICKER_LINES.length) };
        setView({ ...game.current });
        setCrashText("");
        setPopup(null);
        setStatus("playing");
    }, []);

    const jump = useCallback(() => {
        if (status !== "playing") {
            startGame();
            return;
        }
        const g = game.current;
        if (g.jumpsLeft > 0) {
            g.v = g.jumpsLeft === 2 ? 485 : 420;
            g.jumpsLeft -= 1;
            play("jump");
            if (g.jumpsLeft === 0) flashPopup("2x Kood!");
        }
    }, [status, startGame, play, flashPopup]);

    const triggerHorn = useCallback(() => {
        if (status !== "playing") return;
        const g = game.current;
        if (g.hornCooldown > 0) return;

        g.hornCooldown = 1.6;
        g.hornWaveX = 20;
        play("horn");

        const obs = OBSTACLES[g.obsIdx];
        const inRange = g.obsX > 10 && g.obsX < 74 && !g.obsCleared;

        if (inRange && obs.kind === "bashable") {
            g.obsCleared = true;
            g.obsX = 126;
            g.obsIdx = (g.obsIdx + 1) % OBSTACLES.length;
            g.score += 2;
            g.kalesh = Math.min(100, g.kalesh + 26);
            play("bash");
            flashPopup(`PEE-PEE! ${obs.label} side (+2)`);
        } else if (inRange && obs.kind === "tank") {
            g.kalesh = Math.min(100, g.kalesh + 12);
            flashPopup("Gai mata horn se nahi maanti! Koodo!");
        } else {
            flashPopup("Haat be ! 📣");
        }
    }, [status, play, flashPopup]);

    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.code === "Space" || e.code === "ArrowUp") {
                e.preventDefault();
                jump();
            } else if (e.code === "KeyH" || e.code === "ArrowRight") {
                e.preventDefault();
                triggerHorn();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [jump, triggerHorn]);

    useEffect(() => {
        if (status !== "playing") return;
        let frame = 0;
        let last = performance.now();

        const loop = (now) => {
            const dt = Math.min((now - last) / 1000, 0.05);
            last = now;
            const g = game.current;

            if (g.hornCooldown > 0) g.hornCooldown = Math.max(0, g.hornCooldown - dt);
            if (g.overdriveTimer > 0) g.overdriveTimer = Math.max(0, g.overdriveTimer - dt);
            if (g.hornWaveX >= 0) {
                g.hornWaveX += 145 * dt;
                if (g.hornWaveX > 110) g.hornWaveX = -1;
            }

            const speed = Math.min(52 + g.score * 2.5, 104) * (g.overdriveTimer > 0 ? 1.15 : 1);

            // Jump physics
            g.y = Math.max(0, g.y + g.v * dt);
            if (g.y > 0) {
                g.v -= 1360 * dt;
            } else {
                g.v = 0;
                g.jumpsLeft = 2;
            }

            // Parallax
            g.roadOffset = (g.roadOffset + speed * 4.6 * dt) % 48;
            g.cloudOffset = (g.cloudOffset + speed * 0.45 * dt) % 120;

            // Obstacle movement
            g.obsX -= speed * dt;
            if (g.obsX < -16) {
                g.obsX = 114 + Math.random() * 18;
                g.obsIdx = (g.obsIdx + 1) % OBSTACLES.length;
                g.obsCleared = false;
                g.score += 1;
                g.kalesh = Math.min(100, g.kalesh + 18);
                if (g.score % 4 === 0) {
                    g.tickerIdx = (g.tickerIdx + 1) % TICKER_LINES.length;
                }
            }

            // Collectible grocery
            g.lootX -= speed * 0.94 * dt;
            if (g.lootX < -18) {
                g.lootX = 116 + Math.random() * 52;
                g.lootY = 48 + Math.random() * 44;
                g.lootIdx = (g.lootIdx + 1) % LOOT_ITEMS.length;
                g.lootTaken = false;
            }

            if (!g.lootTaken && g.lootX > 8 && g.lootX < 25 && Math.abs(g.y - g.lootY) < 34) {
                g.lootTaken = true;
                g.score += 2;
                g.kalesh = Math.min(100, g.kalesh + 22);
                play("loot");
                flashPopup("+2 Order Loot!");
            }

            // Trigger Overdrive at 100% Kalesh
            if (g.kalesh >= 100 && g.overdriveTimer <= 0) {
                g.kalesh = 0;
                g.overdriveTimer = 5;
                g.score += 3;
                play("loot");
                flashPopup("🔥 OVERDRIVE! +3 Shield");
            }

            setView({ ...g });

            // Collision check
            const obs = OBSTACLES[g.obsIdx];
            if (!g.obsCleared && g.obsX > 9 && g.obsX < 21 && g.y < 28) {
                if (g.overdriveTimer > 0) {
                    g.obsCleared = true;
                    g.obsX = 122;
                    g.obsIdx = (g.obsIdx + 1) % OBSTACLES.length;
                    g.score += 2;
                    play("bash");
                    flashPopup("Shield Smash! +2");
                } else {
                    play("crash");
                    setCrashText(obs.crash);
                    setStatus("over");
                    setShake(true);
                    setTimeout(() => setShake(false), 340);

                    if (g.score > best) {
                        setBest(g.score);
                        try {
                            localStorage.setItem(STORAGE_KEY, String(g.score));
                        } catch {
                            // ignore storage errors
                        }
                    }
                    return;
                }
            }

            frame = requestAnimationFrame(loop);
        };

        frame = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(frame);
    }, [status, best, play, flashPopup]);

    const scooterTilt = view.y > 0 ? Math.max(-18, Math.min(18, -view.v / 26)) : 0;
    const activeObstacle = OBSTACLES[view.obsIdx];
    const hornReady = view.hornCooldown <= 0;

    return (
        <motion.div
            animate={shake ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }}
            transition={{ duration: 0.34 }}
            className="my-5 w-full max-w-sm"
        >
            {/* HUD + Kalesh Meter */}
            <div className="mb-2 space-y-1.5 px-0.5 font-mono text-[11px] font-bold text-[#12372A]">
                <div className="flex items-center justify-between gap-2 tabular-nums">
                    <span className="truncate rounded-full border border-[#12372A]/20 bg-white px-2.5 py-1">
                        {getTier(view.score, view.overdriveTimer)}
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                        <span className="rounded-full border border-[#12372A]/20 bg-[#FFC931]/45 px-2 py-1">
                            BEST {best}
                        </span>
                        <span className="rounded-full bg-[#12372A] px-2.5 py-1 text-white">
                            {view.score} PTS
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase tracking-wider text-[#12372A]/75">
                        Kalesh
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full border border-[#12372A]/30 bg-white">
                        <div
                            className="h-full transition-all duration-150"
                            style={{
                                width: `${view.overdriveTimer > 0 ? (view.overdriveTimer / 5) * 100 : view.kalesh}%`,
                                backgroundColor: view.overdriveTimer > 0 ? "#FE551B" : "#FFC931",
                            }}
                        />
                    </div>
                    <button
                        type="button"
                        onClick={() => setMuted((m) => !m)}
                        aria-label={muted ? "Sound on karein" : "Sound mute karein"}
                        className="rounded-full border border-[#12372A]/20 bg-white px-2 py-0.5 text-[10px] hover:bg-[#FFC931]/30"
                    >
                        {muted ? "🔇" : "🔊"}
                    </button>
                </div>
            </div>

            {/* Arena */}
            <div
                role="button"
                tabIndex={0}
                aria-label="Delivery Kalesh game: koodne ke liye tap karein ya Space dabayein"
                onPointerDown={jump}
                onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        jump();
                    }
                }}
                className={`relative h-64 w-full cursor-pointer touch-manipulation select-none overflow-hidden rounded-3xl border-2 border-[#12372A] text-left shadow-[0_6px_0_#12372A] transition-colors ${view.overdriveTimer > 0
                        ? "bg-gradient-to-b from-[#FFF3C4] via-[#FFE599] to-[#FFF8E7]"
                        : "bg-gradient-to-b from-[#EAF6F0] via-[#FFFDF7] to-[#FFF8E7]"
                    }`}
            >
                {/* Live Desi Ticker */}
                <div className="border-b border-[#12372A]/15 bg-[#12372A] px-3 py-1 font-mono text-[10px] font-semibold text-[#FFC931]">
                    {TICKER_LINES[view.tickerIdx]}
                </div>

                {/* Clouds */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-9 flex gap-16 text-2xl opacity-60"
                    style={{ transform: `translateX(-${view.cloudOffset}%)` }}
                >
                    <span>☁️</span>
                    <span>☁️</span>
                    <span>☁️</span>
                    <span>☁️</span>
                </div>

                {/* Floating Event Popup */}
                <AnimatePresence>
                    {popup && (
                        <motion.span
                            key={popup.id}
                            initial={{ opacity: 0, y: 8, scale: 0.92 }}
                            animate={{ opacity: 1, y: -10, scale: 1 }}
                            exit={{ opacity: 0, y: -26 }}
                            transition={{ duration: 0.45 }}
                            className="pointer-events-none absolute left-1/2 top-14 z-10 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#12372A] bg-[#FFC931] px-2.5 py-0.5 font-mono text-[11px] font-black text-[#12372A] shadow-sm"
                        >
                            {popup.text}
                        </motion.span>
                    )}
                </AnimatePresence>

                {/* Horn Soundwave */}
                {view.hornWaveX >= 0 && (
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-10 rounded-full border-2 border-[#FE551B] px-2 py-0.5 font-mono text-xs font-black text-[#FE551B]"
                        style={{
                            left: `${view.hornWaveX}%`,
                            transform: `translateY(${-view.y - 12}px)`,
                        }}
                    >
                        📣)))
                    </span>
                )}

                {/* Road */}
                <div className="absolute inset-x-0 bottom-0 h-10 bg-[#12372A]">
                    <div className="mt-4 flex gap-6" style={{ transform: `translateX(-${view.roadOffset}px)` }}>
                        {Array.from({ length: 14 }, (_, i) => (
                            <span key={i} className="h-1 w-6 shrink-0 rounded-full bg-[#FFC931]/75" />
                        ))}
                    </div>
                </div>

                {/* Shadow */}
                <div
                    aria-hidden="true"
                    className="absolute bottom-9 left-[12%] h-2 w-10 rounded-full bg-[#12372A]/20"
                    style={{ transform: `scale(${Math.max(0.4, 1 - view.y / 140)})` }}
                />

                {/* Scooter */}
                {/* Scooter */}
                <img
                    src="/images/scooter.png"
                    alt="Delivery scooter"
                    draggable={false}
                    className={`absolute bottom-9 left-[10%] h-12 w-16 object-contain ${view.overdriveTimer > 0
                            ? "drop-shadow-[0_0_12px_rgba(254,85,27,0.85)]"
                            : ""
                        }`}
                    style={{
                        transform: `translateY(${-view.y}px) scaleX(-1) rotate(${scooterTilt}deg)`,
                    }}
                />

                {/* Loot */}
                {!view.lootTaken && (
                    <span
                        className="absolute bottom-9 text-3xl leading-none"
                        style={{ left: `${view.lootX}%`, transform: `translateY(${-view.lootY}px)` }}
                    >
                        {LOOT_ITEMS[view.lootIdx]}
                    </span>
                )}

                {/* Obstacle */}
                <span className="absolute bottom-9 text-4xl leading-none" style={{ left: `${view.obsX}%` }}>
                    {activeObstacle.icon}
                </span>

                {/* Ready / Over Overlay */}
                {status !== "playing" && (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#FFF8E7]/92 px-5 text-center backdrop-blur-[2px]">
                        <span className="mb-1 rounded-full border border-[#12372A] bg-[#FFC931] px-2.5 py-0.5 font-mono text-[10px] font-black tracking-wide text-[#12372A]">
                            {status === "ready" ? "DELIVERY KALESH" : "KALESH OVER"}
                        </span>
                        <p className="text-lg font-black text-[#12372A]">
                            {status === "ready" ? "Kamzor dil wale hi khele..." : "Arre! Full kalesh ho gaya 😅"}
                        </p>
                        <p className="mt-1 max-w-[260px] text-xs font-semibold text-[#12372A]/75">
                            {status === "ready"
                                ? ""
                                : crashText}
                        </p>
                        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border-2 border-[#12372A] bg-[#12372A] px-4 py-1.5 text-xs font-bold text-white shadow-[0_3px_0_#FFC931]">
                            {status === "ready" ? "Start Kalesh →" : `Dobara khelo (${view.score} pts) ↻`}
                        </span>
                    </div>
                )}
            </div>

            {/* Action Controls Row */}
            <div className="mt-2.5 grid grid-cols-2 gap-2">
                <button
                    type="button"
                    onPointerDown={(e) => {
                        e.stopPropagation();
                        jump();
                    }}
                    className="rounded-2xl border-2 border-[#12372A] bg-[#FFC931] py-2.5 font-mono text-xs font-black text-[#12372A] shadow-[0_3px_0_#12372A] active:translate-y-0.5 active:shadow-none"
                >
                    ⬆️ JUMP (Space)
                </button>
                <button
                    type="button"
                    disabled={status === "playing" && !hornReady}
                    onPointerDown={(e) => {
                        e.stopPropagation();
                        triggerHorn();
                    }}
                    className="rounded-2xl border-2 border-[#12372A] bg-white py-2.5 font-mono text-xs font-black text-[#12372A] shadow-[0_3px_0_#12372A] disabled:opacity-50 active:translate-y-0.5 active:shadow-none"
                >
                    {status === "playing" && !hornReady
                        ? `📣 ${view.hornCooldown.toFixed(1)}s`
                        : "📣 HORN (H)"}
                </button>
            </div>
        </motion.div>
    );
}

export default function NotFound() {
    const path = usePathname();
    const reduce = useReducedMotion();
    const { badge, title, text } = path?.startsWith("/account") ? COPY.account : COPY.other;

    return (
        <main className="flex min-h-[100dvh] flex-col bg-[#FFF8E7] text-center text-[#12372A]">
            <div aria-hidden="true" className="flex border-b-2 border-[#12372A]/10">
                {Array.from({ length: 8 }, (_, i) => (
                    <motion.div
                        key={i}
                        className={`h-14 flex-1 origin-top rounded-b-full border-b-2 border-[#12372A]/15 ${i % 2 ? "bg-[#FFC931]" : "bg-[#12372A]"
                            }`}
                        initial={reduce ? false : { scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{ type: "spring", stiffness: 260, damping: 18, delay: i * 0.04 }}
                    />
                ))}
            </div>

            <div className="flex flex-1 flex-col items-center justify-center px-5 pb-10 pt-4">
                <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#12372A]/20 bg-white px-3 py-1 font-mono text-[11px] font-bold tracking-wider text-[#12372A] shadow-sm">
                    <span className="h-2 w-2 rounded-full bg-[#FFC931]" />
                    {badge}
                </span>

                <p className="text-4xl font-black tracking-tight">Beohari Mart</p>
                <p className="mt-0.5 text-sm font-semibold text-[#12372A]/70">
                    Apne Beohari ki apni dukaan
                </p>

                <h1 className="mt-4 max-w-sm text-2xl font-extrabold leading-tight tracking-tight">
                    {title}
                </h1>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#12372A]/75">
                    {text}
                </p>

                <DeliveryKaleshGame />

                <Link
                    href="/"
                    className="mt-2 w-full max-w-sm rounded-full border-2 border-[#12372A] bg-[#12372A] py-4 text-sm font-extrabold tracking-wide text-white shadow-[0_5px_0_#FFC931] transition-all hover:bg-[#194737] focus-visible:outline focus-visible:outline-4 focus-visible:outline-[#FFC931] active:translate-y-1 active:shadow-none"
                >
                    Saamaan dekhein →
                </Link>
            </div>
        </main>
    );
}