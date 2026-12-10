'use client'
import Image from "next/image";
// import styles from "./page.module.css";
import React from 'react'
import Link from 'next/link';
import { GeoSearchControl, MapBoxProvider, OpenStreetMapProvider } from 'leaflet-geosearch'

export default function donationCenterLogin() {
  const [redraw, setRedraw] = React.useState(0)

  interface Cords {
    long: number
    lat: number
  }

  const registerDonationCenter = async (name: string, address: string) => {
    try {
      const cords: Cords = await verifyValidRegister(name, address)
      let val = await response(name, address, cords.long, cords.lat)
      let result = await val.json()
      document.getElementById("response")!.textContent = result.body
    } catch (error) {
      console.log(error)
    }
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

  const verifyValidRegister = async (name: string, address: string) => {
    try {
      const provider = new OpenStreetMapProvider()
      const center = await provider.search({ query: address })
      if ((center[0].y !== null) && (center[0].x !== null)) {
        const value: Cords = {
          long: center[0].x,
          lat: center[0].y
        }
        return value
      } else {
        throw new Error("invalid address")
      }
    } catch (error) {
      return error
    }
  }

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
        <button className="button" onClick={() => registerDonationCenter(
          (document.getElementById("usernameText") as HTMLInputElement).value,
          (document.getElementById("addressText") as HTMLInputElement).value,
        )}>Register</button>
      </div>

      <div>
        <h1 id="response">Enter info above to make an account</h1>
      </div>

    </main>
  );
}
