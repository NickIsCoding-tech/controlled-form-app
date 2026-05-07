import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:3001/api/signups";

const emptyFields = {
  name: "",
  email: "",
  phone: "",
  category: "",
};

const SAVE_STATUS = {
  READY: "READY",
  SAVING: "SAVING",
  SUCCESS: "SUCCESS",
  ERROR: "ERROR",
};

const categories = ["Red", "Blue", "Green"];

export default function App() {
  const [fields, setFields] = useState(emptyFields);
  const [fieldErrors, setFieldErrors] = useState({});
  const [signups, setSignups] = useState([]);
  const [filterCategory, setFilterCategory] = useState("ALL");
  const [saveStatus, setSaveStatus] = useState(SAVE_STATUS.READY);

  useEffect(() => {
    fetchSignups();
  }, []);

  useEffect(() => {
    if (filterCategory === "ALL") {
      fetchSignups();
    } else {
      fetchSignupsByCategory(filterCategory);
    }
  }, [filterCategory]);

  function validate(nextFields = fields) {
    const errors = {};

    if (!nextFields.name.trim()) {
      errors.name = "Name Required";
    }

    if (!/^\S+@\S+\.\S+$/.test(nextFields.email)) {
      errors.email = "Invalid Email";
    }

    if (!/^\d{10}$/.test(nextFields.phone)) {
      errors.phone = "10-digit Phone Required";
    }

    if (!nextFields.category) {
      errors.category = "Category Required";
    }

    return errors;
  }

  function handleChange(event) {
    const { name, value } = event.target;

    const nextFields = {
      ...fields,
      [name]: value,
    };

    setFields(nextFields);
    setFieldErrors(validate(nextFields));
  }

  const formErrors = validate();
  const formIsValid = Object.keys(formErrors).length === 0;
  const isSaving = saveStatus === SAVE_STATUS.SAVING;

  async function fetchSignups() {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setSignups(data);
    } catch (error) {
      console.error("Failed to fetch signups:", error);
    }
  }

  async function fetchSignupsByCategory(category) {
    try {
      const response = await fetch(`${API_URL}?category=${encodeURIComponent(category)}`);
      const data = await response.json();
      setSignups(data);
    } catch (error) {
      console.error("Failed to fetch filtered signups:", error);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const errors = validate();

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSaveStatus(SAVE_STATUS.SAVING);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(fields),
      });

      if (!response.ok) {
        throw new Error("Save failed");
      }

      const data = await response.json();

      setSaveStatus(SAVE_STATUS.SUCCESS);
      setFields(emptyFields);
      setFieldErrors({});

      if (filterCategory === "ALL" || data.item.category === filterCategory) {
        setSignups((prev) => [...prev, data.item]);
      }
    } catch (error) {
      setSaveStatus(SAVE_STATUS.ERROR);
    }
  }

  return (
    <div className="page">
      <header>
        <h1>Controlled Sign-Up Form</h1>
      </header>

      <form className="formCard" onSubmit={handleSubmit}>
        <label>
          Name
          <input
            name="name"
            value={fields.name}
            onChange={handleChange}
            placeholder="Enter your name"
          />
          {fieldErrors.name && <span className="error">{fieldErrors.name}</span>}
        </label>

        <label>
          Email
          <input
            name="email"
            value={fields.email}
            onChange={handleChange}
            placeholder="name@example.com"
          />
          {fieldErrors.email && <span className="error">{fieldErrors.email}</span>}
        </label>

        <label>
          Phone Number
          <input
            name="phone"
            value={fields.phone}
            onChange={handleChange}
            placeholder="10-digit phone"
          />
          {fieldErrors.phone && <span className="error">{fieldErrors.phone}</span>}
        </label>

        <label>
          Favorite Color
          <select
            name="category"
            value={fields.category}
            onChange={handleChange}
          >
            <option value="">Select a category</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {fieldErrors.category && (
            <span className="error">{fieldErrors.category}</span>
          )}
        </label>

        <button disabled={!formIsValid || isSaving}>
          {isSaving ? "Saving..." : "Submit"}
        </button>

        {saveStatus === SAVE_STATUS.SAVING && (
          <p className="saving">Saving your form. Please wait...</p>
        )}

        {saveStatus === SAVE_STATUS.SUCCESS && (
          <p className="success">Form saved successfully!</p>
        )}

        {saveStatus === SAVE_STATUS.ERROR && (
          <p className="error">Something went wrong. Try again.</p>
        )}
      </form>

      <section className="filterCard">
        <h2>Filter by Category</h2>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
        >
          <option value="ALL">All Categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </section>

      <section className="listCard">
        <h2>Sign-Up List</h2>

        {signups.length === 0 ? (
          <p>No sign-ups found.</p>
        ) : (
          <ul>
            {signups.map((signup) => (
              <li key={signup.id}>
                <strong>{signup.name}</strong> — {signup.email} — {signup.phone} —{" "}
                {signup.category}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
