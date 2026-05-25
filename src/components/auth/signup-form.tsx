"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signupSchema, type SignupInput } from "@/lib/validators/auth";
import { cn } from "@/lib/utils";

export function SignupForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: { role: "renter" },
  });

  const role = watch("role");

  const onSubmit = async (data: SignupInput) => {
    setServerError(null);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as {
        error?: Record<string, string[]>;
      } | null;
      const msg =
        body?.error?.email?.[0] ||
        body?.error?._form?.[0] ||
        "Sign-up failed. Please try again.";
      setServerError(msg);
      return;
    }

    const login = await signIn("credentials", {
      email: data.email,
      password: data.password,
      redirect: false,
    });

    if (login?.error) {
      setServerError("Account created, but auto-login failed. Try logging in manually.");
      router.push("/login");
      return;
    }

    router.push(data.role === "owner" ? "/owner" : "/");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label>I am a…</Label>
        <div className="grid grid-cols-2 gap-2">
          {(["renter", "owner"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setValue("role", r, { shouldValidate: true })}
              className={cn(
                "rounded-md border px-3 py-2 text-sm font-medium transition-colors",
                role === r
                  ? "border-primary bg-primary/5 text-primary"
                  : "hover:bg-accent"
              )}
            >
              {r === "renter" ? "Renter / Student" : "Owner / PG Manager"}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="name">Name</Label>
        <Input id="name" autoComplete="name" {...register("name")} />
        {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" autoComplete="email" {...register("email")} />
        {errors.email && (
          <p className="text-xs text-destructive">{errors.email.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          {...register("password")}
        />
        {errors.password && (
          <p className="text-xs text-destructive">{errors.password.message}</p>
        )}
      </div>

      {serverError && <p className="text-sm text-destructive">{serverError}</p>}

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Creating account…" : "Create account"}
      </Button>

      <div className="relative my-2">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-background px-2 text-muted-foreground">or</span>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={() => signIn("google", { callbackUrl: "/" })}
      >
        Sign up with Google
      </Button>
    </form>
  );
}
