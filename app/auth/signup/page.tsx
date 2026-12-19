"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signup } from "@/actions/auth";
import emojis from "@/data/emoji.json";

export default function SignUpForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [selectedEmoji, setSelectedEmoji] = useState(emojis[0]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleChange = (e: any) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    const res = await signup({ ...form, emoji: selectedEmoji });
    setLoading(false);
    if (res.success) {
      setSuccess(res.message || "Account created successfully!");
      router.push("/");
    } else {
      setError(res.error || "Something went wrong");
    }
  };

  return (
    <div className="min-h-screen flex flex-col flex-1 p-4 sm:p-12 items-center justify-center text-text-primary font-sans">
      <div className="flex items-center justify-center mb-8">
        <div className="flex items-center justify-center w-10 h-10 rounded-md bg-accent mr-2 text-black">
          <svg
            className="shrink-0"
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M1.66667 18.3333V3.33333C1.66667 2.875 1.82986 2.48264 2.15625 2.15625C2.48264 1.82986 2.875 1.66667 3.33333 1.66667H16.6667C17.125 1.66667 17.5174 1.82986 17.8438 2.15625C18.1701 2.48264 18.3333 2.875 18.3333 3.33333V13.3333C18.3333 13.7917 18.1701 14.184 17.8438 14.5104C17.5174 14.8368 17.125 15 16.6667 15H5L1.66667 18.3333ZM4.29167 13.3333H16.6667V3.33333H3.33333V14.2708L4.29167 13.3333Z" />
          </svg>
        </div>

        <h1 className="text-xl font-semibold text-center mb-2">ProChat</h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 bg-surface-subtle p-8 w-full max-w-112.5 rounded-2xl font-sans mx-4 border border-border"
      >
        <h1 className="font-bold font-mono text-3xl">Sign up</h1>
        <p className="text-text-secondary text-sm mb-4">
          Create an account to start your conversations.
        </p>

        {error && (
          <p className="text-error-status text-sm bg-error-subtle p-2 rounded border border-error-border">
            {error}
          </p>
        )}
        {success && (
          <p className="text-success text-sm bg-success-subtle p-2 rounded border border-border">
            {success}
          </p>
        )}
        {/* Username */}
        <div className="flex flex-col">
          <label className="text-text-primary font-semibold text-sm">
            Name
          </label>
        </div>

        <div className="flex items-center border-2 border-border rounded-lg h-12.5 px-4 focus-within:border-accent transition bg-surface">
          <svg
            className="text-text-secondary shrink-0"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          <input
            type="text"
            placeholder="Enter your Name"
            name="name"
            className="ml-2 w-full h-full outline-none border-none rounded-lg text-text-primary bg-transparent"
            required
            onChange={handleChange}
          />
        </div>

        {/* Email */}
        <div className="flex flex-col">
          <label className="text-text-primary font-semibold text-sm">
            Email
          </label>
        </div>

        <div className="flex items-center border-2 border-border rounded-lg h-12.5 px-4 focus-within:border-accent transition bg-surface">
          <svg
            className="text-text-secondary shrink-0"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect width="20" height="16" x="2" y="4" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
          <input
            type="email"
            placeholder="Enter your Email"
            name="email"
            className="ml-2 w-full h-full outline-none border-none rounded-lg text-text-primary bg-transparent"
            required
            onChange={handleChange}
          />
        </div>

        {/* Password */}
        <div className="flex flex-col">
          <label className="text-text-primary font-semibold text-sm">
            Password
          </label>
        </div>

        <div className="flex items-center border-2 border-border rounded-lg h-12.5 px-4 focus-within:border-accent transition bg-surface">
          <svg
            className="text-text-secondary shrink-0"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>

          <input
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder="Enter your Password"
            name="password"
            className="ml-2 w-full h-full outline-none border-none rounded-lg text-text-primary bg-transparent"
            required
            onChange={handleChange}
          />

          <button
            type="button"
            onClick={togglePasswordVisibility}
          >
            {showPassword ? (
              <svg
                className="text-text-secondary"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            ) : (
              <svg
                className="text-text-secondary"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                <path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                <line x1="2" x2="22" y1="2" y2="22" />
              </svg>
            )}
          </button>
        </div>

        {/* Emoji picker */}
        <div className="flex flex-col">
          <label className="text-text-primary font-semibold text-sm mb-2">
            Pick your avatar
          </label>
          <div className="flex justify-center flex-wrap gap-2 h-32 overflow-y-auto p-2 border-2 border-border rounded-lg focus-within:border-accent transition bg-surface">
            {emojis.map((emoji: string) => (
              <button
                key={emoji}
                type="button"
                onClick={() => setSelectedEmoji(emoji)}
                className={`text-xl h-12 w-12 flex items-center justify-center rounded-lg border-2 transition ${
                  selectedEmoji === emoji
                    ? "border-accent bg-accent-subtle"
                    : "border-transparent hover:border-border"
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Submit */}
        <button
          disabled={loading}
          className="mt-5 mb-2 bg-accent text-button-text text-sm font-medium rounded-lg h-12.5 w-full hover:bg-accent-hover hover:text-button-hover-text transition disabled:opacity-50"
        >
          {loading ? "Creating account..." : "Sign Up"}
        </button>

        {/* Footer */}
        <p className="text-center text-sm text-text-secondary">
          Already have an account?{" "}
          <Link
            href="/auth/login"
            className="text-accent font-medium cursor-pointer"
          >
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}
