import { useState } from "react";
import { changePassword } from "../../services/settingsService";
import { Eye, EyeOff, CheckCircle, AlertCircle, Lock, Key } from "lucide-react";

function ChangePassword() {
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({
      ...form,
      [name]: value
    });
    // Clear errors when user types
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ""
      });
    }
    // Clear success message when user types
    if (successMessage) {
      setSuccessMessage("");
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Current password validation
    if (!form.currentPassword) {
      newErrors.currentPassword = "Current password is required";
    }

    // New password validation
    if (!form.newPassword) {
      newErrors.newPassword = "New password is required";
    } else if (form.newPassword.length < 8) {
      newErrors.newPassword = "Password must be at least 8 characters";
    } else if (!/[A-Z]/.test(form.newPassword)) {
      newErrors.newPassword = "Password must contain at least one uppercase letter";
    } else if (!/[a-z]/.test(form.newPassword)) {
      newErrors.newPassword = "Password must contain at least one lowercase letter";
    } else if (!/[0-9]/.test(form.newPassword)) {
      newErrors.newPassword = "Password must contain at least one number";
    } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(form.newPassword)) {
      newErrors.newPassword = "Password must contain at least one special character";
    }

    // Confirm password validation
    if (form.confirmPassword && form.newPassword !== form.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setSuccessMessage("");

    try {
      const res = await changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword
      });

      setSuccessMessage(res.message || "Password changed successfully!");
      setForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });

      // Clear success message after 5 seconds
      setTimeout(() => {
        setSuccessMessage("");
      }, 5000);

    } catch (error) {
      const errorMessage = error.response?.data?.message || "Something went wrong";
      setErrors({
        currentPassword: errorMessage
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function for password strength indicator
  const getPasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;
    return strength;
  };

  const passwordStrength = getPasswordStrength(form.newPassword);
  const getStrengthColor = (strength) => {
    if (strength === 0) return "bg-gray-200";
    if (strength <= 2) return "bg-red-500";
    if (strength <= 3) return "bg-yellow-500";
    if (strength <= 4) return "bg-blue-500";
    return "bg-green-500";
  };

  const getStrengthLabel = (strength) => {
    if (strength === 0) return "";
    if (strength <= 2) return "Weak";
    if (strength <= 3) return "Fair";
    if (strength <= 4) return "Good";
    return "Strong";
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-md">
      {/* Title */}
      <div className="flex items-center gap-3 mb-2">
        <div
          className="p-2.5 rounded-xl"
          style={{ background: "rgb(var(--accent-rgb) / 0.12)" }}
        >
          <Key className="w-5 h-5" style={{ color: "var(--accent)" }} />
        </div>
        <div>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
            Change Password
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Use at least 8 characters with mixed case and a number.
          </p>
        </div>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
          <p className="text-sm text-green-700 font-medium">
            {successMessage}
          </p>
        </div>
      )}

      {/* Current Password */}
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
          Current Password
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type={showCurrentPassword ? "text" : "password"}
            name="currentPassword"
            placeholder="Enter current password"
            value={form.currentPassword}
            onChange={handleChange}
            disabled={isLoading}
            className={`
              w-full pl-10 pr-12 py-3 border rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100
              focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40 focus:border-transparent
              transition-all
              ${errors.currentPassword 
                ? "border-red-300 bg-red-50 dark:bg-red-500/10" 
                : "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
              }
              ${isLoading ? "opacity-50 cursor-not-allowed" : ""}
            `}
          />
          <button
            type="button"
            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            aria-label={showCurrentPassword ? "Hide current password" : "Show current password"}
          >
            {showCurrentPassword ? (
              <EyeOff className="w-5 h-5 text-gray-400" />
            ) : (
              <Eye className="w-5 h-5 text-gray-400" />
            )}
          </button>
        </div>
        {errors.currentPassword && (
          <div className="mt-1.5 flex items-center gap-1 text-red-600 text-sm">
            <AlertCircle className="w-4 h-4" />
            <span>{errors.currentPassword}</span>
          </div>
        )}
      </div>

      {/* New Password */}
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
          New Password
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type={showNewPassword ? "text" : "password"}
            name="newPassword"
            placeholder="Enter new password"
            value={form.newPassword}
            onChange={handleChange}
            disabled={isLoading}
            className={`
              w-full pl-10 pr-12 py-3 border rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100
              focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40 focus:border-transparent
              transition-all
              ${errors.newPassword 
                ? "border-red-300 bg-red-50 dark:bg-red-500/10" 
                : "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
              }
              ${isLoading ? "opacity-50 cursor-not-allowed" : ""}
            `}
          />
          <button
            type="button"
            onClick={() => setShowNewPassword(!showNewPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            aria-label={showNewPassword ? "Hide new password" : "Show new password"}
          >
            {showNewPassword ? (
              <EyeOff className="w-5 h-5 text-gray-400" />
            ) : (
              <Eye className="w-5 h-5 text-gray-400" />
            )}
          </button>
        </div>

        {/* Password Strength Indicator */}
        {form.newPassword && (
          <div className="mt-2">
            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${getStrengthColor(passwordStrength)} transition-all duration-300`}
                  style={{ width: `${(passwordStrength / 5) * 100}%` }}
                />
              </div>
              {getStrengthLabel(passwordStrength) && (
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {getStrengthLabel(passwordStrength)}
                </span>
              )}
            </div>
            {errors.newPassword && (
              <div className="mt-1.5 flex items-center gap-1 text-red-600 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errors.newPassword}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Confirm Password */}
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
          Confirm New Password
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type={showConfirmPassword ? "text" : "password"}
            name="confirmPassword"
            placeholder="Confirm new password"
            value={form.confirmPassword}
            onChange={handleChange}
            disabled={isLoading}
            className={`
              w-full pl-10 pr-12 py-3 border rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100
              focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40 focus:border-transparent
              transition-all
              ${errors.confirmPassword 
                ? "border-red-300 bg-red-50 dark:bg-red-500/10" 
                : "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
              }
              ${isLoading ? "opacity-50 cursor-not-allowed" : ""}
            `}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
          >
            {showConfirmPassword ? (
              <EyeOff className="w-5 h-5 text-gray-400" />
            ) : (
              <Eye className="w-5 h-5 text-gray-400" />
            )}
          </button>
        </div>
        {errors.confirmPassword && (
          <div className="mt-1.5 flex items-center gap-1 text-red-600 text-sm">
            <AlertCircle className="w-4 h-4" />
            <span>{errors.confirmPassword}</span>
          </div>
        )}
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading}
        className={`
          w-full text-white py-3 rounded-xl font-medium
          hover:opacity-95
          focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40 focus:ring-offset-2
          transition-all duration-200
          flex items-center justify-center gap-2
          ${isLoading ? "opacity-70 cursor-not-allowed" : ""}
        `}
        style={{ background: "var(--accent)" }}
      >
        {isLoading ? (
          <>
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Changing Password...
          </>
        ) : (
          "Change Password"
        )}
      </button>
    </form>
  );
}

export default ChangePassword;