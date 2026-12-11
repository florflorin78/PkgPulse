import { useEffect, useState } from "react";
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
import DistrosPage from "./pages/DistrosPage.jsx";
import DistroDetailPage from "./pages/DistroDetailPage.jsx";
import CustomizePage from "./pages/CustomizePage.jsx";
import SetupPage from "./pages/SetupPage.jsx";
import GalleryPage from "./pages/GalleryPage.jsx";
import LearnPage from "./pages/LearnPage.jsx";
import GuidePage from "./pages/GuidePage.jsx";
import QuizPage from "./pages/QuizPage.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

export default function App() {
  const { user } = useAuth();
  const userId = user ? user.id : null;
  const [packages, setPackages] = useState([]);
  // the id of the user whose packages are in the state
  const [packagesOf, setPackagesOf] = useState(null);
  const [distros, setDistros] = useState([]);
  const [categories, setCategories] = useState([]);
  const [publicLoading, setPublicLoading] = useState(true);
  const [error, setError] = useState(null);
  const [distroId, setDistroId] = useState(readSavedDistro);
  // a new number loads the data again (the "Try again" button)
  const [reloadKey, setReloadKey] = useState(0);
  const navigate = useNavigate();

  // distros and categories are public, they are loaded once
  useEffect(() => {
    let ignore = false; // skip updates after unmount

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
        if (!ignore) setPublicLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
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
    try {
      const updated = await updatePackage(id, { selected: !pkg.selected });
      setPackages((prev) => prev.map((p) => (p.id === id ? updated : p)));
      setError(null);
    } catch (err) {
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

        {/* private pages: only for logged in users */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/"
            element={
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
            }
          />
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
