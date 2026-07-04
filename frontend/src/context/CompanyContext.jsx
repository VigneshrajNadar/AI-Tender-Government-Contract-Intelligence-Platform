/**
 * CompanyContext — Global Company Digital Twin
 *
 * Provides the company profile to every component in the app.
 * Modules (Eligibility, Recommendations, Win Predictor, Proposals, Multi-Agent)
 * auto-load from this context — no repeated user input.
 */
import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getCompanyProfile } from "../api/client";

const CompanyContext = createContext(null);

export function CompanyProvider({ children }) {
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasProfile, setHasProfile] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getCompanyProfile();
      if (res.data) {
        setCompany(res.data);
        setHasProfile(true);
        // Also persist to localStorage as fast cache
        localStorage.setItem("company_profile", JSON.stringify(res.data));
      } else {
        // Try localStorage fallback
        const cached = localStorage.getItem("company_profile");
        if (cached) {
          setCompany(JSON.parse(cached));
          setHasProfile(true);
        }
      }
    } catch {
      // Use localStorage if backend unreachable
      const cached = localStorage.getItem("company_profile");
      if (cached) {
        setCompany(JSON.parse(cached));
        setHasProfile(true);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadProfile(); }, [loadProfile]);

  const updateCompany = (data) => {
    setCompany(data);
    setHasProfile(true);
    localStorage.setItem("company_profile", JSON.stringify(data));
  };

  /**
   * Returns a minimal profile object compatible with all AI modules.
   * Falls back gracefully if profile not set.
   */
  const getAIProfile = () => {
    if (!company) return null;
    return {
      name: company.name,
      sector: company.sector,
      state: company.state,
      city: company.city || "",
      years_experience: company.years_experience || 0,
      annual_turnover: company.annual_turnover || 0,
      employee_count: company.employee_count || 0,
      certifications: company.certifications || [],
      past_wins: company.past_tender_wins || 0,
      past_bids: company.past_tender_bids || 0,
      services_offered: company.services_offered || [],
      past_projects: company.past_projects || [],
      gst_registered: company.gst_registered,
      pan_registered: company.pan_registered,
      technical_skills: company.technical_skills || [],
      key_employees: company.key_employees || [],
    };
  };

  return (
    <CompanyContext.Provider value={{ company, loading, hasProfile, updateCompany, loadProfile, getAIProfile }}>
      {children}
    </CompanyContext.Provider>
  );
}

export const useCompany = () => {
  const ctx = useContext(CompanyContext);
  if (!ctx) throw new Error("useCompany must be used within CompanyProvider");
  return ctx;
};
