import { readerLogout } from "@/app/account/login/actions";
import { getReaderAccount } from "@/lib/reader/reader-auth-session";

export async function ReaderAccountNav({
  variant = "desktop"
}: {
  variant?: "desktop" | "mobile";
}) {
  const account = await getReaderAccount();

  if (!account) {
    return (
      <a
        href="/account/login"
        className={
          variant === "desktop"
            ? "hidden rounded-full border border-[var(--color-line-strong)] px-4 py-2 text-sm font-medium text-[var(--color-ink)] transition hover:bg-white lg:inline-flex"
            : "rounded-[1rem] border border-[var(--color-line-strong)] px-4 py-3 text-center text-sm font-medium text-[var(--color-ink)] transition hover:bg-white"
        }
      >
        Sign in
      </a>
    );
  }

  return (
    <form
      action={readerLogout}
      className={
        variant === "desktop"
          ? "hidden items-center gap-3 lg:flex"
          : "flex items-center justify-between gap-3 rounded-[1rem] border border-[var(--color-line)] px-4 py-3"
      }
    >
      <span className="text-sm font-medium text-[var(--color-ink-muted)]">{account.email}</span>
      <button
        type="submit"
        className="rounded-full border border-[var(--color-line-strong)] px-4 py-2 text-sm font-medium text-[var(--color-ink)] transition hover:bg-white"
      >
        Sign out
      </button>
    </form>
  );
}
