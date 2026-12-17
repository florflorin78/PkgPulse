import { useState } from "react";
import { MANAGERS, NAME_MAX, TEXT_MAX, TYPES } from "../../data/constants.js";
import styles from "./PackageForm.module.css";

// the values of an empty form (used for "Add" and after a reset)
const EMPTY = {
  name: "",
  install: "",
  type: "package",
  category_id: null,
  description: "",
  managers: MANAGERS,
  selected: false,
};

// the same form is used to add a package (feed) and to edit one (detail page)
export default function PackageForm({
  categories,
  initial = EMPTY,
  onSubmit,
  submitLabel = "Save",
  resetAfterSave = false,
  showStatus = false,
}) {
  const [name, setName] = useState(initial.name);
  const [install, setInstall] = useState(initial.install);
  const [type, setType] = useState(initial.type);
  // a <select> works with text, "" means no category
  const [categoryId, setCategoryId] = useState(
    initial.category_id === null ? "" : String(initial.category_id)
  );
  const [description, setDescription] = useState(initial.description || "");
  const [managers, setManagers] = useState(initial.managers);
  const [selected, setSelected] = useState(initial.selected);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  function validate() {
    const cleanName = name.trim();
    const cleanInstall = install.trim();
    if (cleanName === "") {
      return { field: "name", message: "The name is required." };
    }
    if (cleanName.length > NAME_MAX) {
      return { field: "name", message: `The name can have at most ${NAME_MAX} characters.` };
    }
    if (cleanInstall === "") {
      return { field: "install", message: "The install name is required." };
    }
    if (cleanInstall.includes(" ")) {
      return { field: "install", message: "The install name cannot contain spaces." };
    }
    if (description.trim().length > TEXT_MAX) {
      return {
        field: "description",
        message: `The description can have at most ${TEXT_MAX} characters.`,
      };
    }
    return null;
  }

  // a checkbox for each package manager
  function handleManager(m) {
    if (managers.includes(m)) {
      setManagers(managers.filter((x) => x !== m));
    } else {
      // keep the same order as in MANAGERS
      setManagers(MANAGERS.filter((x) => x === m || managers.includes(x)));
    }
  }

  function reset() {
    setName(EMPTY.name);
    setInstall(EMPTY.install);
    setType(EMPTY.type);
    setCategoryId("");
    setDescription(EMPTY.description);
    setManagers(EMPTY.managers);
    setSelected(EMPTY.selected);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }

    const data = {
      name: name.trim(),
      install: install.trim(),
      type,
      // the server wants a number or null, not text
      category_id: categoryId === "" ? null : Number(categoryId),
      description: description.trim(),
      managers,
    };
    if (showStatus) {
      data.selected = selected;
    }

    setError(null);
    setSending(true);
    try {
      await onSubmit(data);
      if (resetAfterSave) {
        reset();
      }
    } catch (err) {
      setError({ field: "server", message: err.message });
    } finally {
      setSending(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate data-testid="form">
      <label className={styles.long}>
        Name
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Neovim"
          maxLength={NAME_MAX}
          aria-invalid={error !== null && error.field === "name"}
          data-testid="form-title"
        />
      </label>

      <label className={styles.long}>
        Install name
        <input
          type="text"
          value={install}
          onChange={(e) => setInstall(e.target.value)}
          placeholder="e.g. neovim"
          aria-invalid={error !== null && error.field === "install"}
          data-testid="form-install"
        />
      </label>

      <label>
        Type
        <select value={type} onChange={(e) => setType(e.target.value)} data-testid="form-type">
          {TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </label>

      <label>
        Category
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          data-testid="form-category_id"
        >
          <option value="">No category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.wide}>
        Description (optional)
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What does it do?"
          rows={2}
          maxLength={TEXT_MAX}
          aria-invalid={error !== null && error.field === "description"}
          data-testid="form-description"
        />
      </label>

      <fieldset className={styles.managers}>
        <legend>In the repos of</legend>
        {MANAGERS.map((m) => (
          <label key={m} className={styles.check}>
            <input
              type="checkbox"
              checked={managers.includes(m)}
              onChange={() => handleManager(m)}
              data-testid={`form-manager-${m}`}
            />
            {m}
          </label>
        ))}
      </fieldset>

      {showStatus && (
        <label className={`${styles.check} ${styles.status}`}>
          <input
            type="checkbox"
            checked={selected}
            onChange={(e) => setSelected(e.target.checked)}
            data-testid="form-selected"
          />
          In My Setup
        </label>
      )}

      <button
        type="submit"
        className={`btn-primary ${styles.submit}`}
        disabled={sending}
        data-testid="form-submit"
      >
        {sending ? "Saving..." : submitLabel}
      </button>

      {error && (
        <p className={`error ${styles.formError}`} data-testid="form-error">
          {error.message}
        </p>
      )}
    </form>
  );
}
