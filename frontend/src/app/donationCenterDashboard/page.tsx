'use client'
import Image from "next/image";
import styles from "../page.module.css";
import Link from "next/link";
import React from 'react'

export default function donationCenterDashboard() {
  const [redraw, setRedraw] = React.useState(0)

  const removeDonationCenter = async (id:number) => {
    let val = await response(id)
    let result = await val.json()
    document.getElementById("response")!.textContent = "Successfully removed donation center #" + id + ": " + result.body.donationCenter.username//JSON.stringify(result.body)
  }

  const response = async (id:number) => {
    let payload = { "DCID" : id, "token" : "testashdgkfjahsdul"}

    return fetch("https://eb06cgsyc4.execute-api.us-east-2.amazonaws.com/prod/donation/removedc",
      {
        method: "POST",
        body: JSON.stringify(payload)
      }).then((response) => response)
  }

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <h1>Donation Center Dashboard</h1>
        <input type="number" id="dcidInput" placeholder="enter ID"></input>
        <button className="button" onClick={() => removeDonationCenter(
          (document.getElementById("dcidInput") as HTMLInputElement).valueAsNumber
        )}>Remove Donation Center</button>
        <p id="response">test</p>

      <Link href="/donationCenterLogin" className="button">
        Go to Login
      </Link>

      <div>
      <p>Logged in as:</p>  
      <p> Insert User here</p>
      </div>
  

      </main>
    </div>
  );
}
