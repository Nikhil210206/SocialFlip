import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { listingSchema } from "../lib/schema";
import { api } from "../lib/apiClient";
import { useApiData } from "../lib/useApiData";
import { useAuth } from "../context/AuthContext";
import { PLATFORMS, NICHE_CATEGORIES, AUDIENCE_AGE_RANGES } from "../lib/constants";

// Holds a form rejected by an expired session until the same user signs back in.
let draft = null;

const inputClass = "mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";
const optionalNumber = (value) => value === "" ? undefined : Number(value);

function Field({ name, label, error, children }) {
  return (
    <div>
      <label htmlFor={name} className="text-sm font-medium">{label}</label>
      {children}
      {error && <p id={name + "-error"} className="mt-1 text-sm text-red-700">{error.message}</p>}
    </div>
  );
}

export default function SellPage() {
  const { user } = useAuth();
  const { data, loading, error } = useApiData("/api/config");
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(listingSchema),
    defaultValues: draft?.userId === user.id ? draft.values : { monetized: false },
  });

  async function submit(values) {
    setSubmitError("");
    try {
      await api.post("/api/listings", values);
      draft = null;
      reset({ monetized: false });
      setSubmitted(true);
    } catch (failure) {
      if (failure.status === 401) draft = { userId: user.id, values };
      setSubmitError(failure.message);
    }
  }

  const fieldProps = (name, options) => ({
    id: name,
    className: inputClass,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? name + "-error" : undefined,
    ...register(name, options),
  });

  function input(name, label, options, attributes) {
    return <Field name={name} label={label} error={errors[name]}><input {...fieldProps(name, options)} {...attributes} /></Field>;
  }

  function select(name, label, choices, options) {
    return (
      <Field name={name} label={label} error={errors[name]}>
        <select {...fieldProps(name, options)}>
          <option value="">Select…</option>
          {choices.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </select>
      </Field>
    );
  }

  const platforms = PLATFORMS.filter(({ value }) => data?.listingPlatforms.includes(value));

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="rounded-2xl border bg-white p-6 sm:p-8">
        <h1 className="text-2xl font-semibold">Submit a listing</h1>
        {loading && <p role="status" className="mt-4">Loading available platforms…</p>}
        {error && <p role="alert" className="mt-4">{error.message}</p>}
        {!loading && !error && !platforms.length && <p className="mt-4">Listing submissions are currently unavailable.</p>}
        {submitted && (
          <div role="status" className="mt-5 rounded-lg bg-green-50 p-4">
            <p>Your listing was submitted for review.</p>
            <div className="mt-2 flex gap-4 text-sm font-medium text-indigo-700">
              <Link to="/profile">View my listings</Link>
              <button type="button" onClick={() => setSubmitted(false)}>Submit another listing</button>
            </div>
          </div>
        )}
        {platforms.length > 0 && !submitted && (
          <form className="mt-5 space-y-5" onSubmit={handleSubmit(submit)} noValidate>
            <p className="text-sm text-slate-600">Submit only accounts you can transfer under the platform’s rules. Keep login and recovery details private.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {input("title", "Listing title", undefined, { maxLength: 150 })}
              {select("platform", "Platform", platforms)}
              {input("username", "Account handle", undefined, { maxLength: 100 })}
              {select("category", "Category", NICHE_CATEGORIES)}
              {input("followersCount", "Followers", { valueAsNumber: true }, { type: "number", min: 0 })}
              {input("engagement", "Engagement (%)", { valueAsNumber: true }, { type: "number", min: 0, max: 100, step: "any" })}
              {input("monthlyViews", "Monthly views (optional)", { setValueAs: optionalNumber }, { type: "number", min: 0 })}
              {input("country", "Primary audience country", undefined, { maxLength: 100 })}
              {select("audienceAgeRange", "Audience age range (optional)", AUDIENCE_AGE_RANGES, { setValueAs: (value) => value || undefined })}
              {input("price", "Asking price (USD)", { valueAsNumber: true }, { type: "number", min: "0.01", step: "0.01" })}
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register("monetized")} /> Monetized account</label>
            <Field name="description" label="Description" error={errors.description}>
              <textarea {...fieldProps("description")} rows={5} maxLength={1000} />
            </Field>
            {submitError && <p role="alert" className="text-sm text-red-700">{submitError}</p>}
            <button disabled={isSubmitting} className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white disabled:opacity-50">
              {isSubmitting ? "Submitting…" : "Submit for review"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
