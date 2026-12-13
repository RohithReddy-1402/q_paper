import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, BadgeCheck, Coins, Crown, Gift, Sparkles, Upload, Wallet, X } from "lucide-react";
import { PLANS } from "../services/payment";
import { useToast } from "./ToastContext";

/**
 * Promo banners for the contributor rewards programme ("upload a paper, earn
 * points, redeem for cash / Premium"). Four ad-style formats:
 *
 *   <RewardLeaderboard/>  wide hero banner        (home page)
 *   <RewardCard/>         rectangle / in-feed card (paper grid)
 *   <RewardStrip/>        slim dismissible bar    (top of listings)
 *   <RewardSteps/>        3-step explainer panel  (home page / preview)
 *
 * Every number shown comes from REWARD_FACTS below, which mirrors the backend
 * rule (back/config/rewards.config.js: 10 points per approved paper, 1 point =
 * ₹0.10) and the plan prices already used on the pricing page. Keep them in
 * sync if either changes. Nothing here promises more than the backend pays:
 * points are credited only once an admin approves the paper.
 */

const POINTS_PER_PAPER = 10;
const RUPEES_PER_POINT = 0.1;
const RUPEES_PER_PAPER = POINTS_PER_PAPER * RUPEES_PER_POINT; // ₹1
const CASH_MIN_RUPEES = 50; // smallest UPI payout option

const papersFor = (rupees) => Math.ceil(rupees / RUPEES_PER_PAPER);
const plan = (id) => PLANS.find((p) => p.id === id);

const MONTHLY_PAPERS = papersFor(plan("monthly").rawPrice);
const CASH_PAPERS = papersFor(CASH_MIN_RUPEES);

const REWARD_FACTS = {
  pointsPerPaper: POINTS_PER_PAPER,
  rupeesPerPaper: RUPEES_PER_PAPER,
  // "what N approved papers get you", cheapest first
  ladder: [
    { icon: Crown, label: "1 month Premium", papers: MONTHLY_PAPERS },
    { icon: Gift, label: "1 year Premium", papers: papersFor(plan("yearly").rawPrice) },
    { icon: Wallet, label: `₹${CASH_MIN_RUPEES} in your UPI`, papers: CASH_PAPERS },
    { icon: Sparkles, label: "Lifetime Premium", papers: papersFor(plan("lifetime").rawPrice) },
  ].sort((a, b) => a.papers - b.papers),
};

const DISMISS_KEY = "rewardStripDismissedAt";
const DISMISS_DAYS = 7;

/** Shared CTA logic: logged-out users are sent to log in, others to the upload form. */
function useContributeCta({ isLoggedIn, onLoginClick }) {
  const nav = useNavigate();
  const { addToast } = useToast();
  return () => {
    if (isLoggedIn) nav("/nit-kkr-pyqs/contribute");
    else {
      addToast("Log in to start earning rewards", "error");
      onLoginClick?.();
    }
  };
}

const ctaLabel = (isLoggedIn) => (isLoggedIn ? "Upload a paper" : "Log in & start earning");

