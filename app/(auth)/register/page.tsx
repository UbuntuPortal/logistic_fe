"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "sonner";
import { countries } from "@/lib/countries";
import { FileUpload } from "@/components/ui/file-upload";

// Step 1 Schema
const step1Schema = z.object({
  full_name: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  job_title: z.string().min(2, "Job title is r  equired"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[0-9]/, "Must contain at least one number")
    .regex(/[^A-Za-z0-9]/, "Must contain at least one special character"),
  phone: z
    .string()
    .min(10, "Please enter a valid phone number")
    .regex(/^\+?[\d\s-]+$/, "Invalid phone number format"),
  role: z.enum(
    [
      "logistics_service_provider",
      "freight_forwarder",
      "beneficial_cargo_owner",
      "carrier",
    ],
    {
      required_error: "Please select a role",
    }
  ),
  country: z.string().min(2, "Country is required"),
  terms: z.boolean().refine(val => val === true, {
    message: "You must accept the terms and conditions",
  }),
});

// Step 2 Schema (Freight Forwarder)
const step2Schema = z.object({
  company_name: z.string().min(2, "Company name is required"),
  address: z.string().min(5, "Address is required"),
  company_website: z
    .string()
    .optional()
    .refine(
      (url: string | undefined) => {
        if (!url || url.trim() === "") return true;
        try {
          new URL(url);
          return url.startsWith("http://") || url.startsWith("https://");
        } catch {
          return false;
        }
      },
      {
        message: "Must be a valid URL with http:// or https://",
      }
    ),
  company_logo: z.string().url().optional(),
});

type Step1FormValues = z.infer<typeof step1Schema>;
type Step2FormValues = z.infer<typeof step2Schema>;

type Country = {
  name: string;
  code: string;
  dial_code: string;
};

