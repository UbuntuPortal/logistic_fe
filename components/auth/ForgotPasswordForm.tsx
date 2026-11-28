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

type ForgotPasswordValues = {
  email: string;
};

export const ForgotPasswordForm: React.FC = () => {
  const form = useForm<ForgotPasswordValues>({ defaultValues: { email: "" } });

  async function onSubmit(values: ForgotPasswordValues) {
    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/forgot-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        }
      );

      toast.success(
        "If an account exists, you'll receive reset instructions by email."
      );
      form.reset();
    } catch (err) {
      console.error("Error:", err);
      toast.error("Unable to send reset email. Please try again later.");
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
          <Button type="submit" className="w-full bg-primary">
            Send reset link
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default ForgotPasswordForm;
