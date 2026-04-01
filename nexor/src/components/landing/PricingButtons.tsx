"use client";

import { useState, useEffect } from "react";
import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { paymentsApi } from "@/lib/api";

interface PricingButtonsProps {
  plan: "free" | "starter" | "pro";
  billing: "monthly" | "yearly";
  variantId?: string;
}

export default function PricingButtons({
  plan,
  billing,
  variantId,
}: PricingButtonsProps) {
  const { user, loading: authLoading } = useAuth();
  const locale = useLocale();
  const router = useRouter();
  const isFr = locale === "fr";
  const [loading, setLoading] = useState(false);

  // Reset loading si on revient en arrière
  useEffect(() => {
    setLoading(false);
  }, []);

  const handleClick = async () => {
  if (plan === "free") {
    if (user) {
      router.push(`/${locale}/dashboard`);
    } else {
      router.push(`/${locale}/auth`);
    }
    return;
  }

  // Si non connecté → rediriger vers auth
  if (!user) {
    router.push(`/${locale}/auth?redirect=pricing&plan=${plan}&billing=${billing}`);
    return;
  }

  if (user.plan === plan) return;
  if (!variantId) return;

  setLoading(true);
  try {
    // Redirect vers dashboard après paiement (pas landing)
    const redirect = `${window.location.origin}/${locale}/dashboard`;
    const data: any = await paymentsApi.createCheckout(variantId, redirect);
    if (data?.checkout_url) {
      window.location.href = data.checkout_url;
    } else {
      setLoading(false);
    }
  } catch (err) {
    console.error(err);
    setLoading(false);
  }
};

  const isCurrentPlan = user?.plan === plan;

  const label = () => {
  if (plan === "free")    return isFr ? "Commencer gratuitement" : "Start for free";
  if (isCurrentPlan)      return isFr ? "Plan actuel ✓" : "Current plan ✓";
  if (loading)            return isFr ? "Redirection…" : "Redirecting…";
  if (plan === "starter") return isFr ? "Choisir Starter" : "Choose Starter";
  return isFr ? "Choisir Pro" : "Choose Pro";
};

  return (
    <button
      onClick={handleClick}
      disabled={loading || isCurrentPlan}
      style={{
        width: "100%", padding: 12, borderRadius: 8,
        fontFamily: "var(--font-body)", fontSize: 14,
        fontWeight: 600,
        cursor: isCurrentPlan || loading || authLoading ? "not-allowed" : "pointer",
        border: plan === "starter" ? "none" : "1px solid var(--border2)",
        background: plan === "starter"
          ? "var(--accent)"
          : isCurrentPlan
          ? "var(--bg2)"
          : "var(--bg)",
        color: plan === "starter"
          ? "#fff"
          : isCurrentPlan
          ? "var(--text3)"
          : "var(--text2)",
        opacity: loading || authLoading ? 0.7 : 1,
        transition: "all 0.2s",
      }}
    >
      {label()}
    </button>
  );
}