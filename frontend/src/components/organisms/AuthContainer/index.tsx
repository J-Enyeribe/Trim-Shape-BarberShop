import React, { useState, useEffect } from "react";
import { AuthWrapper } from "./index.styles";
import AuthTabs from "../../molecules/AuthTabs";
import AuthForm from "../AuthForm";

const AuthContainer = () => {
  const [role, setRole] = useState<"customer" | "barber">("customer");
  const [authMode, setAuthMode] = useState<
    | "login"
    | "register"
    | "verifyOtp"
    | "forgotPassword"
    | "resetOtp"
    | "resetPassword"
  >("login");

  useEffect(() => {
    localStorage.setItem("role", role);
  }, [role]);

  const handleSetRole = (newRole: "customer" | "barber") => {
    setRole(newRole)
  }

  return (
    <AuthWrapper>
      {authMode !== "verifyOtp" &&
        authMode !== "forgotPassword" &&
        authMode !== "resetPassword" &&
        authMode !== "resetOtp" && ( 
          <AuthTabs
            activeRole={role}
            onRoleChange={(newRole) => handleSetRole(newRole)}
          />
        )}

      <AuthForm role={role} mode={authMode} setAuthMode={setAuthMode} />
    </AuthWrapper>
  );
};

export default AuthContainer;
