"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Building2, Car, CheckCircle, CircleDashed, User } from "lucide-react";
import { signUpAction } from "@/actions/sign-up-action";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { SelfSignupRole } from "@/lib/permissions";
import { SignUpFormValues, signUpSchema } from "@/utils/types";

const ACCOUNT_OPTIONS: {
  value: SelfSignupRole;
  label: string;
  description: string;
  icon: typeof User;
}[] = [
  {
    value: "buyer",
    label: "Car Buyer",
    description: "Browse cars, track inquiries, and leave reviews.",
    icon: User,
  },
  {
    value: "seller",
    label: "Individual Seller",
    description: "List your personal vehicle (approved by Simukuza staff).",
    icon: Car,
  },
  {
    value: "dealership",
    label: "Dealership",
    description: "One dealership profile to manage and publish inventory.",
    icon: Building2,
  },
];

export default function SignupPage() {
  const router = useRouter();
  const [accountType, setAccountType] = useState<SelfSignupRole>("buyer");
  const [state, formAction, isPending] = useActionState(signUpAction, null);

  const {
    register,
    formState: { errors },
  } = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      account_type: "buyer",
    },
  });

  useEffect(() => {
    if (state?.status === 200 && state.redirectTo) {
      router.push(state.redirectTo);
      router.refresh();
    }
  }, [state, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Sign Up</CardTitle>
          <CardDescription>
            Create your Simukuza account and choose how you plan to use it
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            action={(formData: FormData) => {
              formData.set("account_type", accountType);
              startTransition(() => {
                formAction(formData);
              });
            }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label>Account Type</Label>
              <input type="hidden" name="account_type" value={accountType} />
              <div className="grid gap-2">
                {ACCOUNT_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const selected = accountType === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setAccountType(option.value)}
                      className={`flex items-start gap-3 rounded-lg border p-3 text-left transition-colors ${
                        selected
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                          : "border-gray-200 hover:bg-gray-50"
                      }`}
                      aria-pressed={selected}
                    >
                      <Icon
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          selected ? "text-primary" : "text-gray-500"
                        }`}
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {option.label}
                        </p>
                        <p className="text-xs text-gray-600">
                          {option.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-gray-500">
                Simukuza staff accounts are invite-only and cannot be created
                through public sign-up.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="full_name">Full Name</Label>
              <Input
                id="full_name"
                type="text"
                placeholder="John Doe"
                autoComplete="name"
                {...register("full_name")}
              />
              {errors.full_name && (
                <p className="text-sm text-red-600">
                  {errors.full_name.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="john@example.com"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-sm text-red-600">
                  {errors.password.message}
                </p>
              )}
            </div>
            {state?.status && state.status >= 400 && (
              <div className="flex items-center text-red-600 space-x-2">
                <AlertCircle size={16} />
                <span className="text-sm">{state.message}</span>
              </div>
            )}
            {state?.status === 200 && (
              <div className="flex items-center text-green-600 space-x-2">
                <CheckCircle size={16} />
                <span className="text-sm">{state.message}</span>
              </div>
            )}
            <Button
              disabled={isPending}
              type="submit"
              className="w-full relative"
            >
              {isPending ? "Creating account..." : "Sign Up"}
              {isPending && (
                <span className="absolute right-3 flex items-center justify-center">
                  <CircleDashed className="w-4 h-4 animate-spin" />
                </span>
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center">
          <p className="text-sm text-gray-600">
            Already have an account?{" "}
            <Link href="/login" className="text-lightblue hover:underline">
              Log in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
