import React, { useState, useEffect, useCallback, lazy, Suspense } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  Navigate,
} from "react-router-dom";
const Home = lazy(() => import("./components/HomePage"));
const QuestionPapersInterface = lazy(
  () => import("./components/QuestionPaper"),
);
const LoginModal = lazy(() => import("./components/Login"));
const ForgotPassword = lazy(() => import("./components/ForgotPass"));
const Loading = lazy(() => import("./components/Loading"));
const ContributeModal = lazy(() => import("./components/ContributeModal"));
const SyllabusPage = lazy(() => import("./components/test"));
const Syllabus = lazy(() => import("./components/Syllabus"));
const BranchSemester = lazy(() => import("./components/BranchSemester"));
const BranchList = lazy(() => import("./components/BranchList"));
const BranchDetail = lazy(() => import("./components/BranchDetail"));
const QuestionPapersVerification = lazy(
  () => import("./components/tobeVerifed"),
);
const Donate = lazy(() => import("./components/donate"));
const ContactPage = lazy(() => import("./components/contactPage"));
const Loginpage = lazy(() => import("./components/TerminalMode"));
const AboutUs = lazy(() => import("./components/AboutUs"));
const TechStack = lazy(() => import("./components/TechStack"));
const PrivacyPolicy = lazy(() => import("./components/PrivacyPolicy"));
const NotFound = lazy(() => import("./components/NotFound"));
const EmailVerification = lazy(() => import("./components/EmailVerification"));
const VerifyEmailNotice = lazy(() => import("./components/VerifyEmailNotice"));
const Pricing = lazy(() => import("./components/Pricing"));
const Profile = lazy(() => import("./components/profile/Profile"));
const NotificationsPage = lazy(() => import("./components/notifications/NotificationsPage"));
const AdminPayouts = lazy(() => import("./components/profile/AdminPayouts"));
// const Campus3D = lazy(() => import("./components/campus/Campus3D"));
const RewardBannersPreview = lazy(() => import("./components/RewardBannersPreview"));
import { ToastProvider, useToast } from "./components/ToastContext";
import { apiFetch, clearToken } from "./services/api";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { Helmet, HelmetProvider } from "react-helmet-async";
import { Analytics } from "@vercel/analytics/react";
import DiwaliCelebration from "./components/diwali";

