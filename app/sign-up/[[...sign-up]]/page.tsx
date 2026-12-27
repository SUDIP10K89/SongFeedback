import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";

export default function SignUpPage() {
  return (
    <main className="auth-page">
      <section className="auth-intro"><p className="eyebrow">MAKE ROOM FOR GOOD FEEDBACK</p><h1>Start a listening<br />library.</h1><p>Add a track, share what you hear, and keep every note attached to its moment.</p></section>
      <Suspense><SignUp appearance={{ variables: { colorPrimary: '#1ed760', colorBackground: '#181818', borderRadius: '8px' }, elements: { dividerLine: 'auth-divider-line', dividerText: 'auth-divider-text' } }} /></Suspense>
    </main>
  );
}