/** The small "Rewards" tag every ad format carries, like an ad label. */
const Tag = ({ light }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
      light ? "bg-white/15 text-white/90" : "bg-indigo-50 text-indigo-600"
    }`}
  >
    <Coins className="h-3 w-3" /> Rewards
  </span>
);

/* ------------------------------------------------------------------ */
/* 1. Leaderboard — wide hero banner                                   */
/* ------------------------------------------------------------------ */
export function RewardLeaderboard({ isLoggedIn, onLoginClick, papersCount, className = "" }) {
  const onCta = useContributeCta({ isLoggedIn, onLoginClick });
  return (
    <aside
      aria-label="Contributor rewards"
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-purple-600 p-6 text-white shadow-lg sm:p-8 ${className}`}
    >
      <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-fuchsia-400/20 blur-3xl" />

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <Tag light />
          <h3 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">
            Got a paper we don&apos;t have? Get rewarded for it.
          </h3>
          <p className="mt-2 text-indigo-100">
            Earn <b className="text-white">{REWARD_FACTS.pointsPerPaper} points (₹{REWARD_FACTS.rupeesPerPaper})</b>{" "}
            for every paper we approve. Redeem them for UPI cash or Premium plans — pick your subject and the
            details fill themselves.
          </p>
          {papersCount > 0 && (
            <p className="mt-3 flex items-center gap-1.5 text-sm text-indigo-100">
              <BadgeCheck className="h-4 w-4" />
              {papersCount}+ papers already shared by students
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-col items-stretch gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end">
          <button
            onClick={onCta}
            className="group inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-indigo-700 shadow-md transition hover:shadow-xl"
          >
            <Upload className="h-5 w-5" />
            {ctaLabel(isLoggedIn)}
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </button>
          <Link to="/nit-kkr/pricing" className="text-center text-sm text-indigo-100 underline-offset-2 hover:underline">
            See what you can redeem
          </Link>
        </div>
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Card — rectangle / in-feed                                       */
/* ------------------------------------------------------------------ */
export function RewardCard({ isLoggedIn, onLoginClick, className = "" }) {
  const onCta = useContributeCta({ isLoggedIn, onLoginClick });
  return (
    <aside
      aria-label="Contributor rewards"
      className={`flex flex-col overflow-hidden rounded-lg bg-white shadow ring-1 ring-indigo-100 ${className}`}
    >
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-4 text-white">
        <Tag light />
        <h3 className="mt-2 text-lg font-bold leading-snug">Turn old papers into rewards</h3>
        <p className="text-sm text-indigo-100">
          {REWARD_FACTS.pointsPerPaper} points (₹{REWARD_FACTS.rupeesPerPaper}) per approved paper
        </p>
      </div>

      <ul className="flex-1 divide-y divide-gray-100 px-5 text-sm">
        {REWARD_FACTS.ladder.map(({ icon: Icon, label, papers }) => (
          <li key={label} className="flex items-center justify-between py-2.5">
            <span className="flex items-center gap-2 text-gray-700">
              <Icon className="h-4 w-4 text-indigo-500" />
              {label}
            </span>
            <span className="font-semibold text-gray-900">{papers} papers</span>
          </li>
        ))}
      </ul>

      <div className="px-5 pb-5 pt-3">
        <button
          onClick={onCta}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white transition hover:bg-indigo-700"
        >
          <Upload className="h-4 w-4" />
          {ctaLabel(isLoggedIn)}
        </button>
        <p className="mt-2 text-center text-[11px] text-gray-400">Points are credited after an admin approves the paper.</p>
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Strip — slim, dismissible                                        */
/* ------------------------------------------------------------------ */
const isStripDismissed = () => {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY));
    return at > 0 && Date.now() - at < DISMISS_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
};

export function RewardStrip({ isLoggedIn, onLoginClick, className = "", persistDismiss = true }) {
  const onCta = useContributeCta({ isLoggedIn, onLoginClick });
  const [hidden, setHidden] = useState(() => persistDismiss && isStripDismissed());
  if (hidden) return null;

  const dismiss = () => {
    setHidden(true);
    if (!persistDismiss) return;
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* private mode — dismissal just lasts for this view */
    }
  };

  return (
    <aside
      aria-label="Contributor rewards"
      className={`flex items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 ${className}`}
    >
      <Coins className="hidden h-5 w-5 shrink-0 text-indigo-600 sm:block" />
      <p className="flex-1 text-sm text-indigo-900">
        <b>Have a paper we&apos;re missing?</b> Upload it and earn {REWARD_FACTS.pointsPerPaper} points (₹
        {REWARD_FACTS.rupeesPerPaper}) once it&apos;s approved — redeem for cash or Premium.
      </p>
      <button
        onClick={onCta}
        className="shrink-0 whitespace-nowrap rounded-lg bg-indigo-600 px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
      >
        {isLoggedIn ? "Upload" : "Log in"} <ArrowRight className="ml-0.5 inline h-3.5 w-3.5" />
      </button>
      <button onClick={dismiss} aria-label="Dismiss" className="shrink-0 rounded p-1 text-indigo-400 hover:bg-indigo-100 hover:text-indigo-700">
        <X className="h-4 w-4" />
      </button>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Steps — how it works                                             */
/* ------------------------------------------------------------------ */
const STEPS = [
  { icon: Upload, title: "Upload a paper", body: "Pick the subject — code, title and semester fill in for you. Add the year and exam type, attach the PDF." },
  { icon: BadgeCheck, title: "We review it", body: `An admin checks it. Once approved you get ${REWARD_FACTS.pointsPerPaper} points; bonus points are possible for recent or hard-to-find papers.` },
  { icon: Wallet, title: "Redeem", body: "Cash out to UPI or swap points for a Premium plan — for yourself or a friend — from your profile." },
];

export function RewardSteps({ isLoggedIn, onLoginClick, papersCount, className = "" }) {
  const onCta = useContributeCta({ isLoggedIn, onLoginClick });
  return (
    <aside aria-label="How contributor rewards work" className={`rounded-2xl bg-white p-6 shadow ring-1 ring-indigo-100 sm:p-8 ${className}`}>
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Tag />
          <h3 className="mt-2 text-xl font-bold text-gray-900 sm:text-2xl">Help the next batch. Get something back.</h3>
        </div>
        {papersCount > 0 && <p className="text-sm text-gray-500">{papersCount}+ papers shared by students so far</p>}
      </div>

      <ol className="mt-6 grid gap-4 sm:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, body }, i) => (
          <li key={title} className="relative rounded-xl bg-indigo-50/60 p-4">
            <span className="absolute right-3 top-3 font-mono text-xs font-semibold text-indigo-300">0{i + 1}</span>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Icon className="h-5 w-5" />
            </span>
            <p className="mt-3 font-semibold text-gray-900">{title}</p>
            <p className="mt-1 text-sm leading-relaxed text-gray-600">{body}</p>
          </li>
        ))}
      </ol>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          onClick={onCta}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white transition hover:bg-indigo-700"
        >
          <Upload className="h-4 w-4" />
          {ctaLabel(isLoggedIn)}
        </button>
        <p className="text-sm text-gray-500">
          {MONTHLY_PAPERS} approved papers = 1 month Premium · {CASH_PAPERS} = ₹{CASH_MIN_RUPEES} UPI
        </p>
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Paper block — looks like a paper card, for phone feeds           */
/* ------------------------------------------------------------------ */
const BLOCK_COPY = [
  { title: `Upload a paper, earn ${POINTS_PER_PAPER} points`, sub: `₹${RUPEES_PER_PAPER} for every paper we approve` },
  { title: `${MONTHLY_PAPERS} approved papers = 1 month Premium`, sub: "Redeem points for a plan — for you or a friend" },
  { title: "Have a paper we're missing?", sub: "Pick the subject — the details fill themselves" },
  { title: `${CASH_PAPERS} approved papers = ₹${CASH_MIN_RUPEES} in your UPI`, sub: "Cash out any time from your profile" },
  { title: "Your old papers can earn you Premium", sub: "Share one and help the next batch" },
];

/** Same shell as a paper card (icon box, headline, grey footer) so it sits naturally in the list. */
export function RewardPaperBlock({ variant = 0, isLoggedIn, onLoginClick, className = "" }) {
  const onCta = useContributeCta({ isLoggedIn, onLoginClick });
  const { title, sub } = BLOCK_COPY[variant % BLOCK_COPY.length];
  return (
    <aside aria-label="Contributor rewards" className={`overflow-hidden rounded-lg bg-white shadow ${className}`}>
      <div className="p-5">
        <div className="flex items-center">
          <div className="flex-shrink-0 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 p-3">
            <Coins className="h-6 w-6 text-white" />
          </div>
          <div className="ml-5 w-0 flex-1">
            <p className="truncate text-sm font-medium text-gray-500">
              Rewards <span className="text-xl font-bold text-black">- -</span> ₹{RUPEES_PER_PAPER} per approved paper
            </p>
            <p className="text-lg font-medium leading-snug text-gray-900">{title}</p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 bg-gray-50 px-5 py-3">
        <p className="text-sm text-gray-500">{sub}</p>
        <button
          onClick={onCta}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          <Upload className="h-4 w-4" />
          {isLoggedIn ? "Upload" : "Log in"}
        </button>
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Rail — tall side banner for the empty margins on wide screens    */
/* ------------------------------------------------------------------ */
export function RewardRail({ side = "left", isLoggedIn, onLoginClick, className = "" }) {
  const onCta = useContributeCta({ isLoggedIn, onLoginClick });
  const cta = (
    <button
      onClick={onCta}
      className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
    >
      <Upload className="h-4 w-4" />
      {isLoggedIn ? "Upload a paper" : "Log in & earn"}
    </button>
  );

  return (
    <aside aria-label="Contributor rewards" className={`sticky top-6 overflow-hidden rounded-xl bg-white shadow ring-1 ring-indigo-100 ${className}`}>
      {side === "left" ? (
        <>
          <div className="bg-gradient-to-b from-indigo-600 to-purple-600 px-4 py-5 text-white">
            <Tag light />
            <p className="mt-3 text-3xl font-extrabold leading-none">₹{RUPEES_PER_PAPER}</p>
            <p className="mt-1 text-sm text-indigo-100">for every paper we approve ({POINTS_PER_PAPER} points)</p>
          </div>
          <ul className="divide-y divide-gray-100 px-4 text-sm">
            {REWARD_FACTS.ladder.map(({ icon: Icon, label, papers }) => (
              <li key={label} className="py-3">
                <span className="flex items-center gap-1.5 font-medium text-gray-800">
                  <Icon className="h-4 w-4 shrink-0 text-indigo-500" />
                  {label}
                </span>
                <span className="ml-5.5 block text-xs text-gray-500">{papers} approved papers</span>
              </li>
            ))}
          </ul>
          <div className="px-4 pb-4">{cta}</div>
        </>
      ) : (
        <>
          <div className="px-4 pt-5">
            <Tag />
            <p className="mt-3 text-lg font-bold leading-snug text-gray-900">Missing a paper? Add it.</p>
          </div>
          <ol className="mt-3 space-y-3 px-4 text-sm">
            {STEPS.map(({ icon: Icon, title }, i) => (
              <li key={title} className="flex items-center gap-2.5">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-indigo-600 text-white">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-gray-700">
                  <b className="text-gray-900">{i + 1}.</b> {title}
                </span>
              </li>
            ))}
          </ol>
          <p className="mx-4 mt-4 rounded-lg bg-indigo-50 px-3 py-2 text-xs leading-relaxed text-indigo-900">
            Pick the subject and the details fill themselves. Points arrive once an admin approves it.
          </p>
          <div className="px-4 pb-4">{cta}</div>
        </>
      )}
    </aside>
  );
}