function App_main() {
  const [isLoginModalOpen, setLoginModalOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  // False until the first /auth/check settles, so gated pages can tell
  // "still restoring the session" apart from "logged out".
  const [authChecked, setAuthChecked] = useState(false);
  const [isSignUpPageOpen, setSignUpPageOpen] = useState(false);
  const [isForgotPass, setIsForgotPass] = useState(false);
  const [isLoad, setIsLoad] = useState(false);
  const { addToast } = useToast();
  const [papersLength, setPapersLength] = useState(0);
  const [downloadCount, setDownloadCounts] = useState(0);
  const [questionPapers, setQuestionPapers] = useState([]);
  const [mode, setMode] = useState(null);
  // Unverified-email screen: opened after signup (emailVerified: false) or a
  // login blocked with 403 EMAIL_NOT_VERIFIED.
  const [verifyNotice, setVerifyNotice] = useState({
    open: false,
    email: "",
    reason: "signup",
  });
  const checkAuth = useCallback(async () => {
    try {
      const response = await apiFetch("/auth/check", { method: "GET" });
      if (!response.ok) {
        // apiFetch already cleared the token on 401
        setIsLoggedIn(false);
        setUser(null);
        return;
      }
      const data = await response.json();
      if (!data?.user) {
        setIsLoggedIn(false);
        setUser(null);
        return;
      }
      setUser({
        id: data.user.id,
        avatarUrl: data.user.avatarUrl,
        email: data.user.email,
        name: data.user.name,
        role: data.user.role,
        premium: data.user.premium,
        subscription: data.user.subscription,
        freeQuotaUsed: data.user.freeQuotaUsed,
      });
      setIsLoggedIn(true);
    } catch (err) {
      console.error("Auth check failed:", err);
      setIsLoggedIn(false);
      setUser(null);
    } finally {
      setAuthChecked(true);
    }
  }, []);
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);
  useEffect(() => {
    async function fetchPapers() {
      try {
        const res = await fetch(`${import.meta.env.VITE_BACKEND_ENDPOINT}/papers`);
        if (!res.ok) throw new Error("Failed to fetch papers");
        const data = await res.json();
        setQuestionPapers(data);
      } catch (err) {
        console.error("Error fetching papers:", err);
      } finally {
      }
    }
    fetchPapers();
  }, []);
  const handleLoginPage = () => {
    setSignUpPageOpen(false);
    setLoginModalOpen(true);
  };
  const handleSignUpPage = () => {
    setSignUpPageOpen(true);
    setLoginModalOpen(true);
  };
  const handleLoading = () => {
    setIsLoad(true);
  };
  const handleForgotPass = () => {
    setLoginModalOpen(false);
    setSignUpPageOpen(false);
    setIsForgotPass(true);
  };
  const handleNeedsVerification = (email, reason = "signup") => {
    setLoginModalOpen(false);
    setSignUpPageOpen(false);
    setVerifyNotice({ open: true, email, reason });
  };
  const handleVerified = () => {
    setVerifyNotice((prev) => ({ ...prev, open: false }));
    // The account is verified now; refresh whatever the session knows.
    checkAuth();
  };
  const handlePurchased = () => {
    // Subscription just activated server-side; refresh so the header/quota
    // reflect the new plan without a full reload.
    addToast("Welcome to Premium! Your plan is now active.", "success");
    checkAuth();
  };
  const handleLogin = (userData) => {
    setUser(userData);
    setIsLoggedIn(true);

    setLoginModalOpen(false);
    // Login responses only carry email/name; pull role, plan and avatar too.
    checkAuth();
  };

  const handleLogout = async () => {
    addToast("Logout Successful", "success");
    setUser(null);
    setIsLoggedIn(false);
    // Logout is now client-side: drop the stored token.
    clearToken();
    // Best-effort clear of the legacy cookie (not required).
    try {
      await fetch(`${import.meta.env.VITE_BACKEND_ENDPOINT}/logout`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
    } catch {
      /* ignore */
    }
  };
  return (
    <ToastProvider>
      <BrowserRouter>
        <Suspense
          fallback={
            <div className="min-h-screen flex items-center justify-center bg-white">
              <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
            </div>
          }
        >
        <Routes>
          <Route path="/" element={<Navigate to="/nit-kkr-pyqs" replace />} />
          <Route
            path="/nit-kkr-pyqs"
            element={
              <Home
                isLoggedIn={isLoggedIn}
                onLoginClick={handleLoginPage}
                user={user}
                onLogin={handleLogin}
                onLogout={handleLogout}
                onSignUpClick={handleSignUpPage}
                onPurchased={handlePurchased}
                papersLength={papersLength}
                downloadCount={downloadCount}
                questionPapers={questionPapers}
              />
            }
          />
          <Route
            path="/nit-kkr/question-papers"
            element={
              <QuestionPapersInterface
                isLoggedIn={isLoggedIn}
                user={user}
                onLoginClick={handleLoginPage}
                onLogout={handleLogout}
                onLoadClose={() => setIsLoad(false)}
                isLoading={handleLoading}
                setDownloadCounts={setDownloadCounts}
                setPapersLength={setPapersLength}
                questionPapers={questionPapers}
              />
            }
          />
          <Route
            path="/nit-kkr/pricing"
            element={
              <Pricing
                isLoggedIn={isLoggedIn}
                user={user}
                onLoginClick={handleLoginPage}
                onLogin={handleLogin}
                onLogout={handleLogout}
                onSignUpClick={handleSignUpPage}
                onPurchased={handlePurchased}
              />
            }
          />
          <Route
            path="/nit-kkr-pyqs/contribute"
            element={
              <ContributeModal
                user={user}
                isLoading={handleLoading}
                questionPapers={questionPapers}
                onLoadClose={() => setIsLoad(false)}
              />
            }
          />
          <Route path="/nit-kkr/syllabus" element={<Syllabus isLoggedIn={isLoggedIn}
                user={user}
                onLoginClick={handleLoginPage}
                onLogout={handleLogout}
                onLoadClose={() => setIsLoad(false)}
                isLoading={handleLoading}
                setDownloadCounts={setDownloadCounts}
                setPapersLength={setPapersLength}
                questionPapers={questionPapers} />} />
          <Route
            path="/nit-kkr-pyqs/verifypaper"
            element={
              <QuestionPapersVerification
                user={user}
                authChecked={authChecked}
                isLoading={handleLoading}
                onLoadClose={() => setIsLoad(false)}
              />
            }
          />
          <Route
            path="/nit-kkr/profile"
            element={
              <Profile
                isLoggedIn={isLoggedIn}
                authChecked={authChecked}
                user={user}
                onLoginClick={handleLoginPage}
                onLogin={handleLogin}
                onLogout={handleLogout}
                onSignUpClick={handleSignUpPage}
                onProfileChanged={checkAuth}
              />
            }
          />
          <Route
            path="/nit-kkr-pyqs/payouts"
            element={<AdminPayouts user={user} authChecked={authChecked} />}
          />
          <Route
            path="/nit-kkr/notifications"
            element={
              <NotificationsPage
                isLoggedIn={isLoggedIn}
                user={user}
                onLoginClick={handleLoginPage}
                onLogin={handleLogin}
                onLogout={handleLogout}
                onSignUpClick={handleSignUpPage}
              />
            }
          />
          {/* <Route path="/nit-kkr/campus" element={<Campus3D />} /> */}
          {import.meta.env.DEV && (
            <Route
              path="/nit-kkr-pyqs/banners"
              element={
                <RewardBannersPreview
                  isLoggedIn={isLoggedIn}
                  onLoginClick={handleLoginPage}
                  papersCount={questionPapers.length}
                />
              }
            />
          )}
          <Route path="/nit-kkr/contact" element={<ContactPage />} />
          <Route path="/nit-kkr/donate" element={<Donate />} />
          <Route
            path="/nit-kkr-pyqs/login"
            element={<Loginpage Mode={mode} />}
          />
          {/* <Route path="/nit-kkr/syllabus/course/rapc-203" element={<SyllabusPage />} /> */}
          <Route path="/nit-kkr/syllabus/course/:code" element={<SyllabusPage />} />
          <Route path="/nit-kkr/syllabus/branch" element={<BranchList />} />
          <Route
            path="/nit-kkr/syllabus/branch/:branchSlug"
            element={<BranchDetail />}
          />
          <Route
            path="/nit-kkr/syllabus/branch/:branchSlug/semester/:semNumber"
            element={<BranchSemester />}
          />
          <Route path="/nit-kkr/about" element={<AboutUs />} />
          <Route path="/nit-kkr/tech-stack" element={<TechStack />} />
          <Route path="/nit-kkr/privacy-policy" element={<PrivacyPolicy />} />
          {/* Where the backend redirects after validating the emailed link. */}
          <Route path="/email-verification" element={<EmailVerification />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Analytics />
        <Loading isLoadingOpen={isLoad} />
        <LoginModal
          isOpen={isLoginModalOpen}
          onClose={() => setLoginModalOpen(false)}
          onLogin={handleLogin}
          isSignUpOpen={isSignUpPageOpen}
          setForgotPass={handleForgotPass}
          onLoadClose={() => setIsLoad(false)}
          isLoading={handleLoading}
          onNeedsVerification={handleNeedsVerification}
        />
        <VerifyEmailNotice
          isOpen={verifyNotice.open}
          email={verifyNotice.email}
          reason={verifyNotice.reason}
          onClose={() => setVerifyNotice((prev) => ({ ...prev, open: false }))}
          onVerified={handleVerified}
        />
        <ForgotPassword
          isForgotOpen={isForgotPass}
          onForgotClose={() => setIsForgotPass(false)}
          onLoadClose={() => setIsLoad(false)}
          isLoading={handleLoading}
          onLogin={handleLogin}
        />
        </Suspense>
      </BrowserRouter>
    </ToastProvider>
  );
}
const App = () => {
  return (
    <ToastProvider>
      <GoogleOAuthProvider clientId="339051675114-aaha2bnjsut4rat31u31c72rrl916elu.apps.googleusercontent.com">
        <HelmetProvider>
          <Helmet>
            <title>NIT KKR Previous Papers</title>
            <meta
              name="description"
              content="Access Previous Papers (PYQs) of NIT Kurukshetra , To Work and acheive the best Grade in your exams ."
            />
            <meta
              name="keywords"
              content="QPaper, past papers, exam prep, CBSE, SSC, study materials,students,NIT KKR, NIT Kurukshetra, NIT previous papers,NIT KKR Question Papers, NIT Kurukshetra Question Papers,nit kkr pyqs,pyqs,nitkkr pyqs, nitkkr papers,nit kkr papers"
            />
          </Helmet>
        </HelmetProvider>

        <App_main />
      </GoogleOAuthProvider>
      <DiwaliCelebration  />
    </ToastProvider>
  );
};
export default App;
