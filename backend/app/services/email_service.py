import sib_api_v3_sdk
from sib_api_v3_sdk.rest import ApiException
from app.core.config import settings

def get_api():
    configuration = sib_api_v3_sdk.Configuration()
    configuration.api_key["api-key"] = settings.BREVO_API_KEY
    return sib_api_v3_sdk.TransactionalEmailsApi(
        sib_api_v3_sdk.ApiClient(configuration)
    )

def send_email(to_email: str, to_name: str, subject: str, html: str) -> bool:
    if not settings.BREVO_API_KEY:
        print(f"⚠️ Email non envoyé (pas de clé Brevo) — sujet: {subject}")
        return False
    try:
        api = get_api()
        email = sib_api_v3_sdk.SendSmtpEmail(
            to=[{"email": to_email, "name": to_name}],
            sender={
                "email": settings.BREVO_SENDER_EMAIL,
                "name":  settings.BREVO_SENDER_NAME,
            },
            subject=subject,
            html_content=html,
        )
        api.send_transac_email(email)
        print(f"✓ Email envoyé à {to_email}")
        return True
    except ApiException as e:
        print(f"❌ Brevo error: {e}")
        return False

# ── Templates ──────────────────────────────────────────────────────────────

def send_welcome_email(to_email: str, to_name: str):
    html = f"""
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:40px 20px">
      <div style="text-align:center;margin-bottom:32px">
        <h1 style="font-size:28px;font-weight:800;color:#0A0A0A;margin:0">
          <span style="color:#F97316">N</span>exor
        </h1>
      </div>
      <h2 style="font-size:22px;color:#0A0A0A;margin-bottom:12px">
        Bienvenue {to_name} ! 👋
      </h2>
      <p style="color:#525252;line-height:1.7;margin-bottom:24px">
        Votre compte Nexor est créé. Vous avez <strong>7 jours d'essai gratuit</strong>
        pour explorer toutes les fonctionnalités.
      </p>
      <a href="{settings.FRONTEND_URL}/fr/dashboard"
         style="display:inline-block;padding:12px 28px;background:#F97316;color:#fff;
                text-decoration:none;border-radius:8px;font-weight:700;font-size:15px">
        Accéder au dashboard →
      </a>
      <hr style="margin:32px 0;border:none;border-top:1px solid #eee">
      <p style="color:#A3A3A3;font-size:12px">
        Nexor — Intelligence e-commerce<br>
        Remboursement unique disponible dans les 72h après le premier paiement.
      </p>
    </div>
    """
    send_email(to_email, to_name, "Bienvenue sur Nexor 🚀", html)

def send_reset_password_email(to_email: str, to_name: str, reset_token: str):
    reset_url = f"{settings.FRONTEND_URL}/fr/auth/reset-password?token={reset_token}"
    html = f"""
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:40px 20px">
      <div style="text-align:center;margin-bottom:32px">
        <h1 style="font-size:28px;font-weight:800;color:#0A0A0A;margin:0">
          <span style="color:#F97316">N</span>exor
        </h1>
      </div>
      <h2 style="font-size:22px;color:#0A0A0A;margin-bottom:12px">
        Réinitialisation du mot de passe
      </h2>
      <p style="color:#525252;line-height:1.7;margin-bottom:8px">
        Bonjour {to_name},
      </p>
      <p style="color:#525252;line-height:1.7;margin-bottom:24px">
        Vous avez demandé à réinitialiser votre mot de passe.
        Cliquez sur le bouton ci-dessous — ce lien expire dans <strong>1 heure</strong>.
      </p>
      <a href="{reset_url}"
         style="display:inline-block;padding:12px 28px;background:#F97316;color:#fff;
                text-decoration:none;border-radius:8px;font-weight:700;font-size:15px">
        Réinitialiser mon mot de passe →
      </a>
      <p style="color:#A3A3A3;font-size:13px;margin-top:24px">
        Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.
        Votre mot de passe ne changera pas.
      </p>
      <hr style="margin:32px 0;border:none;border-top:1px solid #eee">
      <p style="color:#A3A3A3;font-size:12px">Nexor — Intelligence e-commerce</p>
    </div>
    """
    send_email(to_email, to_name, "Réinitialisation de votre mot de passe Nexor", html)

def send_verification_email(to_email: str, to_name: str, verify_token: str):
    verify_url = f"{settings.FRONTEND_URL}/fr/auth/verify-email?token={verify_token}"
    html = f"""
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:40px 20px">
      <div style="text-align:center;margin-bottom:32px">
        <h1 style="font-size:28px;font-weight:800;color:#0A0A0A;margin:0">
          <span style="color:#F97316">N</span>exor
        </h1>
      </div>
      <h2 style="font-size:22px;color:#0A0A0A;margin-bottom:12px">
        Vérifiez votre email ✉️
      </h2>
      <p style="color:#525252;line-height:1.7;margin-bottom:24px">
        Bonjour {to_name}, cliquez ci-dessous pour vérifier votre adresse email.
      </p>
      <a href="{verify_url}"
         style="display:inline-block;padding:12px 28px;background:#F97316;color:#fff;
                text-decoration:none;border-radius:8px;font-weight:700;font-size:15px">
        Vérifier mon email →
      </a>
      <p style="color:#A3A3A3;font-size:13px;margin-top:24px">
        Ce lien expire dans 24 heures.
      </p>
      <hr style="margin:32px 0;border:none;border-top:1px solid #eee">
      <p style="color:#A3A3A3;font-size:12px">Nexor — Intelligence e-commerce</p>
    </div>
    """
    send_email(to_email, to_name, "Vérifiez votre email Nexor", html)