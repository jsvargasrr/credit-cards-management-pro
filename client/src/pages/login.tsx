import { Redirect } from "wouter";
import { LoginForm } from "@/features/auth/components/login-form";
import { useAuth } from "@/features/auth/context";

export default function LoginPage() {
  const { isAuthenticated, isLoading } = useAuth();

  if (!isLoading && isAuthenticated) {
    return <Redirect to="/" />;
  }

  return <LoginForm />;
}
