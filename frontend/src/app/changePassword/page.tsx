"use client";

import "../lib/amplify";
import Image from "next/image";
// import styles from "./page.module.css";
import Link from "next/link";
import { useState } from "react";
import { signIn } from "aws-amplify/auth";
import { fetchAuthSession } from "aws-amplify/auth";
import { signOut } from "aws-amplify/auth";


export default function LoginPage() {

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");

    const changePassword = async () => {

        const session = await fetchAuthSession();
        const accessToken = session.tokens?.accessToken?.toString();
        
        if (!accessToken) {
            throw new Error("No access token found. Please log in again.");
        }

        let payload = { 
            "currentPassword" : currentPassword,
            "newPassword" : newPassword, }

        return fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/changePassword",
        {
            method: "POST",
            headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${accessToken}`
                },
            body: JSON.stringify(payload)
        }).then((response) => response)
    }

    return (
        <main>
            <Link href="/" className="button">
                Back To Main
            </Link>
        <h1>
            Change Password
        </h1>

        <input
            type="password"
            placeholder="Current Password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            className="w-full border p-3 mb-4 rounded"
        />

        

        <input
          type="password"
          placeholder="New Password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          className="w-full border p-3 mb-4 rounded"
        />

        <button
          onClick={ changePassword }
          className="w-full bg-blue-600 text-white p-3 rounded"
        >
          Change Password
        </button>
    </main>
  );
}
