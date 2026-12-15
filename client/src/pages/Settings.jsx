import { useEffect, useState, useCallback } from "react";
import {
  Bell,
  KeyRound,
  Palette,
  Shield,
  UserRound,
} from "lucide-react";

import AccountCard from "../components/setting/AccountCard";
import AppearanceCard from "../components/setting/AppearanceCard";
import NotificationCard from "../components/setting/NotificationCard";
import LogoutCard from "../components/setting/LogoutCard";
import ChangePassword from "../components/setting/ChangePassword";
import { getProfile, updateProfile } from "../services/profileService";
import { getAvatarUrl } from "../services/userService";
import { useAuth } from "../context/AuthContext";

const SECTIONS = [
  {
    id: "account",
    label: "Account",
    description: "Name, photo, and contact details",
    icon: UserRound,
  },
  {
    id: "appearance",
    label: "Appearance",
    description: "Theme, accent, and type size",
    icon: Palette,
  },
  {
    id: "notifications",
    label: "Notifications",
    description: "Contest, rating, and alert prefs",
    icon: Bell,
  },
  {
    id: "security",
    label: "Security",
    description: "Password and sign out",
    icon: KeyRound,
  },
];

function mapUserToCard(user = {}) {
  const avatarPath = user.avatar || user.avater || user.codeforcesAvatar || "";
  return {
    name: user.name || "",
    email: user.email || "",
    phone: user.phone || user.phoneNumber || "",
    location: user.location || "",
    avatar: getAvatarUrl(avatarPath),
    joined: user.createdAt || user.joinedAt || user.joined || "",
    bio: user.bio || "",
  };
}

function Settings() {
  const { user: authUser, updateUser, logout } = useAuth();
  const [activeSection, setActiveSection] = useState("account");
  const [isEditingAccount, setIsEditingAccount] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [userData, setUserData] = useState(mapUserToCard());

  const loadProfile = useCallback(async () => {
    try {
      setIsLoadingProfile(true);
      setProfileError("");
      const response = await getProfile();
      const user = response.user || response;
      setUserData(mapUserToCard(user));
      updateUser?.(user);
      setAvatarFile(null);
    } catch (error) {
      setProfileError(
        error.response?.data?.message ||
          (error.response
            ? "Failed to load profile. Please refresh the page."
            : "Cannot reach CodeTrack. Check that the API is running.")
      );
    } finally {
      setIsLoadingProfile(false);
    }
  }, [updateUser]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleAccountEdit = () => {
    setIsEditingAccount(true);
    setActiveSection("account");
    setAvatarFile(null);
  };

  const handleAccountCancel = () => {
    setIsEditingAccount(false);
    setAvatarFile(null);
  };

  const handleAccountSave = async (updatedData, avatarFileParam) => {
    const fileToUpload = avatarFileParam || avatarFile;
    const payload = {
      name: updatedData.name,
      phone: updatedData.phone,
      phoneNumber: updatedData.phone,
      location: updatedData.location,
      bio: updatedData.bio,
    };

    const response = await updateProfile(payload, fileToUpload);
    const updatedUser = response.user || response;
    setUserData(mapUserToCard(updatedUser));
    updateUser?.(updatedUser);
    setAvatarFile(null);
    setIsEditingAccount(false);
    return response;
  };

  const handleAvatarChange = async (file) => {
    setAvatarFile(file);
    return true;
  };

  const selectSection = (id) => {
    setActiveSection(id);
    if (id !== "account") {
      setIsEditingAccount(false);
      setAvatarFile(null);
    }
  };

  if (isLoadingProfile) {
    return (
      <div className="flex items-center justify-center min-h-[320px]">
        <div className="text-center">
          <div
            className="animate-spin rounded-full h-10 w-10 border-2 border-t-transparent mx-auto"
            style={{ borderColor: "var(--accent)", borderTopColor: "transparent" }}
          />
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            Loading settings…
          </p>
        </div>
      </div>
    );
  }

  if (profileError) {
    return (
      <div className="flex items-center justify-center min-h-[320px] p-6">
        <div className="text-center max-w-md">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-red-50 dark:bg-red-500/10 flex items-center justify-center">
            <Shield className="w-7 h-7 text-red-500" />
          </div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
            Failed to load profile
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mb-4">{profileError}</p>
          <button
            type="button"
            onClick={loadProfile}
            className="px-4 py-2 text-white rounded-xl transition-opacity hover:opacity-90"
            style={{ background: "var(--accent)" }}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const current = SECTIONS.find((section) => section.id === activeSection) || SECTIONS[0];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-slate-400">
            Preferences
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Settings
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Account, appearance, alerts, and sign-in security in one place.
          </p>
        </div>
        <div className="hidden md:flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
          <Shield className="w-4 h-4" style={{ color: "var(--accent)" }} />
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {userData.email || "Signed in"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-6 items-start">
        <nav
          aria-label="Settings sections"
          className="lg:sticky lg:top-6 rounded-2xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex lg:flex-col gap-1 overflow-x-auto">
            {SECTIONS.map(({ id, label, description, icon: Icon }) => {
              const selected = activeSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => selectSection(id)}
                  aria-current={selected ? "page" : undefined}
                  className={`flex min-w-[160px] lg:min-w-0 items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    selected
                      ? "text-slate-900 dark:text-white"
                      : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/70"
                  }`}
                  style={
                    selected
                      ? { background: "rgb(var(--accent-rgb) / 0.12)" }
                      : undefined
                  }
                >
                  <span
                    className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                    style={{
                      background: selected
                        ? "rgb(var(--accent-rgb) / 0.18)"
                        : "rgb(148 163 184 / 0.12)",
                    }}
                  >
                    <Icon
                      className="h-4 w-4"
                      style={{ color: selected ? "var(--accent)" : undefined }}
                    />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">{label}</span>
                    <span className="mt-0.5 hidden lg:block text-xs text-slate-500 dark:text-slate-400">
                      {description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        <section aria-labelledby="settings-section-title" className="min-w-0 space-y-4">
          <div className="lg:hidden">
            <h2
              id="settings-section-title"
              className="text-lg font-semibold text-slate-900 dark:text-white"
            >
              {current.label}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {current.description}
            </p>
          </div>

          {activeSection === "account" && (
            <AccountCard
              userData={userData}
              isEditing={isEditingAccount}
              onEdit={handleAccountEdit}
              onCancel={handleAccountCancel}
              onSave={handleAccountSave}
              onAvatarChange={handleAvatarChange}
              editableFields={["name", "phone", "location", "bio"]}
              showJoined
              showBio
            />
          )}

          {activeSection === "appearance" && <AppearanceCard />}

          {activeSection === "notifications" && <NotificationCard />}

          {activeSection === "security" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <ChangePassword />
              </div>
              <LogoutCard
                user={{
                  name: userData.name || authUser?.name || "User",
                  email: userData.email || authUser?.email || "",
                  role: authUser?.role || "User",
                }}
                onLogout={logout}
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Settings;
