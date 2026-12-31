"use client";

import { useState } from "react";
import { useLocale, LocalText } from "@/components/locale-provider";

type RequestType = "access" | "rectification" | "deletion";

export function PrivacyRequestForm() {
  const { t } = useLocale();
  const [email, setEmail] = useState("");
  const [requestType, setRequestType] = useState<RequestType>("deletion");
  const [details, setDetails] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    setStatus("submitting");

    try {
      const response = await fetch("/api/privacy/request", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email,
          requestType,
          details,
          website,
        }),
      });

      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setStatus("error");
        setErrorMessage(
          data.error || "Impossible d’enregistrer ta demande pour le moment.",
        );
        return;
      }

      setStatus("success");
      setEmail("");
      setDetails("");
    } catch {
      setStatus("error");
      setErrorMessage("Erreur réseau. Merci de réessayer dans un instant.");
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        className="border-l-2 border-[#B84A2E] pl-5 py-2 space-y-2"
      >
        <p className="font-serif text-xl text-[#1C1A17]">
          <LocalText>{"Ta demande a bien été enregistrée."}</LocalText>
        </p>
        <p className="text-sm leading-relaxed text-[#1C1A17]/75">
          Nous traiterons ta demande dans les meilleurs délais sur l’adresse
          email indiquée.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label
          htmlFor="privacy-email"
          className="block text-sm font-medium text-[#1C1A17]"
        >
          <LocalText>{"Adresse email concernée"}</LocalText> <span className="text-[#B84A2E]">*</span>
        </label>
        <input
          id="privacy-email"
          type="email"
          required
          maxLength={254}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nom@exemple.com"
          className="w-full border-b border-[#D8CFC0] bg-transparent py-2.5 text-sm text-[#1C1A17] placeholder:text-[#1C1A17]/35 focus:border-[#B84A2E] focus:outline-none"
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="privacy-type"
          className="block text-sm font-medium text-[#1C1A17]"
        >
          <LocalText>{"Objet de ta demande"}</LocalText>
        </label>
        <select
          id="privacy-type"
          value={requestType}
          onChange={(e) => setRequestType(e.target.value as RequestType)}
          className="w-full border-b border-[#D8CFC0] bg-[#F3EFE6] py-2.5 text-sm text-[#1C1A17] focus:border-[#B84A2E] focus:outline-none"
        >
          <option value="deletion">{t("Suppression de mes données et retrait du consentement")}</option>
          <option value="access">{t("Accès à mes données enregistrées")}</option>
          <option value="rectification">{t("Rectification de mes informations")}</option>
        </select>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="privacy-details"
          className="block text-sm font-medium text-[#1C1A17]"
        >
          {t("Précisions")}{" "}
          <span className="font-normal text-[#1C1A17]/50">{t("(facultatif)")}</span>
        </label>
        <textarea
          id="privacy-details"
          rows={3}
          maxLength={1000}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder={t("Indique toute information utile au traitement de ta demande.")}
          className="w-full resize-y border-b border-[#D8CFC0] bg-transparent py-2 text-sm text-[#1C1A17] placeholder:text-[#1C1A17]/35 focus:border-[#B84A2E] focus:outline-none"
        />
      </div>

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="privacy-website">Site web</label>
        <input
          id="privacy-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {status === "error" && errorMessage && (
        <p role="alert" className="text-sm text-[#B84A2E]">
          {t(errorMessage)}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-full bg-[#1C1A17] px-8 py-3 text-sm font-medium text-[#F3EFE6] transition-colors hover:bg-[#B84A2E] disabled:opacity-65"
      >
        {t(status === "submitting" ? "Envoi en cours…" : "Envoyer ma demande")}
      </button>
    </form>
  );
}
