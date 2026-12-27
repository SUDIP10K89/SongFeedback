import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";

export default function SignInPage() {
  return (
    <main className="auth-page">
      <section className="auth-intro"><p className="eyebrow">GOOD TO HAVE YOU BACK</p><h1>Pick up where<br />you left off.</h1><p>Your tracks and listening notes are waiting in your library.</p></section>
      <Suspense><SignIn appearance={{ variables: { colorPrimary: '#1ed760', colorBackground: '#181818', borderRadius: '8px' }, elements: { dividerLine: 'auth-divider-line', dividerText: 'auth-divider-text' } }} /></Suspense>
    </main>
  );
}
