"use client";

import React, { useState } from "react";
import { FileUpload } from "@/components/ui/file-upload";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

/* ----------------------------- Schema ----------------------------- */
const completeBulkSchema = z.object({
  username: z.string().min(2, "Full name must be at least 2 characters"),
  job_title: z.string().min(2, "Job title must be at least 2 characters"),
  address: z.string().min(2, "Company address must be at least 2 characters"),
  company_website: z.string().url("Please enter a valid website URL"),
});

type CompleteBulkData = z.infer<typeof completeBulkSchema>;

/* --------------------------- Component ---------------------------- */
export default function BulkRegistration() {
  const session = useSession();
  const router = useRouter();

  const [companyLogoUrl, setCompanyLogoUrl] = useState<string>("");
  const [companyDocumentUrl, setCompanyDocumentUrl] = useState<string>("");

  const form = useForm<CompleteBulkData>({
    resolver: zodResolver(completeBulkSchema),
    defaultValues: {
      username: "",
      job_title: "",
      address: "",
      company_website: "",
    },
  });

  const onSubmit = async (data: CompleteBulkData) => {
    if (!companyLogoUrl || !companyDocumentUrl) {
      toast.error("Please upload all required documents");
      return;
    }

    if (!session?.data?.user?.email) {
      toast.error("Please sign in first");
      return;
    }

    const payload = {
      ...data,
      company_logo: companyLogoUrl,
      document: companyDocumentUrl,
      bulk_registered: false,
    };

    try {
      console.log(payload);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_AUTH_API_URL}/auth/profile/update/`,
        {
          method: "PATCH",
          body: JSON.stringify(payload),
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.data?.user?.accessToken}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error("Network response was not ok");
      }

      toast.success("Registration completed successfully");
      router.push("/ff");
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <Card>
        <CardHeader>
          <CardTitle>Complete Your Registration</CardTitle>
          <CardDescription>
            Please fill in the following information to complete your
            registration.
          </CardDescription>
        </CardHeader>

        <div className="px-4">
          {" "}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="John Doe"
                        autoComplete="name"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="job_title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Job Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Operations Manager" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company Address</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="123 Main St, Lagos"
                        autoComplete="address"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="company_website"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company Website</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="https://www.example.com"
                        autoComplete="url"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FileUpload
                label="Company Logo"
                value={companyLogoUrl}
                onChange={setCompanyLogoUrl}
                folder="company-logos"
                accept="image/*"
              />

              <FileUpload
                label="Company Document"
                value={companyDocumentUrl}
                onChange={setCompanyDocumentUrl}
                folder="company-documents"
                accept=".pdf,.doc,.docx"
              />

              <CardFooter className="px-0">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={form.formState.isSubmitting}
                >
                  {form.formState.isSubmitting ? "Submitting..." : "Register"}
                </Button>
              </CardFooter>
            </form>
          </Form>
        </div>
      </Card>
    </div>
  );
}
