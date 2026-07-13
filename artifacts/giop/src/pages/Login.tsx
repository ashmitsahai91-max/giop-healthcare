import React from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";

const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(1, { message: "Password is required." }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function Login() {
  const [, setLocation] = useLocation();
  const { login: authLogin } = useAuth();
  const { toast } = useToast();
  
  const loginMutation = useLogin();

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (data: LoginFormValues) => {
    loginMutation.mutate({ data }, {
      onSuccess: (response) => {
        authLogin(response.token, response.user);
        toast({ title: "Welcome back", description: `Logged in as ${response.user.role}.` });
        setLocation("/dashboard");
      },
      onError: (error) => {
        toast({ 
          variant: "destructive", 
          title: "Login failed", 
          description: error.data?.error || "Invalid credentials. Please try again." 
        });
      }
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md mb-6 text-center">
        <div className="w-12 h-12 rounded-lg bg-primary text-white flex items-center justify-center font-bold text-2xl mx-auto mb-4">
          G
        </div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">Sign in to your account</h2>
        <p className="mt-2 text-sm text-slate-600">
          Or <Link href="/register" className="font-medium text-primary hover:text-primary/80 transition-colors">create a new account</Link>
        </p>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  {...register("email")}
                  data-testid="input-email"
                />
                {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <a href="#" className="text-sm font-medium text-primary hover:text-primary/80">Forgot password?</a>
                </div>
                <Input
                  id="password"
                  type="password"
                  {...register("password")}
                  data-testid="input-password"
                />
                {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
              </div>

              <Button 
                type="submit" 
                className="w-full" 
                disabled={loginMutation.isPending}
                data-testid="button-submit-login"
              >
                {loginMutation.isPending ? "Signing in..." : "Sign in"}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex-col pb-6 px-6 pt-0 text-center">
            <div className="relative w-full mt-4 mb-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-slate-500">Access tailored for</span>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-2 text-xs text-slate-500">
              <span className="px-2 py-1 bg-slate-100 rounded-md">Patient</span>
              <span className="px-2 py-1 bg-slate-100 rounded-md">Doctor</span>
              <span className="px-2 py-1 bg-slate-100 rounded-md">Hospital</span>
              <span className="px-2 py-1 bg-slate-100 rounded-md">Lab</span>
              <span className="px-2 py-1 bg-slate-100 rounded-md">Pharmacy</span>
              <span className="px-2 py-1 bg-slate-100 rounded-md">Ambulance</span>
              <span className="px-2 py-1 bg-slate-100 rounded-md">Admin</span>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
