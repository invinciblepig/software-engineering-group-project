'use client'
import Image from "next/image";
// import styles from "./page.module.css";
import React from 'react'
import Link from 'next/link';
export default function donationCenterLogin() {
  const [redraw, setRedraw] = React.useState(0)

  const registerDonationCenter = (name: String, address: String) => {
    
  }

  const verifyValidRegister = (name: String, address: String) => {

  }

  return (
    <main>
      <Link href="/donationCenterLogin" className="button">
        Back To Login
      </Link>

      <h1>
          Register New Donation Center
      </h1>
      <div>
        <input type="text" id="usernameText" placeholder="Enter Username"></input>
      </div>

      <div>
        <input type="text" id="addressText" placeholder="Enter Address"></input>
      </div>

      <div>
        <button className="button" onClick={() => registerDonationCenter(
          (document.getElementById("usernameText") as HTMLInputElement).value,
          (document.getElementById("addressText") as HTMLInputElement).value
        )}>Register</button>
      </div>

    </main>
  );
}
