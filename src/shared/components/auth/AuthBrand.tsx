import Image from "next/image";
export function AuthBrand({ variant = "login" }: { variant?: "login" | "entry" | "session" }) {
  const entry = variant === "entry";
  const session = variant === "session";
  return <header className={entry ? "fields-entry-brand" : session ? "session-check-brand" : "auth-viewport__brand flex flex-col items-center text-center"}>
    <Image src="/brand/archistudio-logo.webp" alt="" width={entry ? 112 : session ? 80 : 56} height={entry ? 112 : session ? 80 : 56} priority
      className={entry ? "fields-entry-logo" : session ? "session-check-logo" : "auth-viewport__logo mb-3 size-14 object-contain"} />
    <h1 className={entry ? "fields-entry-wordmark font-heading" : session ? "session-check-wordmark font-heading" : "auth-viewport__wordmark font-heading text-2xl font-normal leading-tight tracking-[0.18em] sm:text-[26px]"}>
      <span className="font-bold text-white">a r c h i s t u d i o</span>
    </h1>
    <p className={entry ? "fields-entry-caption" : session ? "session-check-caption" : "auth-viewport__caption mt-1 text-[11px] font-normal tracking-[0.25em] text-neutral-400 sm:text-xs"}>architecture studio &amp; construction</p>
  </header>;
}
