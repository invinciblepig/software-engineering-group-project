'use client'
import Image from "next/image";
import styles from "../page.module.css";
import React from 'react'
import Link from 'next/link';
export default async function donationCenterLogin() {
  const [redraw, setRedraw] = React.useState(0)

  interface Payload {
    token: string;
  }

  const loginDonationCenter = async (name: String) => {
    let val = await response(name)
    let result = await val.json()
    document.getElementById("response")!.textContent = result.body
    const payload = JSON.parse(result.body) as Payload;

    // setRedraw(redraw+1) 
  }

  const response = (name: String) => {
    let payload = { "DCUsername" : name }
    
    return fetch("https://eb06cgsyc4.execute-api.us-east-2.amazonaws.com/prod/donation/logindc",
      {
        method: "POST",
        body: JSON.stringify(payload)
      }).then((response) => response)
  }

  return (
    <main>
      <Link href="/" className="button">
        Back To Main
      </Link>
      <h1>
          Donation Center Login
      </h1>

      <input type="text" id="usernameText" placeholder="Enter Username"></input>
      <div>
        <button className="button" onClick={() => loginDonationCenter(
          (document.getElementById("usernameText") as HTMLInputElement).value
        )}>Login</button>
      </div>

      <Link href="/registerDonationCenter" className="button">
        Register New Donation Center
      </Link>

      <div>
        <h1 id="response">No response</h1>
      </div>

      <Link href="/donationCenterDashboard" className="button">
        Go to Donation Center Dashboard
      </Link>
    </main>
  );
}
