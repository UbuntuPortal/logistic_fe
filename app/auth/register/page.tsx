import React from "react";
import logo from "@/components/ui/logo.svg";
import { Card, CardContent } from "@/components/ui/card";
import RegisterForm from "@/components/auth/RegisterForm";
import Image from "next/image";

const Register = () => {
  return (
    <div className="flex flex-col items-center justify-center my-8">
      <div className="flex justify-center py-4 my-2">
        <Image src={logo} alt="Ubuntu Portal logo" className="p-2" />
      </div>
      <Card className="flex justify-center font-Be_Vietnam_Pro border-none w-full max-w-xl shadow-2xl overflow-hidden md:bg-[#C0DBFB2B]">
        <CardContent className="md:w-full p-8">
          <h1 className="text-center text-5xl">Register</h1>
          <p className="text-center text-lg my-2">
            Please log in to enjoy our features
          </p>
          <RegisterForm />
        </CardContent>
      </Card>
    </div>
  );
};

export default Register;
