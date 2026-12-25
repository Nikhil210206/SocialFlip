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

const optionalNumber = (value) => value === "" ? undefined : Number(value);

function Field({ name, label, error, children }) {
  return (
    <div>
      <label htmlFor={name} className="font-medium">{label}</label>
      {children}
      {error && <p id={name + "-error"} className="mt-1.5 text-sm text-red-700">{error.message}</p>}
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
      window.scrollTo(0, 0); // The form was long. Bring the message into view.
    } catch (failure) {
      if (failure.status === 401) draft = { userId: user.id, values };
      setSubmitError(failure.message);
    }
  }

  const fieldProps = (name, options) => ({
    id: name,
    className: "field mt-1.5",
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
        <span className="select mt-1.5"><select {...fieldProps(name, options)} className="field">
          <option value="">Pick one</option>
          {choices.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </select></span>
      </Field>
    );
  }

  const platforms = PLATFORMS.filter(({ value }) => data?.listingPlatforms.includes(value));

  return (
    <div className="shell grid grid-cols-1 gap-x-14 gap-y-8 pb-12 pt-10 sm:pt-14 lg:grid-cols-[1fr_1.7fr]">
      <div className="lg:sticky lg:top-[112px] lg:self-start">
        <h1 className="heading">Sell an account</h1>
        <p className="mt-5 max-w-[36ch] text-lg text-ink/65">Somebody checks who owns it and whether the platform lets it change hands. Then it goes on the marketplace.</p>
      </div>
      <div className="min-w-0">
        {loading && <p role="status">Loading available platforms…</p>}
        {error && <p role="alert">{error.message}</p>}
        {!loading && !error && !platforms.length && <p>We aren’t taking new listings right now.</p>}
        {submitted && (
          <div role="status">
            <p className="subheading !leading-tight">Sent. We’ll check your listing before it goes up.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/profile" className="cut-button h-11">View my listings</Link>
              <button type="button" className="outline-button !h-11" onClick={() => setSubmitted(false)}>List another</button>
            </div>
          </div>
        )}
        {platforms.length > 0 && !submitted && (
          <form className="space-y-6" onSubmit={handleSubmit(submit)} noValidate>
            <p className="text-lg">Only list an account the platform’s rules let you transfer. Don’t put a password or recovery code anywhere in this form.</p>
            <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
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
            <label className="flex cursor-pointer items-center gap-3"><input type="checkbox" className="h-4 w-4 accent-accent" {...register("monetized")} /> The account is monetized</label>
            <Field name="description" label="Description" error={errors.description}>
              <textarea {...fieldProps("description")} rows={5} maxLength={1000} />
            </Field>
            {submitError && <p role="alert" className="notice error">{submitError}</p>}
            <button disabled={isSubmitting} className="cut-button h-12 w-full sm:w-auto">
              {isSubmitting ? "Sending…" : "Send it for review"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
