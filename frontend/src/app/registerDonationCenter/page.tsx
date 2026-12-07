'use client'
import Image from "next/image";
// import styles from "./page.module.css";
import React from 'react'
import Link from 'next/link';
// import {signUp} from './lib/cognito.ts';

export default function donationCenterLogin() {
  const [redraw, setRedraw] = React.useState(0)

  const registerDonationCenter = async (name: String, address: String, latitude: number, longitude: number) => {
    let val = await response(name, address, longitude, latitude)
    let result = await val.json()
    document.getElementById("response")!.textContent = result.body

    // setRedraw(redraw+1) 
  }

  const response = (name: String, address: String, long: Number, lat: Number) => {
    let payload = { "username": name,
                    "address": address,
                    "long": long,
                    "lat": lat}
    
    return fetch("https://eb06cgsyc4.execute-api.us-east-2.amazonaws.com/prod/donation/registerdc",
      {
        method: "POST",
        body: JSON.stringify(payload)
      }).then((response) => response)
  }

  // const verifyValidRegister = (name: String, address: String) => {

  // }

  // const registerThroughCognito = async (name: String) => {
  //   try {
  //     await signUp(email, password, name)
  //     return { success: true, message: 'Check your email for a verification code' }
  //   } catch (error: any) {
  //     return { error: error.message || 'Registration failed' };
  //   }
  // }

  return (
    <main>
      {/* goes to donation center dashboard to check if you are logged in and if not redirects to login page */}
      <Link href="/donationCenterDashboard" className="button">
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
        <input type="text" id="latitudeText" placeholder="Enter Latitude"></input>
      </div>

      <div>
        <input type="text" id="longitudeText" placeholder="Enter Longitude"></input>
      </div>
      <div>
        <button className="button" onClick={() => registerDonationCenter(
          (document.getElementById("usernameText") as HTMLInputElement).value,
          (document.getElementById("addressText") as HTMLInputElement).value,
          parseInt((document.getElementById("latitudeText") as HTMLInputElement).value, 10),
          parseInt((document.getElementById("longitudeText") as HTMLInputElement).value, 10)
        )}>Register</button>
      </div>

      <div>
        <h1 id="response">Enter info above to make an account</h1>
      </div>

    </main>
  );
}
