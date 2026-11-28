"use client";

import NotFoundUser from "@/components/not-found-user";
import Link from "next/link";
import { useRouter } from "next/navigation";
import LoadingComponent from "../loading";
import CustomAvatar from "@/components/CustomAvatar";
import {
  faEnvelope,
  faPenToSquare,
  faPeopleGroup,
  faRightFromBracket,
  faMapMarkerAlt,
} from "@fortawesome/free-solid-svg-icons";
import { faGithub } from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import EditProfile from "@/components/EditProfile";
import { useCreds } from "@/hooks/useCreds";
import { signOut } from "next-auth/react";
import Footer from "@/components/Footer";

export default function Profile() {
  const { user, isLoading } = useCreds();
  const router = useRouter();

  const handleLogOut = async () => {
    signOut();
    setTimeout(() => {
      router.refresh();
    }, 1800);
  };

  return (
    <>
      <div className="min-h-screen" style={{ backgroundColor: "#0A0A0A" }}>
        {isLoading ? (
          <div className="w-full">
            <LoadingComponent />
          </div>
        ) : (
          <>
            {user === null ? (
              <div className="w-full">
                <NotFoundUser />
              </div>
            ) : (
              <div className="max-w-6xl mx-auto px-6 py-12 flex justify-between gap-8 flex-wrap" suppressHydrationWarning>
                {/* Profile Card */}
                <div
                  className="flex-1 min-w-[300px] h-fit rounded-lg p-6 flex flex-col gap-5 transition-all duration-300"
                  style={{
                    backgroundColor: "#111111",
                    border: "1px solid #2A2A2A",
                    borderLeft: "3px solid #E8001D",
                  }}
                >
                  {/* Header */}
                  <div className="flex gap-4 items-center">
                    <div
                      className="p-[2px] rounded-full"
                      style={{ background: "linear-gradient(135deg, #E8001D, #FF4444)" }}
                    >
                      <CustomAvatar name={user.name} />
                    </div>

                    <div className="flex flex-col">
                      <p
                        className="text-white text-xl font-semibold"
                        style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                      >
                        {user.name}
                      </p>
                      {user.country && (
                        <span
                          className="text-xs px-2.5 py-0.5 mt-1 w-fit rounded flex items-center gap-1"
                          style={{
                            backgroundColor: "rgba(232,0,29,0.1)",
                            color: "#E8001D",
                            border: "1px solid rgba(232,0,29,0.2)",
                          }}
                        >
                          <FontAwesomeIcon icon={faMapMarkerAlt} className="text-[10px]" />
                          {user.country}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Links Section */}
                  <div className="flex flex-wrap gap-2 text-xs">
                    {user.githubID && (
                      <Link
                        href={`https://github.com/${user.githubID}`}
                        target="_blank"
                        className="flex items-center gap-2 px-3 py-1.5 rounded transition-colors"
                        style={{
                          backgroundColor: "#1A1A1A",
                          border: "1px solid #2A2A2A",
                          color: "#A0A0A0",
                        }}
                        onMouseOver={(e) => { e.currentTarget.style.borderColor = "#E8001D"; e.currentTarget.style.color = "#FFFFFF"; }}
                        onMouseOut={(e) => { e.currentTarget.style.borderColor = "#2A2A2A"; e.currentTarget.style.color = "#A0A0A0"; }}
                      >
                        <FontAwesomeIcon icon={faGithub} />
                        {user.githubID}
                      </Link>
                    )}

                    <Link
                      href={`mailto:${user.email}`}
                      className="flex items-center gap-2 px-3 py-1.5 rounded transition-colors"
                      style={{
                        backgroundColor: "#1A1A1A",
                        border: "1px solid #2A2A2A",
                        color: "#A0A0A0",
                      }}
                      onMouseOver={(e) => { e.currentTarget.style.borderColor = "#E8001D"; e.currentTarget.style.color = "#FFFFFF"; }}
                      onMouseOut={(e) => { e.currentTarget.style.borderColor = "#2A2A2A"; e.currentTarget.style.color = "#A0A0A0"; }}
                    >
                      <FontAwesomeIcon icon={faEnvelope} />
                      {user.email}
                    </Link>

                    <Link
                      href="/profile/myTeams"
                      className="flex items-center gap-2 px-3 py-1.5 rounded transition-colors"
                      style={{
                        backgroundColor: "#1A1A1A",
                        border: "1px solid #2A2A2A",
                        color: "#A0A0A0",
                      }}
                      onMouseOver={(e) => { e.currentTarget.style.borderColor = "#E8001D"; e.currentTarget.style.color = "#FFFFFF"; }}
                      onMouseOut={(e) => { e.currentTarget.style.borderColor = "#2A2A2A"; e.currentTarget.style.color = "#A0A0A0"; }}
                    >
                      <FontAwesomeIcon icon={faPeopleGroup} className="text-[#E8001D]" />
                      {user.teams?.length || 0} Teams
                    </Link>
                  </div>

                  {/* Bio */}
                  <div className="flex flex-col gap-1.5">
                    <p
                      className="text-xs font-semibold uppercase tracking-wider"
                      style={{ color: "#5A5A5A", fontFamily: "'Inter', sans-serif" }}
                    >
                      Bio
                    </p>
                    <p className="text-sm leading-relaxed" style={{ color: "#A0A0A0" }}>
                      {user.bio || "No bio added yet."}
                    </p>
                  </div>

                  {/* Skills */}
                  <div className="flex flex-col gap-1.5">
                    <p
                      className="text-xs font-semibold uppercase tracking-wider"
                      style={{ color: "#5A5A5A", fontFamily: "'Inter', sans-serif" }}
                    >
                      Skills
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {[...new Set(
                        user.skills
                          ?.map((skill) => skill.trim())
                          .filter((skill) => skill !== "")
                      )]?.map((skill, i) => (
                        <span
                          key={i}
                          className="text-xs px-2.5 py-1 rounded"
                          style={{
                            backgroundColor: "#1A1A1A",
                            border: "1px solid #2A2A2A",
                            color: "#A0A0A0",
                          }}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex mt-3 gap-3 flex-wrap pt-4" style={{ borderTop: "1px solid #1A1A1A" }}>
                    <button
                      onClick={handleLogOut}
                      className="px-4 py-2 rounded-md text-xs font-medium transition-all duration-200 flex items-center gap-2"
                      style={{
                        backgroundColor: "#1A1A1A",
                        border: "1px solid #2A2A2A",
                        color: "#A0A0A0",
                      }}
                      onMouseOver={(e) => { e.currentTarget.style.borderColor = "#E8001D"; e.currentTarget.style.color = "#E8001D"; }}
                      onMouseOut={(e) => { e.currentTarget.style.borderColor = "#2A2A2A"; e.currentTarget.style.color = "#A0A0A0"; }}
                    >
                      <FontAwesomeIcon icon={faRightFromBracket} />
                      Log Out
                    </button>

                    <Link href={`/reset_password?id=${user.id}`}>
                      <button
                        className="px-4 py-2 rounded-md text-xs font-semibold text-white transition-all duration-200 flex items-center gap-2"
                        style={{
                          background: "linear-gradient(135deg, #E8001D, #FF4444)",
                          boxShadow: "0 4px 16px rgba(232,0,29,0.3)",
                        }}
                      >
                        <FontAwesomeIcon icon={faPenToSquare} />
                        Change Password
                      </button>
                    </Link>
                  </div>
                </div>

                {/* Edit Profile Form */}
                <div
                  className="flex-1 min-w-[320px] max-w-[540px] rounded-lg p-6 flex flex-col gap-4"
                  style={{
                    backgroundColor: "#111111",
                    border: "1px solid #2A2A2A",
                  }}
                >
                  <h2
                    className="text-white text-xl font-semibold mb-2"
                    style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                  >
                    Edit Profile
                  </h2>

                  <EditProfile
                    UserId={user.id}
                    UserName={user.name}
                    UserEmail={user.email}
                    UserCountry={user.country}
                    UserBio={user.bio}
                    UserGithubID={user.githubID}
                    UserSkills={user.skills}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </div>
      <Footer />
    </>
  );
}
