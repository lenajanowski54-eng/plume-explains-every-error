/** Turns a sign-in service error into a French message; raw provider text is never shown. */
export function authErrorMessage(error: { code?: string | undefined; message: string }): string {
  switch (error.code) {
    case "invalid_credentials":
      return "Adresse email ou mot de passe incorrect.";
    case "email_not_confirmed":
      return "Ton adresse n'est pas encore confirmée. Clique sur le lien reçu par email, puis reconnecte-toi.";
    case "user_already_exists":
    case "email_exists":
      return "Un compte existe déjà avec cette adresse. Connecte-toi plutôt.";
    case "weak_password":
      return "Ce mot de passe est trop fragile ou déjà connu. Choisis-en un autre, plus long.";
    case "same_password":
      return "Choisis un mot de passe différent de l'ancien.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Trop de tentatives. Patiente quelques minutes puis réessaie.";
    case "email_address_invalid":
    case "validation_failed":
      return "Cette adresse email ne semble pas valide.";
    case "session_not_found":
    case "otp_expired":
      return "Ce lien a expiré. Demande un nouveau lien depuis « Mot de passe oublié ».";
    default:
      return "Ça n'a pas fonctionné. Réessaie dans un instant.";
  }
}
