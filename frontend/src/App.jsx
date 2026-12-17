import { lazy, useEffect, useState } from "react";
import { Route, Routes, useNavigate } from "react-router-dom";
import {
  createPackage,
  deletePackage,
  fetchCategories,
  fetchDistros,
  fetchPackages,
  updatePackage,
} from "./api.js";
import { readSavedDistro, saveDistro } from "./helpers.js";
import { useAuth } from "./auth/AuthContext.jsx";
import ProtectedRoute from "./auth/ProtectedRoute.jsx";
import Layout from "./components/Layout.jsx";
import PackagesPage from "./pages/PackagesPage.jsx";
import PackageDetailPage from "./pages/PackageDetailPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";

// The other pages are downloaded only when someone opens them,
// so the first page loads faster.
const DistrosPage = lazy(() => import("./pages/DistrosPage.jsx"));
const DistroDetailPage = lazy(() => import("./pages/DistroDetailPage.jsx"));
const CustomizePage = lazy(() => import("./pages/CustomizePage.jsx"));
const SetupPage = lazy(() => import("./pages/SetupPage.jsx"));
const GalleryPage = lazy(() => import("./pages/GalleryPage.jsx"));
const LearnPage = lazy(() => import("./pages/LearnPage.jsx"));
const GuidePage = lazy(() => import("./pages/GuidePage.jsx"));
const QuizPage = lazy(() => import("./pages/QuizPage.jsx"));
const AboutPage = lazy(() => import("./pages/AboutPage.jsx"));
const ProfilePage = lazy(() => import("./pages/ProfilePage.jsx"));
const DonatePage = lazy(() => import("./pages/DonatePage.jsx"));
const TermsPage = lazy(() => import("./pages/TermsPage.jsx"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage.jsx"));

export default function App() {
  const { user, checking } = useAuth();
  const userId = user ? user.id : null;
  const [packages, setPackages] = useState([]);
  // the id of the user whose packages are in the state
  const [packagesOf, setPackagesOf] = useState(null);
  const [distros, setDistros] = useState([]);
  const [categories, setCategories] = useState([]);
  const [publicLoading, setPublicLoading] = useState(true);
  // the free hosting puts the server to sleep, the first request can take a minute
  const [waking, setWaking] = useState(false);
  const [error, setError] = useState(null);
  const [distroId, setDistroId] = useState(readSavedDistro);
  // a new number loads the data again (the "Try again" button)
  const [reloadKey, setReloadKey] = useState(0);
  const navigate = useNavigate();

  // distros and categories are public, they are loaded once
  useEffect(() => {
    let ignore = false; // skip updates after unmount
    // if the server does not answer in 4 seconds, the visitor is told why
    const slowTimer = setTimeout(() => setWaking(true), 4000);

    async function load() {
      try {
        // the two requests start at the same time
        const [distroData, categoryData] = await Promise.all([fetchDistros(), fetchCategories()]);
        if (!ignore) {
          setDistros(distroData);
          setCategories(categoryData);
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        clearTimeout(slowTimer);
        if (!ignore) {
          setPublicLoading(false);
          setWaking(false);
        }
      }
    }

    load();
    return () => {
      ignore = true;
      clearTimeout(slowTimer);
    };
  }, [reloadKey]);

  // the packages belong to the user: they are loaded after login, again for every user
  useEffect(() => {
    if (userId === null) return;
    let ignore = false;

    async function load() {
      try {
        const data = await fetchPackages();
        if (!ignore) {
          setPackages(data);
          setPackagesOf(userId);
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [userId, reloadKey]);

  function handleRetry() {
    setError(null);
    setReloadKey(reloadKey + 1);
  }

  // the error goes to the form, so it can show it
  async function handleAdd(data) {
    const created = await createPackage(data);
    setPackages((prev) => [...prev, created]);
  }

  // used by the edit form on the detail page, it also throws the error to the form
  async function handleEdit(id, changes) {
    const updated = await updatePackage(id, changes);
    setPackages((prev) => prev.map((p) => (p.id === id ? updated : p)));
    return updated;
  }

  async function handleToggle(id) {
    const pkg = packages.find((p) => p.id === id);
    // the checkbox changes at once, without waiting for the server
    setPackages((prev) => prev.map((p) => (p.id === id ? { ...p, selected: !pkg.selected } : p)));
    try {
      const updated = await updatePackage(id, { selected: !pkg.selected });
      setPackages((prev) => prev.map((p) => (p.id === id ? updated : p)));
      setError(null);
    } catch (err) {
      // the server said no, so the old value comes back
      setPackages((prev) => prev.map((p) => (p.id === id ? pkg : p)));
      setError(err.message);
    }
  }

  // returns true if it worked, the detail page goes back to the feed only then
  async function handleDelete(id) {
    try {
      await deletePackage(id);
      setPackages((prev) => prev.filter((p) => p.id !== id));
      setError(null);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  // used by the Customize page
  async function handleSelectNames(names) {
    const toSelect = packages.filter((p) => names.includes(p.name) && !p.selected);
    try {
      for (const pkg of toSelect) {
        const updated = await updatePackage(pkg.id, { selected: true });
        setPackages((prev) => prev.map((p) => (p.id === pkg.id ? updated : p)));
      }
      navigate("/setup");
    } catch (err) {
      setError(err.message);
    }
  }

  function handleChooseDistro(id) {
    setDistroId(id);
    saveDistro(id);
    navigate("/");
  }

  // on My Setup the page stays the same
  function handleChangeDistro(id) {
    setDistroId(id);
    saveDistro(id);
  }

  // used by the profile page: everything out of My Setup
  async function handleClearSetup() {
    const toClear = packages.filter((p) => p.selected);
    try {
      for (const pkg of toClear) {
        const updated = await updatePackage(pkg.id, { selected: false });
        setPackages((prev) => prev.map((p) => (p.id === pkg.id ? updated : p)));
      }
    } catch (err) {
      setError(err.message);
    }
  }

  // derived values, not state
  // the packages of another user (after logout and login) are never shown
  const myPackages = userId !== null && packagesOf === userId ? packages : [];
  const loading = publicLoading || (userId !== null && packagesOf !== userId && !error);
  const selectedCount = myPackages.filter((p) => p.selected).length;
  const distro = distros.find((d) => d.id === distroId);

  return (
    <Routes>
      <Route
        element={
          <Layout
            total={myPackages.length}
            selected={selectedCount}
            error={error}
            waking={waking}
            onRetry={handleRetry}
          />
        }
      >
        {/* public pages */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/distros"
          element={
            <DistrosPage distros={distros} distroId={distroId} onChoose={handleChooseDistro} />
          }
        />
        <Route
          path="/distros/:id"
          element={
            <DistroDetailPage
              packages={myPackages}
              distroId={distroId}
              onChoose={handleChooseDistro}
            />
          }
        />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/learn" element={<LearnPage packages={myPackages} />} />
        <Route path="/learn/:slug" element={<GuidePage />} />
        <Route
          path="/quiz"
          element={<QuizPage distros={distros} onChoose={handleChooseDistro} />}
        />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/donate" element={<DonatePage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />

        {/* the home page: the feed for a logged in user, the presentation for a visitor */}
        <Route
          path="/"
          element={
            checking ? (
              <p className="info" data-testid="loading">
                Checking your session...
              </p>
            ) : user ? (
              <PackagesPage
                packages={myPackages}
                distros={distros}
                categories={categories}
                distro={distro}
                loading={loading}
                onChooseDistro={handleChooseDistro}
                onAdd={handleAdd}
                onToggle={handleToggle}
                onDelete={handleDelete}
              />
            ) : (
              <HomePage distros={distros} />
            )
          }
        />

        {/* private pages: only for logged in users */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/packages/:id"
            element={
              <PackageDetailPage
                distros={distros}
                packages={myPackages}
                categories={categories}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            }
          />
          <Route
            path="/customize"
            element={
              <CustomizePage
                packages={myPackages}
                distro={distro}
                onSelectNames={handleSelectNames}
              />
            }
          />
          <Route
            path="/setup"
            element={
              <SetupPage
                packages={myPackages}
                distros={distros}
                distro={distro}
                onChangeDistro={handleChangeDistro}
                onToggle={handleToggle}
              />
            }
          />
          <Route
            path="/profile"
            element={
              <ProfilePage
                packages={myPackages}
                distro={distro}
                onClearSetup={handleClearSetup}
              />
            }
          />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
