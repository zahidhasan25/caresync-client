"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Camera, ImagePlus, LoaderCircle, Save } from "lucide-react";
import { apiFetch, DEPARTMENTS } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import { Avatar, RequireRole, RoleBadge } from "@/components/ui";

function ProfileContent() {
  const { user, setUser, refreshUser } = useAuth();
  const fileRef = useRef(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    bio: "",
    image: "",
    specialty: "",
    clinic: "",
    location: "",
    department: "General Medicine",
    degree: "",
    fee: "",
    experienceYears: "",
    registrationNo: "",
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const imgbbKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

  useEffect(() => {
    if (!user) return;
    setForm((f) => ({
      ...f,
      name: user.name || "",
      phone: user.phone || "",
      bio: user.bio || "",
      image: user.image || "",
    }));
    if (user.role === "operator") {
      // Load my own doctor profile (works while pending approval too;
      // the public doctors list only contains approved doctors).
      apiFetch("/api/users/me")
        .then((res) => {
          const mine = res.doctor;
          if (mine) {
            setForm((f) => ({
              ...f,
              specialty: mine.specialty || "",
              clinic: mine.clinic || "",
              location: mine.location || "",
              department: mine.department || "General Medicine",
              degree: mine.degree || "",
              fee: mine.fee ? String(mine.fee) : "",
              experienceYears: mine.experienceYears ? String(mine.experienceYears) : "",
              registrationNo: mine.registrationNo || "",
              bio: f.bio || mine.bio || "",
              image: f.image || mine.image || "",
            }));
          }
        })
        .catch(() => {});
    }
  }, [user]);

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const uploadImage = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file (JPG, PNG or WebP).");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error("Image is too large. Please choose an image under 8 MB.");
      return;
    }
    if (!imgbbKey) {
      toast.error("ImgBB upload is not configured. Please paste an image URL instead.");
      return;
    }
    setUploading(true);
    try {
      const body = new FormData();
      body.append("image", file);
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${imgbbKey}`, {
        method: "POST",
        body,
        signal: AbortSignal.timeout(30000),
      });
      const data = await res.json().catch(() => ({}));
      const url = data?.data?.display_url || data?.data?.url;
      if (!res.ok || !url) throw new Error("ImgBB upload failed. Please try an image URL instead.");
      update("image", url);
      toast.success("Profile image uploaded via ImgBB. Press Save to apply.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      bio: form.bio.trim(),
      image: form.image.trim(),
    };
    if (user.role === "operator") {
      Object.assign(payload, {
        specialty: form.specialty.trim(),
        clinic: form.clinic.trim(),
        location: form.location.trim(),
        department: form.department,
        degree: form.degree.trim(),
        fee: form.fee ? Number(form.fee) : undefined,
        experienceYears: form.experienceYears ? Number(form.experienceYears) : undefined,
        registrationNo: form.registrationNo.trim() || undefined,
      });
    }
    try {
      const res = await apiFetch("/api/users/me", { method: "PATCH", body: payload });
      if (res.user) setUser(res.user);
      await refreshUser();
      toast.success(res.message || "Profile updated successfully.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="page-shell py-12 lg:py-16">
      <div className="mx-auto max-w-3xl">
        <div className="hero-gradient flex flex-col items-center gap-4 rounded-3xl px-6 py-8 text-center text-white sm:flex-row sm:text-left">
          <div className="relative">
            <Avatar user={{ ...user, image: form.image || user.image }} size="h-24 w-24 text-3xl" />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="btn btn-circle btn-sm absolute -bottom-1 -right-1 border-0 bg-white text-teal-700 shadow"
              aria-label="Upload profile image via ImgBB"
            >
              {uploading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => uploadImage(e.target.files?.[0])}
            />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">{user.name}</h1>
            <p className="mt-0.5 text-sm text-teal-50/90">{user.email}</p>
            <div className="mt-2.5 flex justify-center sm:justify-start">
              <RoleBadge role={user.role} />
            </div>
          </div>
        </div>

        <form onSubmit={submit} className="mt-6 rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm sm:p-8">
          <h2 className="text-lg font-extrabold">Profile settings</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="form-control">
              <span className="label-text mb-1.5 font-bold">Full name</span>
              <input required value={form.name} onChange={(e) => update("name", e.target.value)} className="input input-bordered rounded-2xl" />
            </label>
            <label className="form-control">
              <span className="label-text mb-1.5 font-bold">Phone number</span>
              <input value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+8801XXXXXXXXX" className="input input-bordered rounded-2xl" />
            </label>
          </div>

          <label className="form-control mt-4">
            <span className="label-text mb-1.5 flex items-center gap-1.5 font-bold">
              <ImagePlus className="h-4 w-4 text-teal-600" /> Profile image
            </span>
            <input
              type="url"
              value={form.image}
              onChange={(e) => update("image", e.target.value)}
              placeholder="Paste an image URL, or use the camera button to upload via ImgBB"
              className="input input-bordered rounded-2xl"
            />
            <span className="mt-1.5 text-xs text-base-content/55">
              {imgbbKey
                ? "ImgBB upload is enabled — click the camera on your avatar."
                : "ImgBB key not configured (NEXT_PUBLIC_IMGBB_API_KEY) — image URL input works as fallback."}
            </span>
          </label>

          <label className="form-control mt-4">
            <span className="label-text mb-1.5 font-bold">Bio</span>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => update("bio", e.target.value)}
              placeholder={
                user.role === "operator"
                  ? "Your experience, special interests and treatment approach…"
                  : "A short note about your health goals…"
              }
              className="textarea textarea-bordered rounded-2xl"
            />
          </label>

          {user.role === "operator" && (
            <fieldset className="mt-6 space-y-4 rounded-2xl bg-base-200/70 p-4">
              <legend className="px-1 text-sm font-extrabold">Public doctor profile</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="form-control">
                  <span className="label-text mb-1.5 font-bold">Department</span>
                  <select value={form.department} onChange={(e) => update("department", e.target.value)} className="select select-bordered rounded-2xl">
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </label>
                <label className="form-control">
                  <span className="label-text mb-1.5 font-bold">Specialty</span>
                  <input value={form.specialty} onChange={(e) => update("specialty", e.target.value)} className="input input-bordered rounded-2xl" />
                </label>
                <label className="form-control">
                  <span className="label-text mb-1.5 font-bold">Clinic / hospital</span>
                  <input value={form.clinic} onChange={(e) => update("clinic", e.target.value)} className="input input-bordered rounded-2xl" />
                </label>
                <label className="form-control">
                  <span className="label-text mb-1.5 font-bold">Location (city)</span>
                  <input value={form.location} onChange={(e) => update("location", e.target.value)} className="input input-bordered rounded-2xl" />
                </label>
                <label className="form-control">
                  <span className="label-text mb-1.5 font-bold">Medical registration / licence no.</span>
                  <input value={form.registrationNo} onChange={(e) => update("registrationNo", e.target.value)} placeholder="e.g. BMDC-12345" className="input input-bordered rounded-2xl" />
                </label>
                <label className="form-control">
                  <span className="label-text mb-1.5 font-bold">Degree</span>
                  <input value={form.degree} onChange={(e) => update("degree", e.target.value)} placeholder="MBBS, FCPS…" className="input input-bordered rounded-2xl" />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="form-control">
                    <span className="label-text mb-1.5 font-bold">Fee (৳)</span>
                    <input type="number" min="0" value={form.fee} onChange={(e) => update("fee", e.target.value)} className="input input-bordered rounded-2xl" />
                  </label>
                  <label className="form-control">
                    <span className="label-text mb-1.5 font-bold">Experience (yrs)</span>
                    <input type="number" min="0" value={form.experienceYears} onChange={(e) => update("experienceYears", e.target.value)} className="input input-bordered rounded-2xl" />
                  </label>
                </div>
              </div>
            </fieldset>
          )}

          <button type="submit" disabled={saving} className="btn btn-primary mt-6 rounded-2xl px-8">
            {saving ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
            Save profile
          </button>
        </form>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <RequireRole roles={["admin", "operator", "patient"]}>
      <ProfileContent />
    </RequireRole>
  );
}
