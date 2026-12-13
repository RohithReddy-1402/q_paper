import { RewardCard, RewardLeaderboard, RewardSteps, RewardStrip } from "./RewardBanners";

/** Dev-only gallery of every reward-banner format: /nit-kkr-pyqs/banners */
const Block = ({ title, note, children }) => (
  <section className="mb-12">
    <h2 className="text-lg font-bold text-gray-900">{title}</h2>
    <p className="mb-4 text-sm text-gray-500">{note}</p>
    {children}
  </section>
);

export default function RewardBannersPreview({ isLoggedIn, onLoginClick, papersCount }) {
  const common = { isLoggedIn, onLoginClick, papersCount };
  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-1 text-2xl font-bold">Reward banners — preview</h1>
        <p className="mb-10 text-sm text-gray-500">
          Dev-only page. Showing as a {isLoggedIn ? "logged-in" : "logged-out"} visitor
          {papersCount ? ` · ${papersCount} papers loaded from /papers` : ""}.
        </p>

        <Block title="1 · Leaderboard (wide)" note="Home page, directly under the hero.">
          <RewardLeaderboard {...common} />
        </Block>

        <Block title="2 · Card (rectangle / in-feed)" note="Sits in the paper grid after the 6th paper, same size as a paper card.">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <RewardCard {...common} />
          </div>
        </Block>

        <Block title="3 · Strip (slim, dismissible)" note="Top of the papers list. The × hides it for 7 days (stored in localStorage).">
          <RewardStrip {...common} persistDismiss={false} />
        </Block>

        <Block title="4 · Steps (how it works)" note="Home page, further down, for people who want the details.">
          <RewardSteps {...common} />
        </Block>
      </div>
    </div>
  );
}
