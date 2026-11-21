"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "sonner";
import {
  AuthRequestError,
  requestPasswordReset,
} from "@/lib/auth/passwordReset";

type ForgotPasswordValues = {
  email: string;
};

export const ForgotPasswordForm: React.FC = () => {
  const form = useForm<ForgotPasswordValues>({ defaultValues: { email: "" } });

  async function onSubmit(values: ForgotPasswordValues) {
    try {
      // POST /auth/password-reset/ on the Auth service (ADM-00).
      await requestPasswordReset(values.email);
      // Neutral wording: never reveal whether the address has an account.
      toast.success(
        "If an account exists, you'll receive reset instructions by email."
      );
      form.reset();
    } catch (err) {
      // A failure is reported as a failure — never as "email sent".
      if (err instanceof AuthRequestError && err.fields.email) {
        form.setError("email", { message: err.fields.email });
      } else {
        toast.error(
          err instanceof AuthRequestError
            ? err.message
            : "Unable to send reset email. Please try again later."
        );
      }
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input placeholder="you@company.com" type="email" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex w-full">
          <Button
            type="submit"
            className="w-full bg-primary"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? "Sending…" : "Send reset link"}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default ForgotPasswordForm;
