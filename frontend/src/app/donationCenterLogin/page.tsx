'use client'
import Image from "next/image";
// import styles from "./page.module.css";
import React from 'react'
export default function donationCenterLogin() {
  const [redraw, setRedraw] = React.useState(0)

  const loginDonationCenter = async (name: String) => {
    let val = await response(name)
    let result = await val.json()
    document.getElementById("response")!.textContent = result.body

    // setRedraw(redraw+1) 
  }

  const response = (name: String) => {
    let payload = { "DCUsername" : name }

    return fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/login",
      {
        method: "POST",
        body: JSON.stringify(payload)
      }).then((response) => response)
  }

  return (
    <main>
      <h1>
          Donation Center Login
      </h1>

      <input type="text" id="usernameText" placeholder="Enter Username"></input>
      <div>
        <button className="button" onClick={() => loginDonationCenter(
          (document.getElementById("usernameText") as HTMLInputElement).value
        )}>Login</button>
      </div>

      <div>
        <button className="button" >Register New Donation Center</button>
      </div>

      <div>
        <h1 id="response">No response</h1>
      </div>
    </main>
  );
}
