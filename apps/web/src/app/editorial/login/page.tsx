import { LoginForm } from "./login-form";

export default function EditorialLoginPage() {
  return <main className="flex min-h-screen items-center justify-center bg-[#f8f9fb] px-5 py-12 text-[#171717]"><section className="w-full max-w-md border border-gray-200 bg-white p-7 sm:p-10"><a href="/" className="display-font text-4xl font-bold text-[#b30d05]">Kumneger</a><p className="mt-8 text-xs font-bold uppercase tracking-wider text-[#920a04]">Newsroom</p><h1 className="mt-2 text-3xl font-bold">Sign in</h1><p className="mt-3 text-sm leading-6 text-gray-600">Use your editorial account to access the newsroom.</p><LoginForm /></section></main>;
}