export default function SignupPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [step1Data, setStep1Data] = useState<Step1FormValues | null>(null);
  const [step2Data, setStep2Data] = useState<Step2FormValues | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [companyLogoUrl, setCompanyLogoUrl] = useState<string>("");
  const [documentUrl, setDocumentUrl] = useState<string>("");

  const step1Form = useForm<Step1FormValues>({
    resolver: zodResolver(step1Schema),
    defaultValues: {
      full_name: "",
      email: "",
      job_title: "",
      password: "",
      country: "",
      phone: "",
      role: undefined,
      terms: false,
    },
  });

  const step2Form = useForm<Step2FormValues>({
    resolver: zodResolver(step2Schema),
    defaultValues: {
      company_name: "",
      address: "",
      company_website: "",
    },
  });

  const selectedRole = step1Form.watch("role");

  const onStep1Submit = async (data: Step1FormValues) => {
    if (!selectedCountry) {
      toast.error("Please select a country");
      return;
    }

    const formattedPhoneNumber = `${selectedCountry!.dial_code}${data.phone}`;
    const { terms, ...signUpData } = data;
    if (!terms) {
      toast.error("Please agree to the terms");
      return;
    }

    setIsSubmitting(true);
    setSubmissionError(null);

    try {
      setStep1Data(data);

      if (data.role === "freight_forwarder") {
        // When moving to step 2, restore form data if it exists, otherwise reset
        step2Form.reset(
          step2Data ?? {
            company_name: "",
            address: "",
            company_website: "",
          }
        );

        // Small delay to ensure form is reset before transition
        setTimeout(() => {
          setCurrentStep(2);
        }, 100);
        return;
      }

      const finalSignUpData = {
        ...signUpData,
        phone: formattedPhoneNumber,
      };

      // Carriers register through a dedicated endpoint. Per the booking guide
      // (Step 4), `role` must not be sent — the server forces it to `carrier`
      // and ignores anything we send, so we strip it to avoid a silent no-op.
      const isCarrier = data.role === "carrier";
      const { role: _role, ...signUpDataWithoutRole } = finalSignUpData;

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_AUTH_API_URL}${
          isCarrier ? "/auth/carrier-registration/" : "/auth/registration/"
        }`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(
            isCarrier ? signUpDataWithoutRole : finalSignUpData
          ),
        }
      );

      if (!response.ok) {
        let errorMessage = "Unexpected error";

        try {
          const data = await response.json();

          // Example backend shape: { email: ["user with this email already exists."] }
          const firstKey = Object.keys(data)[0];

          if (firstKey && Array.isArray(data[firstKey])) {
            errorMessage = data[firstKey][0]; // Take the first message
          } else if (typeof data === "string") {
            errorMessage = data;
          }
        } catch {
          // Fallback if JSON parsing fails
          errorMessage = response.statusText || "Unexpected error";
        }

        toast.error(errorMessage);
        return;
      }

      toast.success(
        isCarrier
          ? "Carrier registered! Check your email to verify, then an admin will activate your account."
          : "Signup successful! Please check your email for verification."
      );
      router.push("/verify-account");
    } catch (error) {
      console.error("Step 1 submission error:", error);
      setSubmissionError("Failed to process signup. Please try again.");
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const onStep2Submit = async (data: Step2FormValues) => {
    if (!step1Data) {
      step1Form.setError("root", { message: "Missing initial form data" });
      setCurrentStep(1);
      return;
    }

    setIsSubmitting(true);
    setSubmissionError(null);

    try {
      const { terms, ...signUpData } = step1Data;
      if (!terms) {
        toast.error("Please agree to the terms");
        return;
      }

      if (!selectedCountry) {
        toast.error("Please select a country");
        return;
      }

      // Format the phone number with the country dial code
      const formattedPhoneNumber = `${selectedCountry!.dial_code}${signUpData.phone}`;

      const completeData = {
        ...signUpData,
        phone: formattedPhoneNumber, // ✅ Use formatted phone number
        ...data,
        company_logo: companyLogoUrl || undefined,
        document: documentUrl || undefined,
      };

      // Create a new object with only defined and non-empty values
      const cleanData: Record<string, unknown> = {};

      Object.entries(completeData).forEach(([key, value]) => {
        if (value !== undefined && value !== "") {
          cleanData[key] = value;
        }
      });

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_AUTH_API_URL}/auth/freight-forwarder-registration/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(completeData),
        }
      );

      if (!response.ok) {
        let errorMessage = "Unexpected error";

        try {
          const data = await response.json();

          // Example backend shape: { email: ["user with this email already exists."] }
          const firstKey = Object.keys(data)[0];

          if (firstKey && Array.isArray(data[firstKey])) {
            errorMessage = data[firstKey][0]; // Take the first message
          } else if (typeof data === "string") {
            errorMessage = data;
          }
        } catch {
          // Fallback if JSON parsing fails
          errorMessage = response.statusText || "Unexpected error";
        }

        toast.error(errorMessage);
        return;
      }

      toast.success(
        "Signup successful! Please check your email for verification."
      );
      router.push("/verify-account");
    } catch (error) {
      setSubmissionError("Failed to complete signup. Please try again.");
      console.error("Step 2 submission error:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrevStep = () => {
    // Save current step 2 form data before going back
    const currentStep2Values = step2Form.getValues();
    setStep2Data(currentStep2Values);

    setCurrentStep(1);
    setSubmissionError(null);
  };

  return (
    <div className="flex h-screen w-full max-w-md items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-center text-xl font-bold">
            Create an account
          </CardTitle>
          <CardDescription className="text-center text-primary">
            {currentStep === 1
              ? "Enter your information to get started with LogiTrack"
              : "Please provide additional company information"}
          </CardDescription>

          {selectedRole === "freight_forwarder" && (
            <div
              aria-live="polite"
              className="mt-2 flex items-center justify-center"
            >
              <span className="sr-only">Step {currentStep} of 2</span>
              <div className="flex items-center">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full ${
                    currentStep >= 1 ? "bg-primary text-white" : "bg-gray-200"
                  }`}
                >
                  {currentStep > 1 ? <Check className="h-4 w-4" /> : "1"}
                </div>
                <div
                  className={`h-1 w-10 ${
                    currentStep > 1 ? "bg-primary" : "bg-gray-200"
                  }`}
                />
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full ${
                    currentStep >= 2 ? "bg-primary text-white" : "bg-gray-200"
                  }`}
                >
                  2
                </div>
              </div>
            </div>
          )}
        </CardHeader>

        {submissionError && (
          <div className="px-6 text-sm font-medium text-destructive">
            {submissionError}
          </div>
        )}

        {currentStep === 1 ? (
          <Form {...step1Form}>
            <form
              id="signup-step1-form"
              onSubmit={step1Form.handleSubmit(onStep1Submit)}
            >
              <CardContent className="space-y-1">
                {step1Form.formState.errors.root && (
                  <p className="text-sm font-medium text-destructive">
                    {step1Form.formState.errors.root.message}
                  </p>
                )}

                <FormField
                  control={step1Form.control}
                  name="full_name"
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
                  control={step1Form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="name@company.com"
                          type="email"
                          autoComplete="email"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={step1Form.control}
                  name="job_title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Job Title</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Logistics Manager"
                          autoComplete="organization-title"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    control={step1Form.control}
                    name="country"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Country</FormLabel>
                        <Select
                          onValueChange={value => {
                            field.onChange(value);
                            setSelectedCountry(
                              countries.find(c => c.code === value) || null
                            );
                          }}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select your country" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {countries.map(country => (
                              <SelectItem
                                key={country.code}
                                value={country.code}
                              >
                                {country.name} ({country.dial_code})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={step1Form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <div className="flex">
                            <span className="inline-flex w-20 items-center justify-center rounded-l-md border border-r-0 border-gray-300 bg-gray-200 text-xs text-gray-900">
                              {selectedCountry
                                ? selectedCountry.dial_code
                                : "+--"}
                            </span>

                            <Input
                              placeholder="(555) 123-4567"
                              type="tel"
                              autoComplete="tel"
                              className="rounded-l-none"
                              {...field}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={step1Form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showPassword ? "text" : "password"}
                            autoComplete="new-password"
                            aria-describedby="password-requirements"
                            {...field}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-0 top-0 h-full px-3 py-2 text-gray-400 hover:text-gray-600"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={
                              showPassword ? "Hide password" : "Show password"
                            }
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <div
                        id="password-requirements"
                        className="mt-1 text-xs text-muted-foreground"
                      >
                        Must be 8+ chars with uppercase, number, and special
                        char
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={step1Form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Select your role</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select your role" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="beneficial_cargo_owner">
                            Beneficial Cargo Owner
                          </SelectItem>
                          <SelectItem value="freight_forwarder">
                            Freight Forwarder
                          </SelectItem>
                          <SelectItem value="logistics_service_provider">
                            Logistics Service Provider
                          </SelectItem>
                          <SelectItem value="carrier">Carrier</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={step1Form.control}
                  name="terms"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                          I agree to the{" "}
                          <Link
                            href="/term-of-service"
                            className="text-primary hover:underline"
                          >
                            terms of service
                          </Link>{" "}
                          and{" "}
                          <Link
                            href="/privacy-policy"
                            className="text-primary hover:underline"
                          >
                            privacy policy
                          </Link>
                        </FormLabel>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter className="flex flex-col space-y-2">
                <Button
                  type="submit"
                  className="w-full bg-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-4">
                      <Loader className="animate-spin" /> Creating
                    </span>
                  ) : selectedRole === "freight_forwarder" ? (
                    <span className="flex items-center">
                      Continue <ArrowRight className="ml-2 h-4 w-4" />
                    </span>
                  ) : (
                    "Create Account"
                  )}
                </Button>
                <div className="text-center text-sm">
                  Already have an account?{" "}
                  <Link
                    href="/login"
                    className="font-medium text-primary hover:underline"
                  >
                    Sign in
                  </Link>
                </div>
              </CardFooter>
            </form>
          </Form>
        ) : (
          <Form {...step2Form} key="step2-form">
            <form
              id="signup-step2-form"
              onSubmit={step2Form.handleSubmit(onStep2Submit)}
            >
              <CardContent className="space-y-4">
                {step2Form.formState.errors.root && (
                  <p className="text-sm font-medium text-destructive">
                    {step2Form.formState.errors.root.message}
                  </p>
                )}

                <FormField
                  control={step2Form.control}
                  name="company_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Logistics Inc."
                          autoComplete="off"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={step2Form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company Address</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="123 Business St, City, State"
                          autoComplete="off"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={step2Form.control}
                  name="company_website"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Company Website{" "}
                        <span className="text-sm font-normal text-muted-foreground">
                          (Optional)
                        </span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://example.com"
                          type="url"
                          autoComplete="off"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="space-y-4">
                  <FileUpload
                    label="Company Logo"
                    value={companyLogoUrl}
                    onChange={setCompanyLogoUrl}
                    folder="company-logos"
                    accept="image/*"
                  />
                  <FileUpload
                    label="Company Document"
                    value={documentUrl}
                    onChange={setDocumentUrl}
                    folder="company-documents"
                    accept=".pdf,.doc,.docx"
                  />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col space-y-4">
                <div className="flex w-full gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePrevStep}
                    className="flex-1"
                    disabled={isSubmitting}
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 bg-primary"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-4">
                        <Loader className="animate-spin" /> Processing
                      </span>
                    ) : (
                      "Create Account"
                    )}
                  </Button>
                </div>
                <div className="text-center text-sm">
                  Already have an account?{" "}
                  <Link
                    href="/login"
                    className="font-medium text-primary hover:underline"
                  >
                    Sign in
                  </Link>
                </div>
              </CardFooter>
            </form>
          </Form>
        )}
      </Card>
    </div>
  );
}
