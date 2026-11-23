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
    document.getElementById("response")!.textContent = JSON.stringify(result.body)
  }

  const response = async (id:number) => {
    let payload = { "DCID" : id, "token" : "testashdgkfjahsdul"}

    return fetch("",
      {
        method: "POST",
        body: JSON.stringify(payload)
      }).then((response) => response)
  }

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <h1>Donor Dashboard</h1>
        <input type="number" id="pageInput" placeholder="page"></input>
        <button className="button" onClick={() => removeDonationCenter(
          (document.getElementById("dcidInput") as HTMLInputElement).valueAsNumber
        )}>List Donation Centers</button>
        <p id="response">test</p>
      </main>
    </div>
  );
}
