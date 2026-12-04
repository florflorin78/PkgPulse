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
import NotFoundPage from "./pages/NotFoundPage.jsx";

export default function App() {
  const [packages, setPackages] = useState([]);
  const [distros, setDistros] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [distroId, setDistroId] = useState(readSavedDistro);
  const navigate = useNavigate();

  // load the data once, on mount
  useEffect(() => {
    let ignore = false; // skip updates after unmount

    async function load() {
      try {
        // the three requests start at the same time
        const [packageData, distroData, categoryData] = await Promise.all([
          fetchPackages(),
          fetchDistros(),
          fetchCategories(),
        ]);
        if (!ignore) {
          setPackages(packageData);
          setDistros(distroData);
          setCategories(categoryData);
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, []);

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

  // derived values, not state
  const selectedCount = packages.filter((p) => p.selected).length;
  const distro = distros.find((d) => d.id === distroId);

  return (
    <Routes>
      <Route
        element={<Layout total={packages.length} selected={selectedCount} error={error} />}
      >
        <Route
          path="/"
          element={
            <PackagesPage
              packages={packages}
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
              packages={packages}
              categories={categories}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          }
        />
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
              packages={packages}
              distroId={distroId}
              onChoose={handleChooseDistro}
            />
          }
        />
        <Route
          path="/customize"
          element={
            <CustomizePage packages={packages} distro={distro} onSelectNames={handleSelectNames} />
          }
        />
        <Route
          path="/setup"
          element={
            <SetupPage
              packages={packages}
              distros={distros}
              distro={distro}
              onChangeDistro={handleChangeDistro}
              onToggle={handleToggle}
            />
          }
        />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/learn" element={<LearnPage packages={packages} />} />
        <Route path="/learn/:slug" element={<GuidePage />} />
        <Route
          path="/quiz"
          element={<QuizPage distros={distros} onChoose={handleChooseDistro} />}
        />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
