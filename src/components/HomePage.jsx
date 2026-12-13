import React, { useState, useEffect, useRef } from "react";
import Header from "./Header";
import Footer from "./Footer";
import PricingCards from "./PricingCards";
import {
  Lock,
  BookOpen,
  Upload,
  User,
  KeyRound,
  LogOut,
  Book,
  Briefcase,
  ArrowRight,
  Star,
  Download,
  Banknote,
} from "lucide-react";
import { useToast } from "./ToastContext";
import { useNavigate } from "react-router-dom";
import CrackerShotsEffect from "./celebration";
import AutoHangingBoard from "./hangingBoard";
import AdSenseAd from "./AdSenseAd";
import { RewardLeaderboard, RewardSteps, RewardStrip } from "./RewardBanners";
import { Link } from "react-router-dom";
import DiwaliCelebration from "./diwali";
const HomePage = ({
  isLoggedIn,
  user,
  onLoginClick,
  onLogin,
  onLogout,
  onSignUpClick,
  onPurchased,
  questionPapers,
}) => {
  const [activeHover, setActiveHover] = useState(null);

  const dropdownRef = useRef(null);
  const nav = useNavigate();
  const { addToast } = useToast();

  const [downloadCount, setDownloadCounts] = useState(0);
  const [papersLength, setPapersLength] = useState(0);
  const [showWelcome, setShowWelcome] = useState(() => {
    return !localStorage.getItem("welcomeShown");
  });

  useEffect(() => {
    if (showWelcome) {
      const timer = setTimeout(() => {
        setShowWelcome(false);
        localStorage.setItem("welcomeShown", "true");
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [showWelcome]);

  const handleQuestionPapers = () => {
    nav("/nit-kkr/question-papers");
  };
  const handleVerifyPapers = () => {
    nav("/nit-kkr-pyqs/verifypaper");
  };
  const handlePayouts = () => {
    nav("/nit-kkr-pyqs/payouts");
  };

  const handleContribute = () => {
    if (!isLoggedIn) {
      addToast("Please log in to Contribute", "error");
    } else {
      nav("/nit-kkr-pyqs/contribute");
    }
  };
  const handleiconclick = () => {
    if (dropdownRef.current) dropdownRef.current.classList.toggle("hidden");
  };
  useEffect(() => {
    const totalDownloads = questionPapers.reduce(
      (sum, paper) => sum + paper.downloads,
      0,
    );
    setDownloadCounts(totalDownloads);
    setPapersLength(questionPapers.length);
  }, [questionPapers]);

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-gradient-to-br from-indigo-50 via-purple-50 to-blue-50">
      <div className="absolute inset-0 z-0">
        <div className="absolute top-20 left-10 w-64 h-64 bg-blue-200/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-purple-200/30 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/3 w-40 h-40 bg-indigo-300/20 rounded-full blur-2xl"></div>
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "linear-gradient(to right, #6366f1 1px, transparent 1px), linear-gradient(to bottom, #6366f1 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        ></div>
      </div>
      <Header
        isLoggedIn={isLoggedIn}
        user={user}
        onLoginClick={onLoginClick}
        onLogin={onLogin}
        onLogout={onLogout}
        onSignUpClick={onSignUpClick}
      />
      <div
        className={`absolute inset-0 z-50  bg-indigo-600 flex items-center justify-center transition-opacity duration-1000 ease-in-out ${showWelcome ? "opacity-100" : "opacity-0 pointer-events-none"}`}
      >
        <div className="text-white text-4xl font-bold flex items-center">
          <span className="mr-3">NexSphere</span>
          <Book className="w-10 h-10" />
        </div>
      </div>

      <main className="flex-1 relative z-10 flex flex-col lg:flex-row px-8 py-12">
        <div
          className={`w-full lg:w-${user?.role === "admin" ? "6/10" : "1/2"} flex flex-col xl:pl-48 justify-center items-center lg:items-start space-y-8 mb-12 lg:mb-0`}
        >
          <div className={`text-center lg:text-left max-w-2xl}`}>
            <h2 className="text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent leading-tight">
              NIT KKR Previous Year Question Papers
            </h2>
            <p className="text-gray-600 text-lg mb-8">
              Access previous question papers and contribute to help fellow
              students excel in their academic journey.
            </p>

            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 lg:min-h-20">
              <button
                onClick={handleQuestionPapers}
                onMouseEnter={() => setActiveHover("papers")}
                onMouseLeave={() => setActiveHover(null)}
                className="relative cursor-pointer overflow-hidden bg-gradient-to-r from-indigo-500 to-indigo-700 text-white 
                px-6 py-4 rounded-xl shadow-lg hover:shadow-xl group transition-all duration-300"
              >
                <div className="flex items-center justify-center space-x-3 relative z-10">
                  <span className="font-semibold text-lg">
                    Browse Question Papers
                  </span>
                </div>
                <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                {/* {!isLoggedIn && (
                  <Lock className="absolute top-2 right-2 w-4 h-4 text-white/70" />
                )} */}
              </button>
              <button
                // onClick={handleQuestionPapers}
                className="relative overflow-hidden bg-white border-2 border-indigo-500 text-indigo-600 
                px-6 py-4 rounded-xl shadow-lg hover:shadow-xl group transition-all duration-300"
              >
                <Link
                  to="/nit-kkr/syllabus"
                  className=" w-full h-full inset-0 z-10"
                >
                  <div className="flex items-center justify-center space-x-3 relative z-10">
                    <span> </span>
                    <span className="font-semibold text-lg">
                      Browse Syllabus
                    </span>
                    <span> </span>
                  </div>
                  <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                  {/* {!isLoggedIn && (
                  <Lock className="absolute top-2 right-2 w-4 h-4 text-white/70" />
                )} */}
                </Link>
              </button>
              <button
                onClick={handleContribute}
                className="relative cursor-pointer overflow-hidden bg-gradient-to-r from-indigo-500 to-indigo-700 text-white 
                px-6 py-4 rounded-xl shadow-lg hover:shadow-xl group transition-all duration-300 hover:shadow-xl hover:to-blue-400"
              >
                <div className="flex items-center justify-center space-x-3 relative z-10">
                  <Upload className={`w-6 h-6 transition-all duration-300 `} />
                  <span className="font-semibold text-lg">
                    Contribute Papers
                  </span>
                </div>
                <div className="absolute inset-0 bg-indigo-500 opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                {/* {!isLoggedIn && (
                  <Lock className="absolute top-2 right-2 w-4 h-4 text-indigo-500/70" />
                )} */}
              </button>
              {user?.role === "admin" && (
                <>
                <button
                  onClick={handleVerifyPapers}
                  onMouseEnter={() => setActiveHover("special")}
                  onMouseLeave={() => setActiveHover(null)}
                  className="relative overflow-hidden not-md:w-full bg-gradient-to-r from-purple-300 via-purple-500 to-purple-700 text-white 
        px-6 py-4 rounded-xl shadow-lg hover:shadow-2xl group transition-all duration-300 w-80
        hover:scale-105 transform"
                >
                  <div className="flex items-center justify-center space-x-3 relative z-10">
                    <Star
                      className={`w-6 h-6 transition-all duration-300 ${activeHover === "special" ? "transform rotate-180" : ""}`}
                    />
                    <span className="font-semibold text-lg">Verify Papers</span>
                    <ArrowRight
                      className={`w-5 h-5 transition-all duration-300 opacity-0 ${activeHover === "special" ? "transform translate-x-1 opacity-100" : ""}`}
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-700 via-purple-500 to-purple-300 opacity-0 group-hover:opacity-30 transition-opacity duration-300"></div>
                  {/* {!isLoggedIn && (
                    <Lock className="absolute top-2 right-2 w-8 h-4 text-white/70" />
                  )} */}
                </button>
                <button
                  onClick={handlePayouts}
                  className="not-md:w-full bg-white text-purple-700 border border-purple-200 px-6 py-4 rounded-xl shadow-lg
        hover:shadow-2xl hover:bg-purple-50 transition-all duration-300 flex items-center justify-center space-x-3"
                >
                  <Banknote className="w-6 h-6" />
                  <span className="font-semibold text-lg">Rewards Admin</span>
                </button>
                </>
              )}
            </div>
            {/* Phones: the wide banner is ~2.5 screens down, so surface the offer right under the buttons. */}
            <RewardStrip
              isLoggedIn={isLoggedIn}
              onLoginClick={onLoginClick}
              className="mt-5 text-left lg:hidden"
            />
          </div>

          <div className="grid grid-cols-2 gap-6 max-w-lg mt-12">
            <div className="bg-white/80 backdrop-blur-sm p-5 rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300">
              <div className="flex items-center mb-2">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                  <Book className="w-5 h-5 text-blue-600" />
                </div>
                <span className="text-lg font-semibold text-gray-800">
                  {papersLength}
                </span>
              </div>
              <p className="text-gray-600 font-bold">Question Papers</p>
            </div>

            <div className="bg-white/80 backdrop-blur-sm p-5 rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300">
              <div className="flex items-center mb-2">
                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center mr-3">
                  <Download className="w-5 h-5 text-purple-600" />
                </div>
                <span className="text-lg font-semibold text-gray-800">
                  {downloadCount}
                </span>
              </div>
              <p className="text-gray-600 text-center font-bold">Downloads</p>
            </div>
          </div>
        </div>

        <div className="w-full lg:w-4/10 flex justify-center items-center">
          <div className="relative max-w-md w-full transition-all duration-500 hover:scale-105 transform-gpu">
            <div className="flex flex-col items-center justify-center h-full relative z-10">
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-8 mb-6 transform rotate-3 shadow-lg border border-white/30">
                <BookOpen className="w-20 h-20 text-black mb-2" />
              </div>
              <div className="text-center">
                <h3 className="text-2xl font-bold text-black mb-3">
                  Past Question Papers
                </h3>
                <p className="text-black/90 mb-6">
                  Prepare better with previous exam papers
                </p>
                <div className="flex justify-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-white/70"></div>
                  <div className="w-3 h-3 rounded-full bg-white/40"></div>
                  <div className="w-3 h-3 rounded-full bg-white/40"></div>
                </div>
              </div>
            </div>

            <div className="absolute top-4 right-4 w-16 h-16 rounded-lg bg-white/10 backdrop-blur-sm flex items-center justify-center">
              <Book className="w-8 h-8 text-black/70" />
            </div>
            <div className="absolute bottom-12 left-4 w-12 h-12 rounded-lg bg-white/10 backdrop-blur-sm flex items-center justify-center">
              <Upload className="w-6 h-6 text-white/70" />
            </div>

            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage:
                  "radial-gradient(circle, white 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            ></div>

            <div className="absolute -top-6 -right-6 w-24 h-24 bg-purple-100 rounded-xl shadow-lg transform rotate-12 -z-10"></div>
            <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-indigo-100 rounded-xl shadow-lg transform -rotate-12 -z-10"></div>
          </div>
        </div>
      </main>

      <section className="relative z-10 px-8 pb-12">
        <div className="max-w-5xl mx-auto">
          <RewardLeaderboard
            isLoggedIn={isLoggedIn}
            onLoginClick={onLoginClick}
            papersCount={questionPapers.length}
          />
        </div>
      </section>

      <section className="relative z-0 px-8 py-16  border-t border-indigo-100">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4 text-center">
            Why NIT KKR PYQs Exists
          </h2>
          <p className="text-gray-600 leading-relaxed mb-4">
            Before this site existed, finding a specific previous year question
            paper at NIT Kurukshetra usually meant scrolling through old
            WhatsApp groups, messaging seniors, or hoping a random Google Drive
            link still worked. Papers were scattered, often mislabeled, and
            rarely covered more than a semester or two. NIT KKR PYQs was built
            to fix that: a single, searchable place where any student, from any
            branch and any semester, can find the papers and syllabus they
            actually need.
          </p>
          <p className="text-gray-600 leading-relaxed mb-4">
            Every paper here is tagged with its subject, subject code, semester,
            year and exam type (Mid-1, Mid-2 or End-Semester), so you can filter
            down to exactly what you're preparing for instead of scrolling
            through unrelated results. Alongside papers, the{" "}
            <Link to="/nit-kkr/syllabus" className="text-indigo-600 underline">
              Syllabus section
            </Link>{" "}
            mirrors the official course structure course-by-course,
            unit-by-unit, with credit structure, textbooks and reference
            material, so you can cross-check exactly what a subject covers
            before an exam without digging through a PDF handbook.
          </p>
          <p className="text-gray-600 leading-relaxed">
            The collection grows because students contribute to it. If you have
            a paper this site doesn't yet have, you can{" "}
            <Link
              to="/nit-kkr-pyqs/contribute"
              className="text-indigo-600 underline"
            >
              upload it
            </Link>{" "}
            to help the next batch of students, the same way earlier
            contributors built the base collection you're browsing now. The
            project is free to use, run by students rather than an institution,
            and funded by whatever the{" "}
            <Link to="/nit-kkr/donate" className="text-indigo-600 underline">
              Donate page
            </Link>{" "}
            brings in to cover hosting and storage. You can read more about how
            it's built on the{" "}
            <Link
              to="/nit-kkr/tech-stack"
              className="text-indigo-600 underline"
            >
              Tech Stack page
            </Link>
            , or about the project itself on the{" "}
            <Link to="/nit-kkr/about" className="text-indigo-600 underline">
              About Us page
            </Link>
            .
          </p>
        </div>
      </section>
      <section className="relative z-0 px-8 py-12 border-t border-indigo-100">
        <div className="max-w-5xl mx-auto">
          <RewardSteps
            isLoggedIn={isLoggedIn}
            onLoginClick={onLoginClick}
            papersCount={questionPapers.length}
          />
        </div>
      </section>
      <section className="relative z-0 px-8 py-16 border-t border-indigo-100 bg-white/40">
        <div className="max-w-4xl mx-auto text-center mb-10">
          <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-3">
            Go Premium
          </h2>
          <p className="text-gray-600">
            Unlimited downloads and previews of every question paper, on
            whatever plan suits you.{" "}
            <Link to="/nit-kkr/pricing" className="text-indigo-600 underline">
              See full pricing details
            </Link>
            .
          </p>
        </div>
        <PricingCards
          isLoggedIn={isLoggedIn}
          user={user}
          onLoginClick={onLoginClick}
          onPurchased={onPurchased}
        />
      </section>
      <AdSenseAd />
      <Footer />
      {/* <CrackerShotsEffect/> */}
      
    </div>
  );
};

export default HomePage;
