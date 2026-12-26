
import { useEffect, useState } from "react";
import { ChevronsUpDown } from "lucide-react";
import { userAPI } from "../../services/api";

function UserProfile() {
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("rwts_user") || "{}")
  );

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await userAPI.getMe();
        setUser(data);
        localStorage.setItem("rwts_user", JSON.stringify(data));
      } catch {
        // Keep cached profile if the API is temporarily unavailable.
      }
    }

    loadProfile();

    const updateProfile = () => loadProfile();
    window.addEventListener("rwts-profile-updated", updateProfile);

    return () => {
      window.removeEventListener("rwts-profile-updated", updateProfile);
    };
  }, []);

  const name = user.full_name || "User";
  const email = user.email || "No email available";

  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex w-full items-center gap-3 rounded-xl p-2">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
        {initials}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-800">
          {name}
        </p>
        <p className="truncate text-xs text-slate-500">{email}</p>
      </div>

      <ChevronsUpDown size={16} className="text-slate-400" />
    </div>
  );
}

export default UserProfile;
