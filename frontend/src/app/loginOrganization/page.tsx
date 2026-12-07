"use client";

import "../lib/amplify";
import Image from "next/image";
// import styles from "./page.module.css";
import Link from "next/link";
import { useState } from "react";
import { signIn, confirmSignIn } from "aws-amplify/auth";
import { fetchAuthSession } from "aws-amplify/auth";
import { signOut } from "aws-amplify/auth";
import { useRouter } from 'next/navigation'

export default function LoginPage() {
    
    const [error, setError] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const router = useRouter()

    async function handleLogin() {
        await signOut()
        try {
            await signOut()
            const result = await signIn({

            username: username,
            password: password,
            options: {
                clientMetadata: {
                    requestedGroup: "Organization"
                }
            }
            });
            console.log("Sign-in step:", result.nextStep.signInStep);
            console.log("Sign in result:", result);
            console.log("Is signed in:", result.isSignedIn);
            console.log("Next step:", result.nextStep);
            if (result.isSignedIn) {
                console.log("signed in")
                console.log(result)
                await router.push('/organizationDashboard')

                const session = await fetchAuthSession()
                console.log(session)

                router.replace('/organizationDashboard');
            }
        } catch (error) {
            console.error("Login failed:", error);
            setError("Invalid username or password.");
        }
    }

    return (
        <main>
            <Link href="/" className="button">
                Back To Main
            </Link>
        <h1>
            Organization Login
        </h1>

        <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="w-full border p-3 mb-4 rounded"
        />

        

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="w-full border p-3 mb-4 rounded"
        />

        <button
          onClick={handleLogin}
          className="w-full bg-blue-600 text-white p-3 rounded"
        >
          Sign In
        </button>

        {error && (
          <p className="text-red-500 mb-4">{error}</p>
        )}
    </main>
  );
}