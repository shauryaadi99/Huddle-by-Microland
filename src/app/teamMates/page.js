"use client";

import { useEffect, useState } from "react";
import LoadingComponent from "../loading";
import TeammateCard from "@/components/TeammateCard";
import Footer from "@/components/Footer";
import { useCreds } from "@/hooks/useCreds";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSearch,
  faRotate,
  faFilter,
  faUsers,
  faFaceMeh,
} from "@fortawesome/free-solid-svg-icons";
import { motion } from "framer-motion";

const cardStyle = { backgroundColor: "#111111", border: "1px solid #2A2A2A", borderRadius: "8px" };
const inputStyle = {
  backgroundColor: "#1A1A1A",
  border: "1px solid #2A2A2A",
  borderRadius: "6px",
  color: "#FFFFFF",
  padding: "0.55rem 0.9rem",
  fontSize: "0.875rem",
  outline: "none",
  fontFamily: "'Inter', sans-serif",
  transition: "border-color 0.15s ease",
};

export default function TeamMatesPage() {
  const { user, isLoading } = useCreds();
  const [loading, setLoading] = useState(true);
  const [teamMates, setTeamMates] = useState([]);
  const [allTeamMates, setAllTeamMates] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [countryFilter, setCountryFilter] = useState("");
  const [countries, setCountries] = useState([]);

  const fetchTeammates = async () => {
    setLoading(true);
    try {
      const resp = await fetch("/api/teamMates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: user?.id }),
      });
      if (!resp.ok) throw new Error("Failed to fetch teammates");
      const data = await resp.json();
      const users = data.users || [];
      setTeamMates(users);
      setAllTeamMates(users);
      // Extract unique countries
      const uniqueCountries = [...new Set(users.map((u) => u.country).filter(Boolean))].sort();
      setCountries(uniqueCountries);
    } catch (err) {
      setTeamMates([]);
      setAllTeamMates([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isLoading && user) fetchTeammates();
    if (!user && !isLoading) setLoading(false);
  }, [isLoading, user]);

  const handleSearch = (e) => {
    e && e.preventDefault();
    let filtered = [...allTeamMates];
    if (searchTerm.trim()) {
      const term = searchTerm.trim().toLowerCase();
      filtered = filtered.filter(
        (u) =>
          u.skills?.some((s) => s.toLowerCase().includes(term)) ||
          u.name?.toLowerCase().includes(term) ||
          u.bio?.toLowerCase().includes(term)
      );
    }
    if (countryFilter) {
      filtered = filtered.filter((u) => u.country === countryFilter);
    }
    setTeamMates(filtered);
  };

  const handleReset = () => {
    setSearchTerm("");
    setCountryFilter("");
    setTeamMates(allTeamMates);
  };

  useEffect(() => {
    if (allTeamMates.length > 0) handleSearch();
  }, [countryFilter]);

  if (isLoading || loading) return <LoadingComponent />;

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4" style={{ backgroundColor: "#0A0A0A" }}>
        <div className="text-center p-8 rounded-md" style={cardStyle}>
          <FontAwesomeIcon icon={faUsers} className="text-4xl mb-4" style={{ color: "#E8001D" }} />
          <h2 className="text-xl font-bold text-white mb-2" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Sign In to Find Teammates
          </h2>
          <p className="text-sm mb-6" style={{ color: "#A0A0A0" }}>
            Browse skill-matched teammates and send collaboration invites.
          </p>
          <a
            href="/login"
            className="inline-block px-6 py-2.5 rounded-md font-semibold text-white text-sm"
            style={{ background: "linear-gradient(135deg, #E8001D, #FF4444)" }}
          >
            Sign In
          </a>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen" style={{ backgroundColor: "#0A0A0A" }}>
        {/* Header */}
        <div className="relative py-12 px-6 text-center overflow-hidden" style={{ borderBottom: "1px solid #2A2A2A" }}>
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: "linear-gradient(#E8001D 1px, transparent 1px), linear-gradient(90deg, #E8001D 1px, transparent 1px)",
              backgroundSize: "50px 50px",
            }}
          />
          <div className="relative z-10">
            <span
              className="text-xs font-semibold uppercase tracking-widest px-3 py-1.5 rounded-sm border mb-4 inline-block"
              style={{ color: "#E8001D", borderColor: "rgba(232,0,29,0.3)", backgroundColor: "rgba(232,0,29,0.05)" }}
            >
              <FontAwesomeIcon icon={faUsers} className="mr-1" />
              Skill Matching
            </span>
            <h1
              className="text-4xl md:text-5xl font-bold text-white mt-2 mb-3"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Find Your Teammates
            </h1>
            <p className="text-base" style={{ color: "#A0A0A0" }}>
              {allTeamMates.length} developers on the platform — browse by skill, country, or name.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-3 mb-8">
            <form
              onSubmit={handleSearch}
              className="flex gap-2 flex-1"
            >
              <div className="relative flex-1">
                <FontAwesomeIcon
                  icon={faSearch}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-xs"
                  style={{ color: "#5A5A5A" }}
                />
                <input
                  type="text"
                  style={{ ...inputStyle, paddingLeft: "2.2rem", width: "100%" }}
                  placeholder="Search by skill, name, or bio..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onFocus={(e) => (e.target.style.borderColor = "#E8001D")}
                  onBlur={(e) => (e.target.style.borderColor = "#2A2A2A")}
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2 rounded-md font-semibold text-white text-sm flex items-center gap-2 transition-all"
                style={{
                  background: "linear-gradient(135deg, #E8001D, #FF4444)",
                  fontFamily: "'Inter', sans-serif",
                  whiteSpace: "nowrap",
                }}
              >
                <FontAwesomeIcon icon={faSearch} />
                Search
              </button>
            </form>

            {/* Country filter */}
            <select
              style={{ ...inputStyle, minWidth: "160px" }}
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              onFocus={(e) => (e.target.style.borderColor = "#E8001D")}
              onBlur={(e) => (e.target.style.borderColor = "#2A2A2A")}
            >
              <option value="" style={{ backgroundColor: "#1A1A1A" }}>All Countries</option>
              {countries.map((c) => (
                <option key={c} value={c} style={{ backgroundColor: "#1A1A1A" }}>{c}</option>
              ))}
            </select>

            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-4 py-2 rounded-md text-sm transition-all"
              style={{ color: "#A0A0A0", border: "1px solid #2A2A2A", backgroundColor: "#111111", whiteSpace: "nowrap" }}
              onMouseOver={(e) => { e.currentTarget.style.borderColor = "#E8001D"; e.currentTarget.style.color = "#FFFFFF"; }}
              onMouseOut={(e) => { e.currentTarget.style.borderColor = "#2A2A2A"; e.currentTarget.style.color = "#A0A0A0"; }}
            >
              <FontAwesomeIcon icon={faRotate} />
              Reset
            </button>
          </div>

          {/* Results count */}
          {allTeamMates.length > 0 && (
            <p className="text-sm mb-6" style={{ color: "#5A5A5A" }}>
              Showing <span style={{ color: "#E8001D", fontWeight: 600 }}>{teamMates.length}</span> of {allTeamMates.length} teammates
            </p>
          )}

          {/* Grid */}
          {teamMates.length > 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-wrap gap-5 justify-center"
            >
              {teamMates.map((t, index) => (
                <motion.div
                  key={t._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index * 0.03, 0.5), duration: 0.4 }}
                >
                  <TeammateCard
                    userId={t._id}
                    name={t.name}
                    bio={t.bio}
                    email={t.email}
                    githubID={t.githubID}
                    skills={t.skills}
                    country={t.country}
                    joinedOn={t.createdAt}
                    currentUser={user}
                    teamContext={null}
                  />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
              <FontAwesomeIcon icon={faFaceMeh} className="text-5xl" style={{ color: "#2A2A2A" }} />
              <h3
                className="text-xl font-semibold"
                style={{ color: "#5A5A5A", fontFamily: "'Space Grotesk', sans-serif" }}
              >
                {allTeamMates.length === 0 ? "No teammates found on the platform yet." : "No matches for your search."}
              </h3>
              {allTeamMates.length > 0 && (
                <button
                  onClick={handleReset}
                  className="text-sm px-4 py-2 rounded-md transition-all"
                  style={{ color: "#E8001D", border: "1px solid rgba(232,0,29,0.3)", backgroundColor: "rgba(232,0,29,0.05)" }}
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}
