import Link from "next/link";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SignupForm } from "@/components/auth/signup-form";
import { WordReveal } from "@/components/motion/word-reveal";

export const metadata = { title: "Sign up" };

const SIGNUP_PHOTO =
  "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1600&q=80";

export default function SignupPage() {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      {/* Form side (left on signup, right on login — feels more balanced) */}
      <div className="order-2 flex items-center justify-center px-6 py-16 lg:order-1 lg:px-12">
        <Card className="w-full max-w-md border-0 shadow-none lg:border lg:shadow-sm">
          <CardHeader>
            <p className="tracked-md mb-2 text-xs font-medium uppercase text-primary">
              Join Nestro
            </p>
            <CardTitle className="font-serif text-3xl font-light">
              Start your search.
            </CardTitle>
            <CardDescription>
              Trusted stays — no brokers, no hidden fees.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SignupForm />
            <p className="mt-6 text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/login" className="text-primary hover:underline">
                Log in
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Visual side */}
      <div className="relative order-1 hidden overflow-hidden bg-ink lg:order-2 lg:block">
        <Image
          src={SIGNUP_PHOTO}
          alt=""
          fill
          sizes="50vw"
          priority
          className="kenburns object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-tl from-ink/70 via-ink/30 to-transparent" />

        <div className="relative z-10 flex h-full flex-col justify-between p-12 text-ink-foreground">
          <p className="tracked-wide font-serif text-sm font-medium uppercase">
            N · E · S · T · R · O
          </p>
          <div>
            <WordReveal
              as="h1"
              text="A home, in a city new to you."
              className="font-serif text-5xl font-light leading-tight"
            />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-foreground/80">
              Built for relocations. Filter by stay duration, audience, lifestyle —
              and the people you'd actually share a place with.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
