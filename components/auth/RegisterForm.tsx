"use client";

import React, { useState } from "react";
import { Button } from "../ui/button";
import { ArrowUpRight, EyeIcon, EyeOff } from "lucide-react";

const RegisterForm = () => {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const togglePasswordVisible = () => {
    setPasswordVisible(!passwordVisible);
  };
  return (
    <form className="flex flex-col gap-y-6">
      {/* FULL NAME */}
      <label htmlFor="fullName" className="flex flex-col gap-y-2 text-lg">
        <p>
          <span className="text-red-500">*</span>
          Full name
        </p>
        <input
          required
          className="border rounded-lg bg-[#F1F1F3] md:bg-[#FCFCFD] p-2 placeholder:text-[#656567] placeholder:text-lg"
          id="fullName"
          placeholder="Enter Full name"
          type="text"
        />
      </label>

      {/* JOB TITLE */}
      <label htmlFor="jobTitle" className="flex flex-col gap-y-2 text-lg">
        <p>
          <span className="text-red-500">*</span>
          Job Title
        </p>
        <input
          required
          className="border rounded-lg bg-[#F1F1F3] md:bg-[#FCFCFD] p-2 placeholder:text-[#656567] placeholder:text-lg"
          id="jobTitle"
          placeholder="Enter your Job Title"
          type="text"
        />
      </label>

      {/* EMAIL */}
      <label htmlFor="email" className="flex flex-col gap-y-2 text-lg p">
        <p>
          <span className="text-red-500">*</span>
          Email
        </p>
        <input
          required
          className="border rounded-lg bg-[#F1F1F3] md:bg-[#FCFCFD] p-2 placeholder:text-[#656567] placeholder:text-lg"
          id="email"
          placeholder="Enter your Email"
          type="email"
        />
      </label>

      {/* CREATE PASSWORD */}
      <label htmlFor="password" className="flex flex-col gap-y-2 text-lg p">
        <p>
          <span className="text-red-500">*</span>
          Create Password
        </p>

        <input
          required
          className="border rounded-lg bg-[#F1F1F3] md:bg-[#FCFCFD] p-2 placeholder:text-[#656567] placeholder:text-lg"
          id="password"
          placeholder="Enter your Password"
          type={passwordVisible ? "text" : "password"}
        />
        {passwordVisible ? (
          <EyeIcon
            className="absolute self-end mt-11 mr-2 cursor-pointer"
            onClick={togglePasswordVisible}
          />
        ) : (
          <EyeOff
            className="absolute self-end mt-11 mr-2 cursor-pointer"
            onClick={togglePasswordVisible}
          />
        )}
      </label>

      {/* CONFIRM PASSWORD */}
      <label
        htmlFor="confirmPassword"
        className="flex flex-col gap-y-2 text-lg"
      >
        <p>
          <span className="text-red-500">*</span>
          Confirm Password
        </p>
        <input
          required
          className="border rounded-lg bg-[#F1F1F3] md:bg-[#FCFCFD] p-2 placeholder:text-[#656567] placeholder:text-lg"
          id="confirmPassword"
          placeholder="Confirm your Password"
          type={passwordVisible ? "text" : "password"}
        />
        {passwordVisible ? (
          <EyeIcon
            className="absolute self-end mt-11 mr-2 cursor-pointer"
            onClick={togglePasswordVisible}
          />
        ) : (
          <EyeOff
            className="absolute self-end mt-11 mr-2 cursor-pointer"
            onClick={togglePasswordVisible}
          />
        )}
      </label>

      {/* PHONE NUMBER */}
      <label htmlFor="phone" className="flex flex-col gap-y-2 text-lg">
        <p>
          <span className="text-red-500">*</span>
          Phone Number
        </p>
        <div className="flex items-center">
          <input
            className="border rounded-l-lg bg-[#F1F1F3] md:bg-[#FCFCFD] p-2 placeholder:text-[#656567] placeholder:text-lg w-1/4"
            id="phone-code"
            placeholder="+234"
            type="text"
          />
          <div className="border-l h-8 py-2 border-[#A5C4D4]"></div>{" "}
          {/* Vertical line */}
          <input
            className="border rounded-r-lg bg-[#F1F1F3] md:bg-[#FCFCFD] p-2 placeholder:text-[#656567] placeholder:text-lg w-full"
            id="full-phone"
            placeholder="Enter phone number"
            type="tel"
          />
        </div>
      </label>

      <section className="text-center">
        <div className="flex justify-center">
          <input className="w-6 accent-[#A5C4D4]" type="checkbox" required />
          <p>
            By joining, you are agreeing to our
            <span className="font-bold"> Terms & Conditions</span> and{" "}
            <span className="font-bold"> Privacy Policy</span>
          </p>
        </div>

        <div className="flex flex-col gap-y-2 my-2">
          <Button className="w-full bg-[#A5C4D4] p-6">Let&apos;s Go</Button>
          <div className="flex justify-center items-center text-center">
            <hr className="flex-1" />
            <span className="mx-4">OR</span>
            <hr className="flex-1" />
          </div>

          <p className="flex justify-center">
            Already have an account? Log in <ArrowUpRight />
          </p>
        </div>
      </section>
    </form>
  );
};

export default RegisterForm;
