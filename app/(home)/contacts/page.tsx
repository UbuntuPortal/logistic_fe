"use client";

import type React from "react";

import { useState } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    message: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // const handleSubmit = async (e: React.FormEvent) => {
  //   e.preventDefault();
  //   setSubmitted(true);

  //   try {
  //     console.log("Form Data Submitted:");
  //   } catch (error) {
  //     console.error("Error submitting form:", error);
  //   } finally {
  //     setFormData({
  //       name: "",
  //       email: "",
  //       company: "",
  //       message: "",
  //     });
  //   }
  //   // In a real app, this would send the form data to your backend
  // };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    // In a real app, this would send the form data to your backend

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name);
      formDataToSend.append("email", formData.email);
      formDataToSend.append("company", formData.company);
      formDataToSend.append("message", formData.message);
      formDataToSend.append(
        "access_key",
        "060a88f5-5dc6-404f-b63c-ce94862c1e33"
      );
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formDataToSend,
      });

      const result = await response.json();

      if (result.success) {
        setFormData({
          name: "",
          email: "",
          company: "",
          message: "",
        });
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      {/* <section className="bg-secondary py-16 text-white">
        <div className="container mx-auto px-4 text-center">
          <h1 className="mb-4 text-4xl font-bold"></h1>
        </div>
      </section> */}

      {/* Contact Form and Info */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid gap-12 md:grid-cols-2">
            {/* Contact Form */}
            <section className="flex items-center justify-center">
              <Card className="border-primary/10 shadow-lg">
                <form onSubmit={handleSubmit}>
                  <CardHeader>
                    <CardTitle className="bg-gradient-to-r from-primary to-primary bg-clip-text text-transparent">
                      Send Us a Message
                    </CardTitle>
                    <CardDescription>
                      Fill out the form below and we&apos;ll get back to you as
                      soon as possible.
                    </CardDescription>
                  </CardHeader>

                  {submitted ? (
                    <CardContent className="pt-6">
                      <div className="flex flex-col items-center justify-center space-y-4 text-center">
                        <CheckCircle className="h-16 w-16 text-primary" />
                        <h3 className="text-xl font-semibold text-slate-900">
                          Message Sent!
                        </h3>
                        <p className="text-slate-600">
                          Thank you for contacting us. We&apos;ll respond to
                          your inquiry as soon as possible.
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setSubmitted(false)}
                        >
                          Send Another Message
                        </Button>
                      </div>
                    </CardContent>
                  ) : (
                    <>
                      <CardContent className="space-y-4 pt-6">
                        <div className="space-y-2">
                          <Label htmlFor="name">Full Name</Label>
                          <div>
                            <Input
                              id="name"
                              name="name"
                              value={formData.name}
                              onChange={handleChange}
                              className="border-primary focus:border-primary focus:ring-2 focus:ring-primary/50"
                              required
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="company">Company</Label>

                          <Input
                            id="company"
                            name="company"
                            value={formData.company}
                            onChange={handleChange}
                            className="border-primary focus:border-primary focus:ring-2 focus:ring-primary/50"
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="email">Email</Label>

                          <Input
                            id="email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="border-primary focus:border-primary focus:ring-2 focus:ring-primary/50"
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="message">Message</Label>

                          <Textarea
                            id="message"
                            name="message"
                            rows={5}
                            value={formData.message}
                            onChange={handleChange}
                            className="border-primary focus:border-primary focus:ring-2 focus:ring-primary/50"
                            required
                          />
                        </div>
                      </CardContent>

                      <CardFooter className="mt-5">
                        <Button
                          type="submit"
                          className="w-full bg-gradient-to-r from-primary to-primary text-white hover:from-primary/70 hover:to-primary/70"
                        >
                          Send Inquiry
                        </Button>
                      </CardFooter>
                    </>
                  )}
                </form>
              </Card>
            </section>

            {/* Contact Information */}
            <section className="space-y-8">
              <div>
                <h2 className="mb-6 bg-primary bg-clip-text text-2xl font-bold text-transparent">
                  Get in Touch
                </h2>
                <p className="mb-6 text-slate-600">
                  Whether you have a question about our services, want to
                  discuss how to navigate our offerings, or are interested in
                  our sending quotes, our team is ready to assist you.
                </p>

                <div className="space-y-6">
                  <div className="flex items-start">
                    <div className="mr-4 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                      <Mail className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-medium text-primary">Email Us</h3>
                      <p className="text-slate-600"></p>
                      <p className="text-slate-600"></p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </section>
    </div>
  );
}
