function ProfileAvatar({ name, size = "medium" }) {
  const initials = String(name || "User")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return <span className={`profile-avatar profile-avatar-${size}`}>{initials || "U"}</span>;
}

export default ProfileAvatar;

