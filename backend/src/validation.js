// Server validation: the data from the client is never trusted.
// The fixed values must be the same as in database/schema.sql and frontend/src/data/constants.js
export const TYPES = ["package", "configuration", "script"];
export const MANAGERS = ["apt", "dnf", "zypper", "pacman"];
export const NAME_MAX = 100;
const TEXT_MAX = 300;
// the install name goes into a shell command, so only safe characters are allowed
// (letters, digits and . _ + - : @ /), like "neovim", "python3-pip" or "org.gimp.GIMP"
const INSTALL_RE = /^[A-Za-z0-9._+:@\/-]+$/;

// checks a short text field and puts the clean value in data
function checkText(body, field, data, errors, { required, max, noSpaces }) {
  const value = body[field];
  if (value === undefined && !required) {
    return;
  }
  if (typeof value !== "string" || (required && value.trim() === "")) {
    errors.push(`${field} is required`);
  } else if (value.trim().length > max) {
    errors.push(`${field} can have at most ${max} characters`);
  } else if (noSpaces && value.trim().includes(" ")) {
    errors.push(`${field} cannot contain spaces`);
  } else {
    data[field] = value.trim();
  }
}

// partial = true for PATCH (only the fields that were sent are checked)
export function validatePackage(body, { partial = false } = {}) {
  const errors = [];
  const data = {};

  if (!partial || body.name !== undefined) {
    checkText(body, "name", data, errors, { required: true, max: NAME_MAX });
  }

  if (!partial || body.install !== undefined) {
    checkText(body, "install", data, errors, { required: true, max: NAME_MAX, noSpaces: true });
    if (data.install !== undefined && !INSTALL_RE.test(data.install)) {
      errors.push("install can have only letters, digits and . _ + - : @ /");
    }
  }

  if (!partial || body.type !== undefined) {
    const type = body.type ?? "package";
    if (!TYPES.includes(type)) {
      errors.push(`type must be one of: ${TYPES.join(", ")}`);
    } else {
      data.type = type;
    }
  }

  // null or missing means no category; the database checks that the id exists
  if (!partial || body.category_id !== undefined) {
    const id = body.category_id ?? null;
    if (id !== null && (!Number.isInteger(id) || id <= 0)) {
      errors.push("category_id must be a valid id or null");
    } else {
      data.category_id = id;
    }
  }

  // true or false fields, false when they are missing from a new package
  for (const field of ["selected", "recommended"]) {
    if (body[field] !== undefined) {
      if (typeof body[field] !== "boolean") {
        errors.push(`${field} must be true or false`);
      } else {
        data[field] = body[field];
      }
    } else if (!partial) {
      data[field] = false;
    }
  }

  if (body.managers !== undefined) {
    const ok = Array.isArray(body.managers) && body.managers.every((m) => MANAGERS.includes(m));
    if (!ok) {
      errors.push(`managers must be a list with values from: ${MANAGERS.join(", ")}`);
    } else {
      data.managers = body.managers;
    }
  } else if (!partial) {
    data.managers = MANAGERS;
  }

  checkText(body, "description", data, errors, { required: false, max: TEXT_MAX });
  checkText(body, "why", data, errors, { required: false, max: TEXT_MAX });
  if (!partial) {
    data.description = data.description ?? "";
    data.why = data.why ?? "";
  }

  return { errors, data };
}

// the ids of the packages come from the address as text; only whole positive numbers are accepted
export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// the ids of the distros are short words like "mint" or "arch"
export function isDistroId(value) {
  return /^[a-z0-9-]{1,40}$/.test(value);
}
