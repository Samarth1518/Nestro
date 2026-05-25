import Link from "next/link";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoginForm } from "@/components/auth/login-form";
import { WordReveal } from "@/components/motion/word-reveal";

export const metadata = { title: "Log in" };

const LOGIN_PHOTO =
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80";

export default function LoginPage() {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      {/* Visual side */}
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <Image
          src={LOGIN_PHOTO}
          alt=""
          fill
          sizes="50vw"
          priority
          className="kenburns object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-ink/70 via-ink/30 to-transparent" />

        <div className="relative z-10 flex h-full flex-col justify-between p-12 text-ink-foreground">
          <p className="tracked-wide font-serif text-sm font-medium uppercase">
            N · E · S · T · R · O
          </p>

          <div>
            <WordReveal
              as="h1"
              text="Welcome home."
              className="font-serif text-5xl font-light leading-tight"
            />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-foreground/80">
              Trusted PGs, shared rooms, and temporary stays — built for students,
              interns and young professionals on the move.
            </p>
          </div>
        </div>
      </div>

      {/* Form side */}
      <div className="flex items-center justify-center px-6 py-16 lg:px-12">
        <Card className="w-full max-w-md border-0 shadow-none lg:border lg:shadow-sm">
          <CardHeader>
            <p className="tracked-md mb-2 text-xs font-medium uppercase text-primary">
              Sign in
            </p>
            <CardTitle className="font-serif text-3xl font-light">
              Welcome back.
            </CardTitle>
            <CardDescription>
              Pick up your search where you left off.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm />
            <p className="mt-6 text-center text-sm text-muted-foreground">
              New here?{" "}
              <Link href="/signup" className="text-primary hover:underline">
                Create an account
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
